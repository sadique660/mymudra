'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/shared/api/api';
import { User, UserRole, AuthResponse } from '@/shared/types/api';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
  clearError: () => void;
  error: string | null;
}

interface StoredAuthData {
  user: User;
  accessToken: string;
  expiresAt: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'auth_data';
const TOKEN_CHECK_INTERVAL = 60 * 1000; // Check every minute

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Helper function to validate user role
  const isValidRole = (role: string): role is UserRole => {
    return ['ADMIN', 'SUPERVISOR', 'SENIOR', 'TELECALLER', 'FIELD_AGENT'].includes(role);
  };

  // Ensure user has required roles array
  const normalizeUser = (userData: any): User => {
    if (!isValidRole(userData.role)) {
      throw new Error(`Invalid role received: ${userData.role}`);
    }

    return {
      ...userData,
      role: userData.role as UserRole,
      roles: Array.isArray(userData.roles)
        ? userData.roles
        : [userData.role as UserRole]
    };
  };

  // Get stored auth data
  const getStoredAuthData = useCallback((): StoredAuthData | null => {
    if (typeof window === 'undefined') return null;

    const storedData = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedData) return null;

    try {
      return JSON.parse(storedData) as StoredAuthData;
    } catch (error) {
      console.error('Failed to parse stored auth data', error);
      return null;
    }
  }, []);

  // Clear auth data from local storage
  const clearAuthData = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setError(null);
  }, []);

  // Store auth data in local storage
  const storeAuthData = useCallback((data: {
    user: User;
    accessToken: string;
    expiresAt: string;
  }) => {
    const normalizedUser = normalizeUser(data.user);
    const expiresAt = new Date(data.expiresAt).getTime();

    const authData: StoredAuthData = {
      user: normalizedUser,
      accessToken: data.accessToken,
      expiresAt
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
    setUser(normalizedUser);
  }, []);

  // Check if token is expired
  const isTokenExpired = useCallback((expiresAt: number): boolean => {
    return Date.now() >= expiresAt;
  }, []);

  // Optional: Fetch additional user data from /me endpoint
  const fetchCurrentUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await api.get<{ user?: User }>('/users/me');
      const userData = response.data?.user || response.data;
      return userData as User || null;
    } catch (error) {
      console.error('Failed to fetch current user:', error);
      return null;
    }
  }, []);

  // Login function
  const login = useCallback(async (email: string, password: string): Promise<void> => {
    setError(null);
    setIsLoading(true);

    try {
      // Basic validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const response = await api.post<AuthResponse>('/auth/login/web',
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data?.accessToken && response.data?.user && response.data?.expiresAt) {
        const { accessToken, expiresAt, user: userData } = response.data;

        // Store auth data immediately with user from login response
        storeAuthData({
          user: userData,
          accessToken,
          expiresAt
        });

        // Optional: Fetch additional user data from /me if needed
        const additionalUserData = await fetchCurrentUser();
        if (additionalUserData) {
          setUser(additionalUserData);
        }

        setError(null);
      } else {
        throw new Error('Invalid login response');
      }
    } catch (error: any) {
      console.error('Login failed:', error);

      let errorMessage = 'Login failed. Please try again.';

      if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [storeAuthData, fetchCurrentUser]);

  // Logout function
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      clearAuthData();
      router.push('/login');
    }
  }, [clearAuthData, router]);

  // Check if user has required role
  const hasRole = useCallback((role: UserRole): boolean => {
    return user?.roles?.includes(role) || false;
  }, [user]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initialize auth on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const storedData = getStoredAuthData();

        if (storedData?.user && storedData?.accessToken) {
          // Check if token is expired
          if (isTokenExpired(storedData.expiresAt)) {
            console.log('Token expired, clearing auth data');
            clearAuthData();
            return;
          }

          // Set user and auth header
          setUser(storedData.user);
          api.defaults.headers.common['Authorization'] = `Bearer ${storedData.accessToken}`;

          // Optional: Refresh user data from /me
          // const currentUser = await fetchCurrentUser();
          // if (currentUser) {
          //   setUser(currentUser);
          // }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        clearAuthData();
      } finally {
        setIsLoading(false);
      }
    };

    // Only run auth check if we're not on the login page
    if (!window.location.pathname.startsWith('/login')) {
      initializeAuth();
    } else {
      setIsLoading(false);
    }
  }, [getStoredAuthData, clearAuthData, isTokenExpired, fetchCurrentUser]);

  // Periodic token expiry check
  useEffect(() => {
    const checkTokenExpiry = () => {
      const storedData = getStoredAuthData();
      if (storedData && isTokenExpired(storedData.expiresAt)) {
        // console.log('Token expired during session');
        logout();
      }
    };

    const interval = setInterval(checkTokenExpiry, TOKEN_CHECK_INTERVAL);
    return () => clearInterval(interval);
  }, [getStoredAuthData, isTokenExpired, logout]);

  const value = {
    isAuthenticated: !!user,
    user,
    isLoading,
    login,
    logout,
    hasRole,
    clearError,
    error
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
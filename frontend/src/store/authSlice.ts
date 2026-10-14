import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/shared/api/api';
import { User, UserRole, AuthResponse } from '@/shared/types/api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  expiresAt: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
}

interface StoredAuthData {
  user: User;
  accessToken: string;
  expiresAt: number;
}

const ADMIN_AUTH_STORAGE_KEY = 'admin_auth_data';
const STAFF_AUTH_STORAGE_KEY = 'staff_auth_data';

const getContextStorageKey = (): string => {
  if (typeof window === 'undefined') return ADMIN_AUTH_STORAGE_KEY;
  const path = window.location.pathname || '';

  // Keep this in sync with isStaffContext in shared/api/api.ts
  const isStaffContext =
    path.startsWith('/client-login') ||
    path.startsWith('/assigned-leads') ||
    path.startsWith('/follow-up-leads') ||
    path.startsWith('/create-leads') ||
    path.startsWith('/my-converted-leads') ||
    path.startsWith('/staff-attendance') ||
    path.startsWith('/my-leads') ||
    path.startsWith('/staff/client-logins') ||
    path.startsWith('/profile');

  return isStaffContext ? STAFF_AUTH_STORAGE_KEY : ADMIN_AUTH_STORAGE_KEY;
};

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

// Get stored auth data from localStorage for a specific key
const getStoredAuthData = (storageKey: string): StoredAuthData | null => {
  if (typeof window === 'undefined') return null;

  const storedData = localStorage.getItem(storageKey);
  if (!storedData) return null;

  try {
    return JSON.parse(storedData) as StoredAuthData;
  } catch (error) {
    console.error('Failed to parse stored auth data', error);
    return null;
  }
};

// Store auth data in localStorage for a specific key
const storeAuthData = (storageKey: string, data: StoredAuthData) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(storageKey, JSON.stringify(data));
};

// Clear auth data from localStorage for a specific key
const clearAuthData = (storageKey: string) => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(storageKey);
};

// Initialize state from localStorage
const getInitialState = (): AuthState => {
  if (typeof window === 'undefined') {
    return {
      user: null,
      accessToken: null,
      expiresAt: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      isInitialized: false,
    };
  }

  const storageKey = getContextStorageKey();
  const storedData = getStoredAuthData(storageKey);

  if (storedData && storedData.expiresAt > Date.now()) {
    // Token is still valid (interceptor will attach it automatically)
    return {
      user: storedData.user,
      accessToken: storedData.accessToken,
      expiresAt: storedData.expiresAt,
      isAuthenticated: true,
      isLoading: false,
      error: null,
      isInitialized: true,
    };
  }

  // Token expired or no stored data
  clearAuthData(storageKey);

  return {
    user: null,
    accessToken: null,
    expiresAt: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    isInitialized: true,
  };
};

// Async thunk for login
export const loginAsync = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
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
        const normalizedUser = normalizeUser(userData);
        const expiresAtTimestamp = new Date(expiresAt).getTime();

        const authData: StoredAuthData = {
          user: normalizedUser,
          accessToken,
          expiresAt: expiresAtTimestamp
        };

        // Store admin auth data in localStorage (interceptor will attach token automatically)
        storeAuthData(ADMIN_AUTH_STORAGE_KEY, authData);

        return authData;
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
      
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for staff login (SUPERVISOR, TELECALLER, SENIOR) via /auth/login/staff
export const loginStaffAsync = createAsyncThunk(
  'auth/loginStaff',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const response = await api.post<AuthResponse>('/auth/login/staff',
        { email, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data?.accessToken && response.data?.user && response.data?.expiresAt) {
        const { accessToken, expiresAt, user: userData } = response.data;
        const normalizedUser = normalizeUser(userData);
        const expiresAtTimestamp = new Date(expiresAt).getTime();

        const authData: StoredAuthData = {
          user: normalizedUser,
          accessToken,
          expiresAt: expiresAtTimestamp,
        };

        // Store staff auth data in localStorage (interceptor will attach token automatically)
        storeAuthData(STAFF_AUTH_STORAGE_KEY, authData);

        return authData;
      } else {
        throw new Error('Invalid login response');
      }
    } catch (error: any) {
      console.error('Staff login failed:', error);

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

      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for logout
export const logoutAsync = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed:', error);
      // Continue with logout even if API call fails
    } finally {
      const storageKey = getContextStorageKey();
      clearAuthData(storageKey);
    }
  }
);

// Async thunk to fetch current user
export const fetchCurrentUserAsync = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<{ user?: User }>('/users/me');
      const userData = response.data?.user || response.data;
      return normalizeUser(userData);
    } catch (error: any) {
      console.error('Failed to fetch current user:', error);
      return rejectWithValue('Failed to fetch user data');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.expiresAt = null;
      state.isAuthenticated = false;
      state.error = null;
      const storageKey = getContextStorageKey();
      clearAuthData(storageKey);
    },
    checkTokenExpiry: (state) => {
      if (state.expiresAt && Date.now() >= state.expiresAt) {
        state.user = null;
        state.accessToken = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
        const storageKey = getContextStorageKey();
        clearAuthData(storageKey);
      }
    },
    initializeAuth: (state) => {
      if (state.isInitialized) return;
      
      const storageKey = getContextStorageKey();
      const storedData = getStoredAuthData(storageKey);

      if (storedData && storedData.expiresAt > Date.now()) {
        state.user = storedData.user;
        state.accessToken = storedData.accessToken;
        state.expiresAt = storedData.expiresAt;
        state.isAuthenticated = true;
        // Interceptor will attach token automatically from localStorage
      }
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.expiresAt = action.payload.expiresAt;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Login Staff
      .addCase(loginStaffAsync.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginStaffAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.expiresAt = action.payload.expiresAt;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginStaffAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logoutAsync.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      // Fetch current user
      .addCase(fetchCurrentUserAsync.fulfilled, (state, action) => {
        state.user = action.payload;
        // Update stored data with fresh user data
        if (state.accessToken && state.expiresAt) {
          const storageKey = getContextStorageKey();
          storeAuthData(storageKey, {
            user: action.payload,
            accessToken: state.accessToken,
            expiresAt: state.expiresAt
          });
        }
      })
      .addCase(fetchCurrentUserAsync.rejected, (state) => {
        // Token validation failed, clear auth state
        state.user = null;
        state.accessToken = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
        const storageKey = getContextStorageKey();
        clearAuthData(storageKey);
      });
  },
});

export const { clearError, logout, checkTokenExpiry, initializeAuth } = authSlice.actions;
export default authSlice.reducer;
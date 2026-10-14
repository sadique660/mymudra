'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginAsync, logoutAsync, clearError } from '@/store/authSlice';
import { UserRole } from '@/shared/types/api';

/**
 * Custom hook to access authentication state and actions.
 * This hook wraps Redux store with a familiar API.
 */
export function useAuth() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { user, isAuthenticated, isLoading, error, isInitialized } = useAppSelector((state) => state.auth);

    const login = useCallback(async (email: string, password: string) => {
        const result = await dispatch(loginAsync({ email, password }));
        if (loginAsync.fulfilled.match(result)) {
            return result.payload;
        }
        throw new Error(error || 'Login failed');
    }, [dispatch, error]);

    const logout = useCallback(async () => {
        await dispatch(logoutAsync());
        router.push('/login');
    }, [dispatch, router]);

    const hasRole = useCallback((role: UserRole): boolean => {
        return user?.roles?.includes(role) || false;
    }, [user]);

    const clearAuthError = useCallback(() => {
        dispatch(clearError());
    }, [dispatch]);

    return {
        user,
        isAuthenticated,
        isLoading,
        error,
        isInitialized,
        login,
        logout,
        hasRole,
        clearError: clearAuthError
    };
}
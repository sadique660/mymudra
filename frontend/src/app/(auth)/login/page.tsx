"use client"

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/features/auth/LoginForm';
import { useAppDispatch } from '@/store/hooks';
import { fetchCurrentUserAsync, logout } from '@/store/authSlice';
import { api } from '@/shared/api/api';

export default function LoginPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [isValidating, setIsValidating] = useState(true);

    useEffect(() => {
        const validateTokenAndRedirect = async () => {
            try {
                // Check if user has stored admin auth data
                const authData = localStorage.getItem('admin_auth_data');
                if (!authData) {
                    setIsValidating(false);
                    return;
                }

                const parsed = JSON.parse(authData);
                const accessToken = parsed?.accessToken;
                const expiresAt = parsed?.expiresAt;

                // Check if token exists and is not expired locally
                if (!accessToken || !expiresAt || expiresAt <= Date.now()) {
                    // Token is missing or expired locally, clear it
                    dispatch(logout());
                    setIsValidating(false);
                    return;
                }

                // Validate token with backend by fetching current user
                // (interceptor will attach token automatically from localStorage)
                const result = await dispatch(fetchCurrentUserAsync());
                
                if (fetchCurrentUserAsync.fulfilled.match(result)) {
                    const user = result.payload;
                    // Check if user is ADMIN (only admins can access web)
                    if (user.role === 'ADMIN' || user.roles?.includes('ADMIN')) {
                        // Valid admin token, redirect to dashboard
                        router.replace('/dashboard');
                        return;
                    } else {
                        // User is not admin, clear auth and stay on login
                        dispatch(logout());
                    }
                } else {
                    // Token validation failed (401/403), clear auth
                    dispatch(logout());
                }
            } catch (error) {
                console.error('Token validation error:', error);
                // On error, clear auth and stay on login
                dispatch(logout());
            } finally {
                setIsValidating(false);
            }
        };

        validateTokenAndRedirect();
    }, [router, dispatch]);

    // Show loading state while validating token
    if (isValidating) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Verifying credentials...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
            <LoginForm />
        </div>
    );
}
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/shared/ui/sidebar/Sidebar';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { fetchCurrentUserAsync, logout } from '@/store/authSlice';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AdminContent>{children}</AdminContent>;
}

function AdminContent({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isInitialized, user, accessToken } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const [isValidating, setIsValidating] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const validateAdminAccess = async () => {
            // If not initialized or not authenticated, redirect to login
            if (isInitialized && !isAuthenticated) {
                router.replace('/login');
                setIsValidating(false);
                return;
            }

            // If not initialized yet, wait
            if (!isInitialized) {
                return;
            }

            // If authenticated, validate user is ADMIN
            if (isAuthenticated && accessToken) {
                try {
                    // If we don't have user data or need to verify role, fetch current user
                    if (!user || !user.role) {
                        const result = await dispatch(fetchCurrentUserAsync());
                        
                        if (fetchCurrentUserAsync.fulfilled.match(result)) {
                            const userData = result.payload;
                            // Check if user is ADMIN
                            if (userData.role === 'ADMIN' || userData.roles?.includes('ADMIN')) {
                                setIsAuthorized(true);
                            } else {
                                // Not an admin, logout and redirect
                                dispatch(logout());
                                router.replace('/login');
                            }
                        } else {
                            // Failed to fetch user, logout and redirect
                            dispatch(logout());
                            router.replace('/login');
                        }
                    } else {
                        // User data exists, check role
                        if (user.role === 'ADMIN' || user.roles?.includes('ADMIN')) {
                            setIsAuthorized(true);
                        } else {
                            // Not an admin, logout and redirect
                            dispatch(logout());
                            router.replace('/login');
                        }
                    }
                } catch (error) {
                    console.error('Admin validation error:', error);
                    dispatch(logout());
                    router.replace('/login');
                } finally {
                    setIsValidating(false);
                }
            }
        };

        validateAdminAccess();
    }, [isAuthenticated, isInitialized, user, accessToken, router, dispatch]);

    // Show loading state while validating
    if (!isInitialized || isValidating || !isAuthorized) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-500">Verifying access...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 overflow-auto p-8">
                {children}
            </main>
        </div>
    );
}
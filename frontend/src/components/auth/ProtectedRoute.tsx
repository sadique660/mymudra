'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { UserRole } from '@/shared/types/api';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredRole,
  redirectTo = '/login' 
}: ProtectedRouteProps) {
  const { isAuthenticated, isInitialized, user } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();

  const hasRole = (role: UserRole): boolean => {
    return user?.roles?.includes(role) || false;
  };

  useEffect(() => {
    if (!isInitialized) return;

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      const redirectUrl = `${redirectTo}?callbackUrl=${encodeURIComponent(pathname)}`;
      router.push(redirectUrl);
      return;
    }

    // If role is required but user doesn't have it, redirect to unauthorized
    if (requiredRole && !hasRole(requiredRole)) {
      router.push('/unauthorized');
      return;
    }
  }, [isAuthenticated, isInitialized, requiredRole, router, pathname, redirectTo]);

  // Show loading state while checking auth
  if (!isInitialized || !isAuthenticated || (requiredRole && !hasRole(requiredRole))) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return <>{children}</>;
}

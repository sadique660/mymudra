'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/shared/ui/card/Card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginAsync, clearError } from '@/store/authSlice';

// Define validation schema
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const { isLoading, error: authError, user } = useAppSelector((state) => state.auth);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    dispatch(clearError());
    const result = await dispatch(loginAsync({ email: data.email, password: data.password }));
    
    if (loginAsync.fulfilled.match(result)) {
      // Login successful, redirect based on role
      const userRole = result.payload.user.role;
      
      if (userRole === 'ADMIN' || userRole === 'SUPERVISOR') {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    }
    // Error is handled by Redux state
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center text-gray-900">
          Admin Login
        </CardTitle>
      </CardHeader>
      <form onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)(e);
      }}>
        <CardContent className="space-y-4">
          {authError && (
            <Alert 
              variant="destructive"
              className="animate-fade-in transition-opacity duration-300"
            >
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="flex items-center">
                {authError}
              </AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="Email address"
              leftIcon={Mail}
              error={!!errors.email}
              {...register('email')}
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              leftIcon={Lock}
              rightIcon={showPassword ? EyeOff : Eye}
              onRightIconClick={() => setShowPassword(!showPassword)}
              error={!!errors.password}
              {...register('password')}
              disabled={isLoading}
            />
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading}
            isLoading={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </Button>
          
          {/* <div className="text-center text-sm text-gray-600">
            <p>
              Forgot your password?{' '}
              <button
                type="button"
                onClick={() => router.push('/forgot-password')}
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Reset it here
              </button>
            </p>
          </div> */}
        </CardFooter>
      </form>
    </Card>
  );
}

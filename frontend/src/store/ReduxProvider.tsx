'use client';

import { Provider } from 'react-redux';
import { store } from '@/store';
import { useEffect } from 'react';
import { checkTokenExpiry, initializeAuth } from './authSlice';

const TOKEN_CHECK_INTERVAL = 60 * 1000; // Check every minute

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize auth state from localStorage on mount
    store.dispatch(initializeAuth());

    // Periodic token expiry check
    const interval = setInterval(() => {
      store.dispatch(checkTokenExpiry());
    }, TOKEN_CHECK_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import staffLeadsReducer from './staffLeadsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    staffLeads: staffLeadsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['auth/login/fulfilled', 'auth/logout/fulfilled'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
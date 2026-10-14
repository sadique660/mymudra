export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  accessToken: string;
  // refreshToken?: string;
  expiresAt: string;
  expiresIn: string;
  mustChangePassword?: boolean;
  user?: User;
}

export interface ErrorResponse {
  error: string;
  message?: string;
  statusCode?: number;
}

export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'SENIOR' | 'TELECALLER' | 'FIELD_AGENT';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  dob?: string;
  role: UserRole;
  roles: UserRole[];
  roleId: string;
  workLocationId?: string;
  workLocation?: {
    id: string;
    name: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  mustChangePassword?: boolean;
  profileImagePath?: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  expiresAt: number;
}

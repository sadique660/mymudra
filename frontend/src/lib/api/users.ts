import { api } from '@/shared/api/api';

export interface User {
    id: string;
    slNo: number;
    name: string | null;
    email: string;
    mobile: string;
    phone: string | null;
    role: string;
    dateOfBirth: string | null;
    dob: string | null;
    status: 'active' | 'inactive';
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    workLocationId: string | null;
    workLocation?: {
        id: string;
        name: string;
        city?: string;
    };
}

export interface CreateUserInput {
    name: string;
    email: string;
    phone?: string;
    dob?: string;
    roleName?: string;
    workLocationId?: string;
}

export interface UpdateUserInput {
    name?: string;
    email?: string;
    phone?: string;
    dob?: string;
    workLocationId?: string;
}

export async function fetchUsers(): Promise<User[]> {
    const response = await api.get<{ items: User[] }>('/users');
    return response.data.items;
}

export async function fetchUser(id: string): Promise<User> {
    const response = await api.get<{ user: User }>(`/users/${id}`);
    return response.data.user;
}

export async function createUser(data: CreateUserInput): Promise<User> {
    const response = await api.post<{ user: User }>('/users', data);
    return response.data.user;
}

export async function updateUser(id: string, data: UpdateUserInput): Promise<User> {
    const response = await api.put<{ user: User }>(`/users/${id}`, data);
    return response.data.user;
}

export async function deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
}

export async function changeUserStatus(id: string, isActive: boolean): Promise<User> {
    const response = await api.patch<{ user: User }>(`/users/${id}/status`, { isActive });
    return response.data.user;
}

export async function assignRole(userId: string, roleName: string): Promise<User> {
    const response = await api.post<{ user: User }>(`/users/${userId}/assign-role`, { roleName });
    return response.data.user;
}

import { api } from '@/shared/api/api';
import { Role } from '@/lib/types/users';

export async function fetchRoles(): Promise<Role[]> {
    const response = await api.get<Role[]>('/roles');
    return response.data;
}

export async function createRole(data: { name: string; permissions: string[]; description?: string }): Promise<Role> {
    const response = await api.post<Role>('/roles', data);
    return response.data;
}

export async function updateRole(id: string, data: { name?: string; permissions?: string[]; description?: string }): Promise<Role> {
    const response = await api.put<Role>(`/roles/${id}`, data);
    return response.data;
}

export async function deleteRole(id: string): Promise<void> {
    await api.delete(`/roles/${id}`);
}

import { api } from '@/shared/api/api';
import type { SM, CreateSMInput, UpdateSMInput } from '@/lib/types/sms';

export type { SM };

export async function fetchSMs(): Promise<SM[]> {
    const response = await api.get<{ items: SM[] }>('/sms');
    return response.data.items;
}

export async function fetchActiveSMs(): Promise<SM[]> {
    const response = await api.get<{ items: SM[] }>('/sms?isActive=true');
    // Filter active SMs on client side as backup
    return (response.data.items || []).filter(sm => sm.isActive);
}

export async function fetchSM(id: string): Promise<SM> {
    const response = await api.get<{ sm: SM }>(`/sms/${id}`);
    return response.data.sm;
}

export async function createSM(data: CreateSMInput): Promise<SM> {
    const response = await api.post<{ sm: SM }>('/sms', data);
    return response.data.sm;
}

export async function updateSM(id: string, data: UpdateSMInput): Promise<SM> {
    const filteredData: Record<string, any> = {};
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredData[key] = value;
        }
    });

    const response = await api.put<{ sm: SM }>(`/sms/${id}`, filteredData);
    return response.data.sm;
}

export async function deleteSM(id: string): Promise<void> {
    await api.delete(`/sms/${id}`);
}

export async function toggleSMActive(id: string): Promise<SM> {
    const response = await api.patch<{ sm: SM }>(`/sms/${id}/toggle-active`);
    return response.data.sm;
}
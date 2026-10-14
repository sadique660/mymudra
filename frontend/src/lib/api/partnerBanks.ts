import { api } from '@/shared/api/api';

export interface PartnerBank {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        clientLogins: number;
    };
}

export interface CreatePartnerBankInput {
    name: string;
    description?: string;
}

export interface UpdatePartnerBankInput extends Partial<CreatePartnerBankInput> {
    isActive?: boolean;
}

export async function fetchPartnerBanks(): Promise<PartnerBank[]> {
    const response = await api.get<{ items: PartnerBank[] }>('/partner-banks');
    return response.data.items;
}

export async function fetchActivePartnerBanks(): Promise<PartnerBank[]> {
    const response = await api.get<{ items: PartnerBank[] }>('/partner-banks?isActive=true');
    // Filter active banks on client side as backup
    return (response.data.items || []).filter(bank => bank.isActive);
}

export async function fetchPartnerBank(id: string): Promise<PartnerBank> {
    const response = await api.get<{ bank: PartnerBank }>(`/partner-banks/${id}`);
    return response.data.bank;
}

export async function createPartnerBank(data: CreatePartnerBankInput): Promise<PartnerBank> {
    const response = await api.post<{ bank: PartnerBank }>('/partner-banks', data);
    return response.data.bank;
}

export async function updatePartnerBank(id: string, data: UpdatePartnerBankInput): Promise<PartnerBank> {
    // Filter out undefined values to prevent them from being sent as null
    const filteredData: Record<string, any> = {};
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredData[key] = value;
        }
    });

    const response = await api.put<{ bank: PartnerBank }>(`/partner-banks/${id}`, filteredData);
    return response.data.bank;
}

export async function deletePartnerBank(id: string): Promise<void> {
    await api.delete(`/partner-banks/${id}`);
}

export async function togglePartnerBankActive(id: string): Promise<PartnerBank> {
    const response = await api.patch<{ bank: PartnerBank }>(`/partner-banks/${id}/toggle-active`);
    return response.data.bank;
}

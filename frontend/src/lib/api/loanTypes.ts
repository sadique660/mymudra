import { api } from '@/shared/api/api';

export interface LoanType {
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

export interface CreateLoanTypeInput {
    name: string;
    description?: string;
}

export interface UpdateLoanTypeInput extends Partial<CreateLoanTypeInput> {
    isActive?: boolean;
}

export async function fetchLoanTypes(): Promise<LoanType[]> {
    const response = await api.get<{ items: LoanType[] }>('/loan-types');
    return response.data.items;
}

export async function fetchActiveLoanTypes(): Promise<LoanType[]> {
    const response = await api.get<{ items: LoanType[] }>('/loan-types?isActive=true');
    // Filter active loan types on client side as backup
    return (response.data.items || []).filter(loanType => loanType.isActive);
}

export async function fetchLoanType(id: string): Promise<LoanType> {
    const response = await api.get<{ loanType: LoanType }>(`/loan-types/${id}`);
    return response.data.loanType;
}

export async function createLoanType(data: CreateLoanTypeInput): Promise<LoanType> {
    const response = await api.post<{ loanType: LoanType }>('/loan-types', data);
    return response.data.loanType;
}

export async function updateLoanType(id: string, data: UpdateLoanTypeInput): Promise<LoanType> {
    // Filter out undefined values to prevent them from being sent as null
    const filteredData: Record<string, any> = {};
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredData[key] = value;
        }
    });

    const response = await api.put<{ loanType: LoanType }>(`/loan-types/${id}`, filteredData);
    return response.data.loanType;
}

export async function deleteLoanType(id: string): Promise<void> {
    await api.delete(`/loan-types/${id}`);
}

export async function toggleLoanTypeActive(id: string): Promise<LoanType> {
    const response = await api.patch<{ loanType: LoanType }>(`/loan-types/${id}/toggle-active`);
    return response.data.loanType;
}

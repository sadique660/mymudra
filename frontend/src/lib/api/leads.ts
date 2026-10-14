import { Lead } from '@/lib/types/leads';
import { api } from '@/shared/api/api';

interface LeadQueryParams {
    assigned?: boolean;
    city?: string;
    scoreMin?: number;
    scoreMax?: number;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
}

export async function fetchLeads(params?: LeadQueryParams): Promise<Lead[]> {
    const queryParams = new URLSearchParams();

    if (params?.city) {
        queryParams.set('city', params.city);
    }
    if (params?.scoreMin !== undefined) {
        queryParams.set('scoreMin', String(params.scoreMin));
    }
    if (params?.scoreMax !== undefined) {
        queryParams.set('scoreMax', String(params.scoreMax));
    }
    if (params?.assigned !== undefined) {
        queryParams.set('assigned', String(params.assigned));
    }
    if (params?.search) {
        queryParams.set('search', params.search);
    }
    if (params?.dateFrom) {
        queryParams.set('dateFrom', params.dateFrom);
    }
    if (params?.dateTo) {
        queryParams.set('dateTo', params.dateTo);
    }

    const url = `/leads${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await api.get<{ items: Lead[] }>(url);
    return response.data.items;
}

export async function fetchUnassignedLeads(params?: Omit<LeadQueryParams, 'assigned'>): Promise<Lead[]> {
    const queryParams = new URLSearchParams();

    if (params?.city) queryParams.set('city', params.city);
    if (params?.scoreMin !== undefined) queryParams.set('scoreMin', String(params.scoreMin));
    if (params?.scoreMax !== undefined) queryParams.set('scoreMax', String(params.scoreMax));
    if (params?.search) queryParams.set('search', params.search);
    if (params?.dateFrom) queryParams.set('dateFrom', params.dateFrom);
    if (params?.dateTo) queryParams.set('dateTo', params.dateTo);

    const url = `/leads/filtered/unassigned${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ items: Lead[] }>(url);
    return response.data.items;
}

export async function fetchAssignedLeads(params?: Omit<LeadQueryParams, 'assigned'>): Promise<Lead[]> {
    const queryParams = new URLSearchParams();

    if (params?.city) queryParams.set('city', params.city);
    if (params?.scoreMin !== undefined) queryParams.set('scoreMin', String(params.scoreMin));
    if (params?.scoreMax !== undefined) queryParams.set('scoreMax', String(params.scoreMax));
    if (params?.search) queryParams.set('search', params.search);
    if (params?.dateFrom) queryParams.set('dateFrom', params.dateFrom);
    if (params?.dateTo) queryParams.set('dateTo', params.dateTo);

    const url = `/leads/filtered/assigned${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ items: Lead[] }>(url);
    return response.data.items;
}

export const fetchPostponedLeads = async ({ showOverdueOnly = false }: { showOverdueOnly?: boolean } = {}): Promise<Lead[]> => {
    const response = await api.get<{ items: Lead[] }>('/leads/filtered/postponed', {
        params: { showOverdueOnly }
    });
    return response.data.items;
};

export async function fetchInterestedLeads(): Promise<Lead[]> {
    try {
        const response = await api.get<Lead[]>('/interested-clients');
        return response.data;
    } catch (error) {
        console.error('Error fetching interested leads:', error);
        return [];
    }
};

export async function fetchLead(id: string): Promise<Lead> {
    const response = await api.get<{ lead: Lead }>(`/leads/${id}`);
    return response.data.lead;
}

export async function assignLead(leadId: string, userId: string, reason?: string): Promise<Lead> {
    const response = await api.post<{ lead: Lead }>(`/leads/${leadId}/assign`, { userId, reason });
    return response.data.lead;
}

export async function assignLeadToTelecaller(leadId: string, telecallerId: string): Promise<Lead> {
    const response = await api.post<{ lead: Lead }>(`/leads/${leadId}/assign`, { 
        userId: telecallerId,
        assignmentType: 'telecaller'
    });
    return response.data.lead;
}

export async function createLead(data: Partial<Lead>): Promise<Lead> {
    const response = await api.post<{ lead: Lead }>('/leads', data);
    return response.data.lead;
}

export async function updateLead(id: string, data: Partial<Lead>): Promise<Lead> {
    const response = await api.put<{ lead: Lead }>(`/leads/${id}`, data);
    return response.data.lead;
}

export async function deleteLead(id: string): Promise<void> {
    await api.delete(`/leads/${id}`);
}

export async function fetchTelecallers(): Promise<any[]> {
    const response = await api.get<{ items: any[] }>('/users/telecallers');
    return response.data.items || [];
}

export async function fetchSeniors(): Promise<any[]> {
    const response = await api.get<{ items: any[] }>('/users/seniors');
    return response.data.items || [];
}

export async function bulkAssignLeads(leadIds: string[], userId: string, assignmentType: 'telecaller' | 'senior'): Promise<void> {
    await api.post('/leads/bulk-assign', { leadIds, userId, assignmentType });
}

export async function bulkAssignPostponedLeads(leadIds: string[], userId: string, assignmentType: 'telecaller' | 'senior'): Promise<void> {
    await api.post('/leads/bulk-assign-postponed', { leadIds, userId, assignmentType });
}

export interface BulkUploadResult {
    success: boolean;
    total: number;
    successful: number;
    failed: number;
    duplicates: number;
    errors: Array<{
        row: number;
        data: any;
        error: string;
    }>;
    duplicateLeads: Array<{
        row: number;
        data: any;
        error: string;
        existingLeadId: string;
    }>;
}

export async function bulkUploadLeads(leads: any[]): Promise<BulkUploadResult> {
    const response = await api.post<BulkUploadResult>('/leads/bulk-upload', { leads });
    return response.data;
}

export interface ContactFormLead {
    id: string;
    firstName: string;
    lastName: string | null;
    email: string | null;
    phone: string;
    address: string;
    city: string;
    state: string | null;
    pincode: string | null;
    createdAt: string;
}

export interface ContactFormLeadsResponse {
    items: ContactFormLead[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export async function fetchContactFormLeads(params: {
    page?: number;
    limit?: number;
    search?: string;
}): Promise<ContactFormLeadsResponse> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', String(params.page));
    if (params.limit) queryParams.set('limit', String(params.limit));
    if (params.search) queryParams.set('search', params.search);

    const url = `/contact-form${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<ContactFormLeadsResponse>(url);
    return response.data;
}

export async function exportAllContactFormLeads(): Promise<ContactFormLead[]> {
    const response = await api.get<{ items: ContactFormLead[]; total: number }>('/contact-form/export');
    return response.data.items;
}

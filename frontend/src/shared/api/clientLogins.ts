import { api } from './api';
import type { ClientLogin, ClientLoginDocument } from '@/lib/types/clientLogin';

export const clientLoginsApi = {
  create: async (data: {
    leadId: string;
    clientName: string;
    loanTypeId?: string | null;
    partnerBankId?: string | null;
    smId?: string | null;
    bankLocation?: string | null;
    loseNo?: string | null;
    loginDate?: string | null;
    loginAmount?: number | null;
    disbAmount?: number | null;
    roi?: number | null;
    tenure?: number | null;
    disbursedDate?: string | null;
    smName?: string | null;
    insuranceAmount?: number | null;
    insuranceName?: string | null;
    emiStartDate?: string | null;
    emiEndDate?: string | null;
    rejectRemark?: string | null;
  }) => {
    return api.post<ClientLogin>('/client-logins', data);
  },
  
  update: async (id: string, data: {
    clientName?: string | null;
    bankLocation?: string | null;
    loseNo?: string | null;
    loginDate?: string | null;
    loginAmount?: number | null;
    disbAmount?: number | null;
    roi?: number | null;
    tenure?: number | null;
    disbursedDate?: string | null;
    smName?: string | null;
    insuranceAmount?: number | null;
    insuranceName?: string | null;
    emiStartDate?: string | null;
    emiEndDate?: string | null;
    status?: string | null;
    rejectRemark?: string | null;
    remarks?: string | null;
  }) => {
    return api.put<ClientLogin>(`/client-logins/${id}`, data);
  },
  
  getAll: async () => {
    return api.get<ClientLogin[]>('/client-logins');
  },
  
  getById: async (id: string) => {
    return api.get<ClientLogin>(`/client-logins/${id}`);
  },
  
  getConvertedLeads: async () => {
    return api.get<any[]>('/client-logins/converted-leads');
  },

  uploadDocuments: async (
    clientLoginId: string,
    docs: { title: string; file: File }[],
  ) => {
    if (!docs.length) {
      return { items: [] as ClientLoginDocument[] };
    }

    const formData = new FormData();
    docs.forEach((doc, index) => {
      formData.append('files', doc.file);
      formData.append('titles', doc.title);
    });

    console.log('[ClientLoginsApi.uploadDocuments] Sending docs', {
      clientLoginId,
      docCount: docs.length,
      titles: docs.map((d, i) => ({ index: i, title: d.title, name: d.file.name, size: d.file.size })),
    });

    try {
      const response = await api.post<{ items: ClientLoginDocument[] }>(
        `/client-logins/${clientLoginId}/documents`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      console.log('[ClientLoginsApi.uploadDocuments] Success', {
        status: response.status,
        itemCount: response.data?.items?.length ?? 0,
      });

      return response.data;
    } catch (error: any) {
      console.error('[ClientLoginsApi.uploadDocuments] Error response', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });
      throw error;
    }
  },

  listDocuments: async (clientLoginId: string) => {
    const response = await api.get<{ items: ClientLoginDocument[] }>(
      `/client-logins/${clientLoginId}/documents`,
    );
    return response.data;
  },
};

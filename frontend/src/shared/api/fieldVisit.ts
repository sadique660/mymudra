import { api } from './api';
import type { DateFilter, FieldVisitReport } from '@/lib/types/fieldVisit';

/**
 * Build query string from date filter
 */
function buildQueryString(filters: DateFilter): string {
  const params = new URLSearchParams();
  
  if (filters.period) {
    params.append('period', filters.period);
  }
  if (filters.dateFrom) {
    params.append('dateFrom', filters.dateFrom);
  }
  if (filters.dateTo) {
    params.append('dateTo', filters.dateTo);
  }
  
  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * Download file from blob response
 */
function downloadFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export const fieldVisitApi = {
  /**
   * Get Field Visit Report (Web/Admin)
   */
  async getFieldVisitReport(filters: DateFilter = {}): Promise<FieldVisitReport> {
    const query = buildQueryString(filters);
    const response = await api.get<FieldVisitReport>(`/field-visits${query}`);
    return response.data;
  },

  /**
   * Export Field Visit Report as XLSX (Web/Admin)
   */
  async exportFieldVisitReport(filters: DateFilter = {}): Promise<void> {
    const query = buildQueryString(filters);
    const response = await api.get(`/field-visits/export${query}`, {
      responseType: 'blob',
    });
    downloadFile(response.data as Blob, `field-visit-report-${new Date().toISOString().split('T')[0]}.xlsx`);
  },
};

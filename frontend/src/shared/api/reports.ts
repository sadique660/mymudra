// src/shared/api/reports.ts
import { api } from './api';
import type {
    DateFilter,
    ConversionRateReport,
    LeadsBySourceReport,
    LeadStatusReport,
    LeadAssignmentReport,
    TelecallerActivityReport,
    ConvertedLeadsReport,
    DisbursalReport,
    PostponedLeadsReport,
} from '@/lib/types/reports';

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
    if ((filters as any).partnerBankId) {
        params.append('partnerBankId', (filters as any).partnerBankId);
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

export const reportsApi = {
    /**
     * Get Conversion Rate Report
     */
    async getConversionRateReport(filters: DateFilter = {}): Promise<ConversionRateReport> {
        const query = buildQueryString(filters);
        const response = await api.get<ConversionRateReport>(`/web/reports/conversion-rate${query}`);
        return response.data;
    },

    /**
     * Export Conversion Rate Report as XLSX
     */
    async exportConversionRateReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/conversion-rate/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `conversion-rate-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    async exportConversionRateReportVisual(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/conversion-rate/export-visual${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `conversion-rate-visual-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Leads by Source Report
     */
    async getLeadsBySourceReport(filters: DateFilter = {}): Promise<LeadsBySourceReport> {
        const query = buildQueryString(filters);
        const response = await api.get<LeadsBySourceReport>(`/web/reports/leads-by-source${query}`);
        return response.data;
    },

    /**
     * Export Leads by Source Report as XLSX
     */
    async exportLeadsBySourceReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/leads-by-source/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `leads-by-source-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Lead Status Distribution Report
     */
    async getLeadStatusReport(filters: DateFilter = {}): Promise<LeadStatusReport> {
        const query = buildQueryString(filters);
        const response = await api.get<LeadStatusReport>(`/web/reports/lead-status${query}`);
        return response.data;
    },

    /**
     * Export Lead Status Report as XLSX
     */
    async exportLeadStatusReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/lead-status/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `lead-status-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Lead Assignment Performance Report
     */
    async getLeadAssignmentReport(filters: DateFilter = {}): Promise<LeadAssignmentReport> {
        const query = buildQueryString(filters);
        const response = await api.get<LeadAssignmentReport>(`/web/reports/lead-assignment${query}`);
        return response.data;
    },

    /**
     * Export Lead Assignment Report as XLSX
     */
    async exportLeadAssignmentReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/lead-assignment/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `lead-assignment-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Telecaller Activity Report
     */
    async getTelecallerActivityReport(filters: DateFilter = {}): Promise<TelecallerActivityReport> {
        const query = buildQueryString(filters);
        const response = await api.get<TelecallerActivityReport>(`/web/reports/telecaller-activity${query}`);
        return response.data;
    },

    /**
     * Export Telecaller Activity Report as XLSX
     */
    async exportTelecallerActivityReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/telecaller-activity/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `telecaller-activity-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    async exportTelecallerActivityReportVisual(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/telecaller-activity/export-visual${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `telecaller-activity-visual-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Converted Leads Report
     */
    async getConvertedLeadsReport(filters: DateFilter = {}): Promise<ConvertedLeadsReport> {
        const query = buildQueryString(filters);
        const response = await api.get<ConvertedLeadsReport>(`/web/reports/converted-leads${query}`);
        return response.data;
    },

    /**
     * Export Converted Leads Report as XLSX
     */
    async exportConvertedLeadsReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/converted-leads/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `converted-leads-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    async exportConvertedLeadsReportVisual(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/converted-leads/export-visual${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `converted-leads-visual-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Disbursal Report
     */
    async getDisbursalReport(filters: DateFilter = {}): Promise<DisbursalReport> {
        const query = buildQueryString(filters);
        const response = await api.get<DisbursalReport>(`/web/reports/disbursal${query}`);
        return response.data;
    },

    /**
     * Export Disbursal Report as XLSX
     */
    async exportDisbursalReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/disbursal/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `disbursal-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Export Disbursal Details as-shown-in-table (visual) XLSX
     */
    async exportDisbursalReportVisual(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/disbursal/export-visual${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `disbursal-details-visual-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    /**
     * Get Postponed Leads Report
     */
    async getPostponedLeadsReport(filters: DateFilter = {}): Promise<PostponedLeadsReport> {
        const query = buildQueryString(filters);
        const response = await api.get<PostponedLeadsReport>(`/web/reports/postponed-leads${query}`);
        return response.data;
    },

    /**
     * Export Postponed Leads Report as XLSX
     */
    async exportPostponedLeadsReport(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/postponed-leads/export${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `postponed-leads-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    },

    async exportPostponedLeadsReportVisual(filters: DateFilter = {}): Promise<void> {
        const query = buildQueryString(filters);
        const response = await api.get(`/web/reports/postponed-leads/export-visual${query}`, {
            responseType: 'blob',
        });
        downloadFile(response.data as Blob, `postponed-leads-visual-${new Date().toISOString().split('T')[0]}.xlsx`);
    },
};

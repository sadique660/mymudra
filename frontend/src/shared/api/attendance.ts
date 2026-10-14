// src/shared/api/attendance.ts
import { api } from './api';
import type {
  DateFilter,
  AttendanceReport,
  CheckInInput,
  CheckOutInput,
  AttendanceStatus,
} from '@/lib/types/attendance';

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

export const attendanceApi = {
  /**
   * Get Attendance Report (Web/Admin)
   */
  async getAttendanceReport(filters: DateFilter = {}): Promise<AttendanceReport> {
    const query = buildQueryString(filters);
    const response = await api.get<AttendanceReport>(`/web/attendance${query}`);
    return response.data;
  },

  /**
   * Export Attendance Report as XLSX (Web/Admin)
   */
  async exportAttendanceReport(filters: DateFilter = {}): Promise<void> {
    const query = buildQueryString(filters);
    const response = await api.get(`/web/attendance/export${query}`, {
      responseType: 'blob',
    });
    downloadFile(response.data as Blob, `attendance-report-${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  /**
   * Get today's attendance status (Mobile)
   */
  async getTodayStatus(): Promise<AttendanceStatus> {
    const response = await api.get<AttendanceStatus>('/mobile/attendance/status');
    return response.data;
  },

  /**
   * Check in (Mobile)
   */
  async checkIn(data: CheckInInput): Promise<AttendanceStatus> {
    const response = await api.post<AttendanceStatus>('/mobile/attendance/checkin', data);
    return response.data;
  },

  /**
   * Check out (Mobile)
   */
  async checkOut(data: CheckOutInput): Promise<AttendanceStatus> {
    const response = await api.post<AttendanceStatus>('/mobile/attendance/checkout', data);
    return response.data;
  },
};

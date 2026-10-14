// src/lib/types/attendance.ts

export type ReportPeriod = 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';

export interface DateFilter {
  dateFrom?: string;
  dateTo?: string;
  period?: ReportPeriod;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  date: string;
  checkInTime: string | null;
  checkInLocation: string | null;
  checkInLat: number | null;
  checkInLng: number | null;
  checkOutTime: string | null;
  checkOutLocation: string | null;
  checkOutLat: number | null;
  checkOutLng: number | null;
  status: string;
  workHours: number | null;
  remarks: string | null;
}

export interface AttendanceReport {
  summary: {
    totalRecords: number;
    checkedIn: number;
    checkedOut: number;
    absent: number;
    averageWorkHours: number;
  };
  records: AttendanceRecord[];
  byUser: Array<{
    userId: string;
    userName: string;
    role: string;
    totalDays: number;
    presentDays: number;
    absentDays: number;
    averageWorkHours: number;
  }>;
}

// Mobile checkin/checkout types
export interface CheckInInput {
  latitude?: number;
  longitude?: number;
  location?: string;
}

export interface CheckOutInput {
  latitude?: number;
  longitude?: number;
  location?: string;
}

export interface AttendanceStatus {
  hasCheckedIn: boolean;
  hasCheckedOut: boolean;
  attendance: {
    id: string;
    date: Date;
    checkInTime: Date | null;
    checkInLocation: string | null;
    checkOutTime: Date | null;
    checkOutLocation: string | null;
    status: string;
    workHours: number | null;
  } | null;
}

// src/modules/attendance/web/attendance.service.ts
import { prisma } from "../../../shared/utils/prismaClient.js";
import { logger } from "../../../shared/utils/logger.js";
import { startOfDay, endOfDay, subDays, startOfWeek, startOfMonth } from "date-fns";

export interface DateFilter {
  dateFrom?: string;
  dateTo?: string;
  period?: 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  date: Date;
  checkInTime: Date | null;
  checkInLocation: string | null;
  checkInLat: number | null;
  checkInLng: number | null;
  checkOutTime: Date | null;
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

/**
 * Get date range based on period filter
 */
function getDateRange(filters: DateFilter): { dateFrom: Date; dateTo: Date } {
  const now = new Date();
  const dateTo = endOfDay(now);
  let dateFrom: Date;

  if (filters.period === 'daily') {
    dateFrom = startOfDay(now);
  } else if (filters.period === 'weekly') {
    dateFrom = startOfWeek(now, { weekStartsOn: 1 }); // Monday
  } else if (filters.period === '15days') {
    dateFrom = startOfDay(subDays(now, 15));
  } else if (filters.period === 'monthly') {
    dateFrom = startOfMonth(now);
  } else if (filters.period === 'custom' && filters.dateFrom && filters.dateTo) {
    dateFrom = startOfDay(new Date(filters.dateFrom));
    return { dateFrom, dateTo: endOfDay(new Date(filters.dateTo)) };
  } else {
    // Default to last 30 days
    dateFrom = startOfDay(subDays(now, 30));
  }

  return { dateFrom, dateTo };
}

export const WebAttendanceService = {
  /**
   * Get Attendance Report with filters
   */
  async getAttendanceReport(filters: DateFilter): Promise<AttendanceReport> {
    logger.info({ filters }, "Generating attendance report");
    
    const { dateFrom, dateTo } = getDateRange(filters);

    // Fetch all attendance records in date range
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        date: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { date: 'desc' },
        { checkInTime: 'desc' },
      ],
    });

    const totalRecords = attendanceRecords.length;
    const checkedIn = attendanceRecords.filter((r: any) => r.status === 'CHECKED_IN').length;
    const checkedOut = attendanceRecords.filter((r: any) => r.status === 'CHECKED_OUT').length;
    const absent = attendanceRecords.filter((r: any) => r.status === 'ABSENT').length;
    
    const workHoursSum = attendanceRecords.reduce((sum: number, r: any) => sum + (r.workHours || 0), 0);
    const averageWorkHours = totalRecords > 0 ? workHoursSum / totalRecords : 0;

    // Format records
    const records: AttendanceRecord[] = attendanceRecords.map((record: any) => ({
      id: record.id,
      userId: record.userId,
      userName: record.user?.name || record.user?.email || 'Unknown',
      userRole: record.user?.role?.name || 'Unknown',
      date: record.date,
      checkInTime: record.checkInTime,
      checkInLocation: record.checkInLocation,
      checkInLat: record.checkInLat,
      checkInLng: record.checkInLng,
      checkOutTime: record.checkOutTime,
      checkOutLocation: record.checkOutLocation,
      checkOutLat: record.checkOutLat,
      checkOutLng: record.checkOutLng,
      status: record.status,
      workHours: record.workHours,
      remarks: record.remarks,
    }));

    // Calculate by user statistics
    const userMap = new Map<string, {
      name: string;
      role: string;
      total: number;
      present: number;
      absent: number;
      workHoursTotal: number;
    }>();

    attendanceRecords.forEach((record: any) => {
      const key = record.userId;
      if (!userMap.has(key)) {
        userMap.set(key, {
          name: record.user?.name || record.user?.email || 'Unknown',
          role: record.user?.role?.name || 'Unknown',
          total: 0,
          present: 0,
          absent: 0,
          workHoursTotal: 0,
        });
      }
      const entry = userMap.get(key)!;
      entry.total++;
      if (record.status !== 'ABSENT') {
        entry.present++;
      } else {
        entry.absent++;
      }
      entry.workHoursTotal += record.workHours || 0;
    });

    const byUser = Array.from(userMap.entries()).map(([userId, data]) => ({
      userId,
      userName: data.name,
      role: data.role,
      totalDays: data.total,
      presentDays: data.present,
      absentDays: data.absent,
      averageWorkHours: data.present > 0 ? data.workHoursTotal / data.present : 0,
    }));

    return {
      summary: {
        totalRecords,
        checkedIn,
        checkedOut,
        absent,
        averageWorkHours: Math.round(averageWorkHours * 100) / 100,
      },
      records,
      byUser,
    };
  },
};

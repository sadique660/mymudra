// src/modules/attendance/mobile/attendance.service.ts
import { prisma } from "../../../shared/utils/prismaClient.js";
import { logger } from "../../../shared/utils/logger.js";
import { differenceInHours, differenceInMinutes } from "date-fns";
import { getISTDate, getISTStartOfDay } from "../../../shared/utils/timezone.js";

export interface CheckInInput {
  latitude?: number | undefined;
  longitude?: number | undefined;
  location?: string | undefined; // Full address string
}

export interface CheckOutInput {
  latitude?: number | undefined;
  longitude?: number | undefined;
  location?: string | undefined; // Full address string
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

/**
 * Calculate work hours between check-in and check-out
 */
function calculateWorkHours(checkInTime: Date, checkOutTime: Date): number {
  const hours = differenceInHours(checkOutTime, checkInTime);
  const minutes = differenceInMinutes(checkOutTime, checkInTime) % 60;
  return hours + (minutes / 60);
}

export const MobileAttendanceService = {
  /**
   * Check in - Create or update today's attendance record
   */
  async checkIn(
    userId: string,
    input: CheckInInput
  ): Promise<AttendanceStatus> {
    logger.info({ userId, input }, "Processing check-in");

    const today = getISTStartOfDay();
    const now = getISTDate();

    // Check if already checked in today
    const existing = await prisma.attendance.findUnique({
      where: {
        unique_user_date_attendance: {
          userId,
          date: today,
        },
      },
    });

    if (existing && existing.checkInTime) {
      // Already checked in today
      logger.warn({ userId, existingId: existing.id }, "User already checked in today");
      return {
        hasCheckedIn: true,
        hasCheckedOut: existing.checkOutTime !== null,
        attendance: {
          id: existing.id,
          date: existing.date,
          checkInTime: existing.checkInTime,
          checkInLocation: existing.checkInLocation,
          checkOutTime: existing.checkOutTime,
          checkOutLocation: existing.checkOutLocation,
          status: existing.status,
          workHours: existing.workHours,
        },
      };
    }

    // Create or update attendance record
    const attendance = await prisma.attendance.upsert({
      where: {
        unique_user_date_attendance: {
          userId,
          date: today,
        },
      },
      create: {
        userId,
        date: today,
        checkInTime: now,
        checkInLat: input.latitude || null,
        checkInLng: input.longitude || null,
        checkInLocation: input.location || null,
        status: 'CHECKED_IN',
      },
      update: {
        checkInTime: now,
        checkInLat: input.latitude || null,
        checkInLng: input.longitude || null,
        checkInLocation: input.location || null,
        status: 'CHECKED_IN',
      },
    });

    logger.info({ userId, attendanceId: attendance.id }, "Check-in successful");

    return {
      hasCheckedIn: true,
      hasCheckedOut: false,
      attendance: {
        id: attendance.id,
        date: attendance.date,
        checkInTime: attendance.checkInTime,
        checkInLocation: attendance.checkInLocation,
        checkOutTime: attendance.checkOutTime,
        checkOutLocation: attendance.checkOutLocation,
        status: attendance.status,
        workHours: attendance.workHours,
      },
    };
  },

  /**
   * Check out - Update today's attendance record
   */
  async checkOut(
    userId: string,
    input: CheckOutInput
  ): Promise<AttendanceStatus> {
    logger.info({ userId, input }, "Processing check-out");

    const today = getISTStartOfDay();
    const now = getISTDate();

    // Find today's attendance record
    const existing = await prisma.attendance.findUnique({
      where: {
        unique_user_date_attendance: {
          userId,
          date: today,
        },
      },
    });

    if (!existing) {
      throw new Error('No check-in record found for today. Please check in first.');
    }

    if (!existing.checkInTime) {
      throw new Error('No check-in time found. Please check in first.');
    }

    if (existing.checkOutTime) {
      // Already checked out today
      logger.warn({ userId, existingId: existing.id }, "User already checked out today");
      return {
        hasCheckedIn: true,
        hasCheckedOut: true,
        attendance: {
          id: existing.id,
          date: existing.date,
          checkInTime: existing.checkInTime,
          checkInLocation: existing.checkInLocation,
          checkOutTime: existing.checkOutTime,
          checkOutLocation: existing.checkOutLocation,
          status: existing.status,
          workHours: existing.workHours,
        },
      };
    }

    // Calculate work hours
    const workHours = calculateWorkHours(existing.checkInTime, now);

    // Update attendance record
    const attendance = await prisma.attendance.update({
      where: {
        id: existing.id,
      },
      data: {
        checkOutTime: now,
        checkOutLat: input.latitude || null,
        checkOutLng: input.longitude || null,
        checkOutLocation: input.location || null,
        status: 'CHECKED_OUT',
        workHours: Math.round(workHours * 100) / 100, // Round to 2 decimals
      },
    });

    logger.info({ userId, attendanceId: attendance.id, workHours }, "Check-out successful");

    return {
      hasCheckedIn: true,
      hasCheckedOut: true,
      attendance: {
        id: attendance.id,
        date: attendance.date,
        checkInTime: attendance.checkInTime,
        checkInLocation: attendance.checkInLocation,
        checkOutTime: attendance.checkOutTime,
        checkOutLocation: attendance.checkOutLocation,
        status: attendance.status,
        workHours: attendance.workHours,
      },
    };
  },

  /**
   * Get today's attendance status for a user
   */
  async getTodayStatus(userId: string): Promise<AttendanceStatus> {
    logger.info({ userId }, "Fetching today's attendance status");

    const today = getISTStartOfDay();

    const attendance = await prisma.attendance.findUnique({
      where: {
        unique_user_date_attendance: {
          userId,
          date: today,
        },
      },
    });

    if (!attendance) {
      return {
        hasCheckedIn: false,
        hasCheckedOut: false,
        attendance: null,
      };
    }

    return {
      hasCheckedIn: attendance.checkInTime !== null,
      hasCheckedOut: attendance.checkOutTime !== null,
      attendance: {
        id: attendance.id,
        date: attendance.date,
        checkInTime: attendance.checkInTime,
        checkInLocation: attendance.checkInLocation,
        checkOutTime: attendance.checkOutTime,
        checkOutLocation: attendance.checkOutLocation,
        status: attendance.status,
        workHours: attendance.workHours,
      },
    };
  },
};

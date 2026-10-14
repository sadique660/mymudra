// src/modules/attendance/web/attendance.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { WebAttendanceService, type DateFilter } from './attendance.service.js';
import { MobileAttendanceService } from '../mobile/attendance.service.js';
import { logger } from '../../../shared/utils/logger.js';
import ExcelJS from 'exceljs';

/**
 * Parse date filter from query parameters
 */
function parseDateFilter(query: any): DateFilter {
  const { period, dateFrom, dateTo } = query;
  
  const filter: DateFilter = {};
  
  if (period && ['daily', 'weekly', '15days', 'monthly', 'custom'].includes(period)) {
    filter.period = period as 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';
  }
  
  if (dateFrom) filter.dateFrom = dateFrom as string;
  if (dateTo) filter.dateTo = dateTo as string;
  
  return filter;
}

/**
 * GET /api/web/attendance
 * Get attendance report
 */
export async function getAttendanceReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebAttendanceService.getAttendanceReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate attendance report');
    next(error);
  }
}

/**
 * GET /api/web/attendance/export
 * Export attendance report as XLSX
 */
export async function exportAttendanceReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebAttendanceService.getAttendanceReport(filters);

    const workbook = new ExcelJS.Workbook();
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Records', value: report.summary.totalRecords },
      { metric: 'Checked In', value: report.summary.checkedIn },
      { metric: 'Checked Out', value: report.summary.checkedOut },
      { metric: 'Absent', value: report.summary.absent },
      { metric: 'Average Work Hours', value: report.summary.averageWorkHours },
    ]);

    // Attendance Records Sheet
    const recordsSheet = workbook.addWorksheet('Attendance Records');
    recordsSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'userRole', width: 20 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Check-In Time', key: 'checkInTime', width: 20 },
      { header: 'Check-In Location', key: 'checkInLocation', width: 40 },
      { header: 'Check-In Lat', key: 'checkInLat', width: 15 },
      { header: 'Check-In Lng', key: 'checkInLng', width: 15 },
      { header: 'Check-Out Time', key: 'checkOutTime', width: 20 },
      { header: 'Check-Out Location', key: 'checkOutLocation', width: 40 },
      { header: 'Check-Out Lat', key: 'checkOutLat', width: 15 },
      { header: 'Check-Out Lng', key: 'checkOutLng', width: 15 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Work Hours', key: 'workHours', width: 15 },
      { header: 'Remarks', key: 'remarks', width: 30 },
    ];
    recordsSheet.addRows(
      report.records.map(record => ({
        userName: record.userName,
        userRole: record.userRole,
        date: record.date.toISOString().split('T')[0],
        checkInTime: record.checkInTime ? record.checkInTime.toLocaleString() : 'N/A',
        checkInLocation: record.checkInLocation || 'N/A',
        checkInLat: record.checkInLat || 'N/A',
        checkInLng: record.checkInLng || 'N/A',
        checkOutTime: record.checkOutTime ? record.checkOutTime.toLocaleString() : 'N/A',
        checkOutLocation: record.checkOutLocation || 'N/A',
        checkOutLat: record.checkOutLat || 'N/A',
        checkOutLng: record.checkOutLng || 'N/A',
        status: record.status,
        workHours: record.workHours || 'N/A',
        remarks: record.remarks || '',
      }))
    );

    // By User Sheet
    const byUserSheet = workbook.addWorksheet('By User');
    byUserSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'role', width: 20 },
      { header: 'Total Days', key: 'totalDays', width: 15 },
      { header: 'Present Days', key: 'presentDays', width: 15 },
      { header: 'Absent Days', key: 'absentDays', width: 15 },
      { header: 'Avg Work Hours', key: 'averageWorkHours', width: 18 },
    ];
    byUserSheet.addRows(report.byUser);

    // Style headers
    [summarySheet, recordsSheet, byUserSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=attendance-report-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export attendance report');
    next(error);
  }
}

/**
 * GET /api/web/attendance/staff/status
 * Get today's attendance status for the authenticated staff user
 */
export async function getStaffTodayStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const status = await MobileAttendanceService.getTodayStatus(req.user.id);
    res.json(status);
  } catch (error) {
    logger.error({ error }, 'Failed to get staff attendance status (web)');
    next(error);
  }
}

/**
 * POST /api/web/attendance/staff/checkin
 * Staff check-in for today (web)
 */
export async function staffCheckInHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { latitude, longitude, location } = req.body ?? {};

    const result = await MobileAttendanceService.checkIn(req.user.id, {
      latitude,
      longitude,
      location,
    });

    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Failed to check in (web staff)');
    next(error);
  }
}

/**
 * POST /api/web/attendance/staff/checkout
 * Staff check-out for today (web)
 */
export async function staffCheckOutHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { latitude, longitude, location } = req.body ?? {};

    const result = await MobileAttendanceService.checkOut(req.user.id, {
      latitude,
      longitude,
      location,
    });

    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Failed to check out (web staff)');
    next(error);
  }
}

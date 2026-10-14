// src/modules/attendance/web/routes.ts
import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import {
  getAttendanceReportHandler,
  exportAttendanceReportHandler,
  getStaffTodayStatusHandler,
  staffCheckInHandler,
  staffCheckOutHandler,
} from './attendance.controller.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

/**
 * Attendance Web Routes (Admin)
 * 
 * Query Parameters:
 * - period: 'daily' | 'weekly' | '15days' | 'monthly' | 'custom'
 * - dateFrom: ISO date string (required if period=custom)
 * - dateTo: ISO date string (required if period=custom)
 */

// Get attendance report
router.get('/', getAttendanceReportHandler);

// Export attendance report as XLSX
router.get('/export', exportAttendanceReportHandler);

// Staff self-service attendance (Web, unencrypted, uses MobileAttendanceService logic)
router.get('/staff/status', getStaffTodayStatusHandler);
router.post('/staff/checkin', staffCheckInHandler);
router.post('/staff/checkout', staffCheckOutHandler);

export default router;

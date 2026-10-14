import { Router } from 'express';
import { requireAuth } from '../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import { ReportsService } from './reports.service.js';

async function getLeadsReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { city, scoreMin, scoreMax, dateFrom, dateTo } = req.query;
    const filters: { city?: string; scoreMin?: number; scoreMax?: number; dateFrom?: string; dateTo?: string } = {};
    if (city) filters.city = city as string;
    if (scoreMin) filters.scoreMin = Number(scoreMin);
    if (scoreMax) filters.scoreMax = Number(scoreMax);
    if (dateFrom) filters.dateFrom = dateFrom as string;
    if (dateTo) filters.dateTo = dateTo as string;
    const report = await ReportsService.getLeadsReport(filters);
    res.json(report);
  } catch (error) {
    next(error);
  }
}

async function getAttendanceReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, dateFrom, dateTo } = req.query;
    const filters: { userId?: string; dateFrom?: string; dateTo?: string } = {};
    if (userId) filters.userId = userId as string;
    if (dateFrom) filters.dateFrom = dateFrom as string;
    if (dateTo) filters.dateTo = dateTo as string;
    const report = await ReportsService.getAttendanceReport(filters);
    res.json(report);
  } catch (error) {
    next(error);
  }
}

async function getUsersReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await ReportsService.getUsersReport();
    res.json(report);
  } catch (error) {
    next(error);
  }
}

const router = Router();

// All reports require auth
router.use(requireAuth);

router.get('/leads', getLeadsReportHandler);
router.get('/attendance', getAttendanceReportHandler);
router.get('/users', getUsersReportHandler);

export default router;

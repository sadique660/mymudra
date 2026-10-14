import type { Request, Response, NextFunction } from 'express';
import { AdminService } from './admin.service.js';

export async function getStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await AdminService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

export async function getDashboardHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await AdminService.getDashboardData();
    res.json(data);
  } catch (error) {
    next(error);
  }
}

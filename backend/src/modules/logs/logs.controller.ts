import type { Request, Response, NextFunction } from 'express';
import { LogsService } from './logs.service.js';

export async function getLogsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { level, userId, action, dateFrom, dateTo, skip, take } = req.query;
    const filters: { level?: string; userId?: string; action?: string; dateFrom?: string; dateTo?: string; skip?: number; take?: number } = {};
    if (level) filters.level = level as string;
    if (userId) filters.userId = userId as string;
    if (action) filters.action = action as string;
    if (dateFrom) filters.dateFrom = dateFrom as string;
    if (dateTo) filters.dateTo = dateTo as string;
    if (skip) filters.skip = Number(skip);
    if (take) filters.take = Number(take);
    const result = await LogsService.getLogs(filters);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getLogHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const log = await LogsService.getLogById(id);
    res.json({ log });
  } catch (error) {
    next(error);
  }
}

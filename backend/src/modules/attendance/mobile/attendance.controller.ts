// src/modules/attendance/mobile/attendance.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { MobileAttendanceService } from './attendance.service.js';
import { logger } from '../../../shared/utils/logger.js';
import { z } from 'zod';

const CheckInSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  location: z.string().optional(),
});

const CheckOutSchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  location: z.string().optional(),
});

/**
 * POST /api/mobile/attendance/checkin
 * Check in for today
 */
export async function checkInHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const input = CheckInSchema.parse(req.body);
    const result = await MobileAttendanceService.checkIn(req.user.id, input);
    
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Failed to check in');
    next(error);
  }
}

/**
 * POST /api/mobile/attendance/checkout
 * Check out for today
 */
export async function checkOutHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const input = CheckOutSchema.parse(req.body);
    const result = await MobileAttendanceService.checkOut(req.user.id, input);
    
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Failed to check out');
    next(error);
  }
}

/**
 * GET /api/mobile/attendance/status
 * Get today's attendance status
 */
export async function getStatusHandler(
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
    logger.error({ error }, 'Failed to get attendance status');
    next(error);
  }
}

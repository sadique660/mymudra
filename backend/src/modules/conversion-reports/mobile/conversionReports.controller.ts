import type { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { subDays, subMonths, startOfDay, endOfDay } from 'date-fns';
import { logger } from '../../../shared/utils/logger.js';

type TimePeriod = 'day' | 'week' | 'fifteenDays' | 'month' | 'threeMonths' | 'sixMonths' | 'year' | 'lifetime';
interface DateRange {
  gte: Date;
  lte: Date;
}

interface ConversionStatsResult {
  convertedLeads: Record<TimePeriod, number>;
  successfulLogins: Record<TimePeriod, number>;
}

export async function getConversionStats(req: Request, res: Response) {
  const prisma = new PrismaClient();
  const { timePeriods = [], userId }: { timePeriods?: TimePeriod[]; userId?: string } = req.body;
  
  try {
    // Get current date in IST
    const now = new Date();
    
    // Prepare date ranges for all requested time periods
    const dateRanges: Record<TimePeriod, DateRange> = {
      day: { gte: startOfDay(now), lte: endOfDay(now) },
      week: { gte: subDays(now, 7), lte: now },
      fifteenDays: { gte: subDays(now, 15), lte: now },
      month: { gte: subDays(now, 30), lte: now },
      threeMonths: { gte: subMonths(now, 3), lte: now },
      sixMonths: { gte: subMonths(now, 6), lte: now },
      year: { gte: subDays(now, 365), lte: now },
      lifetime: { gte: new Date(0), lte: now } // All time
    };
    
    // Initialize result structure with all time periods set to 0
    const result: ConversionStatsResult = {
      convertedLeads: {
        day: 0,
        week: 0,
        fifteenDays: 0,
        month: 0,
        threeMonths: 0,
        sixMonths: 0,
        year: 0,
        lifetime: 0
      },
      successfulLogins: {
        day: 0,
        week: 0,
        fifteenDays: 0,
        month: 0,
        threeMonths: 0,
        sixMonths: 0,
        year: 0,
        lifetime: 0
      }
    };
    
    // Process each requested time period
    for (const period of timePeriods) {
      if (!dateRanges[period]) continue;
      
      // Build base where clause
      const whereClause = {
        newStatus: 'CONVERTED',
        createdAt: dateRanges[period]
      } as const;

      // Add user filtering if userId provided
      if (userId) {
        Object.assign(whereClause, {
          OR: [
            { createdById: userId },
            { 
              lead: { 
                sourceId: userId,
                sourceType: { in: ['FIELD_AGENT', 'SENIOR'] } 
              }
            }
          ]
        });
      }

      // Query converted leads
      const leadsCount = await prisma.leadEvent.count({
        where: whereClause
      });
      
      // Query successful client logins (status=APPROVED)
      const loginsCount = await prisma.clientLogin.count({
        where: {
          status: 'APPROVED',
          createdAt: dateRanges[period],
          ...(userId && { convertedById: userId })
        }
      });
      
      result.convertedLeads[period] = leadsCount;
      result.successfulLogins[period] = loginsCount;
    }
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error(error, 'Failed to fetch conversion stats');
    res.status(500).json({
      success: false,
      error: 'Failed to fetch conversion stats'
    });
  } finally {
    await prisma.$disconnect();
  }
}

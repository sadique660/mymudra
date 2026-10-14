// TODO: This file needs to be refactored to match the current FieldVisit schema
// The FieldVisit model doesn't have: scheduledAt, lead relation, visitedAt, or remarks fields
// These handlers are currently disabled to prevent build errors

/*
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../../../shared/utils/prismaClient.js';
import { getISTDate } from '../../../shared/utils/timezone.js';

// Get assigned field visits (today + tomorrow)
export async function getAssignedVisitsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const now = getISTDate();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const todayEnd = new Date(now.setHours(23, 59, 59, 999));
    
    const tomorrowStart = new Date(todayEnd);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    tomorrowStart.setHours(0, 0, 0, 0);
    
    const tomorrowEnd = new Date(tomorrowStart);
    tomorrowEnd.setHours(23, 59, 59, 999);

    // Get today's visits
    const todayVisits = await prisma.fieldVisit.findMany({
      where: {
        agentId: userId,
        scheduledAt: {
          gte: todayStart,
          lte: todayEnd,
        },
        status: {
          in: ['SCHEDULED', 'RESCHEDULED'],
        },
      },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    // Get tomorrow's visits
    const tomorrowVisits = await prisma.fieldVisit.findMany({
      where: {
        agentId: userId,
        scheduledAt: {
          gte: tomorrowStart,
          lte: tomorrowEnd,
        },
        status: {
          in: ['SCHEDULED', 'RESCHEDULED'],
        },
      },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    res.json({
      today: todayVisits,
      tomorrow: tomorrowVisits,
    });
  } catch (error) {
    next(error);
  }
}

// Get follow-up field visits (rescheduled/pending)
export async function getFollowUpVisitsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const now = getISTDate();

    // Get all rescheduled or pending visits
    const visits = await prisma.fieldVisit.findMany({
      where: {
        agentId: userId,
        status: 'RESCHEDULED',
      },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            address: true,
            city: true,
            state: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    res.json({ visits });
  } catch (error) {
    next(error);
  }
}

// Get field visit by ID
export async function getVisitByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!id) return res.status(400).json({ error: 'Visit ID is required' });

    const visit = await prisma.fieldVisit.findFirst({
      where: {
        id,
        agentId: userId,
      },
      include: {
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            address: true,
            city: true,
            state: true,
            pincode: true,
          },
        },
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!visit) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    res.json({ visit });
  } catch (error) {
    next(error);
  }
}

// Complete field visit
export async function completeVisitHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId || !id) return res.status(401).json({ error: 'Unauthorized' });

    const { remarks, latitude, longitude } = req.body;

    if (!remarks) {
      return res.status(400).json({ error: 'Remarks are required' });
    }

    // Verify the visit belongs to the user
    const visit = await prisma.fieldVisit.findFirst({
      where: {
        id,
        agentId: userId,
      },
    });

    if (!visit) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    // Update the visit
    const updatedVisit = await prisma.fieldVisit.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        visitedAt: getISTDate(),
        remarks,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
      },
    });

    res.json({ visit: updatedVisit });
  } catch (error) {
    next(error);
  }
}

// Reschedule field visit
export async function rescheduleVisitHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId || !id) return res.status(401).json({ error: 'Unauthorized' });

    const { reason, newDate } = req.body;

    if (!reason || !newDate) {
      return res.status(400).json({ error: 'Reason and new date are required' });
    }

    // Verify the visit belongs to the user
    const existingVisit = await prisma.fieldVisit.findFirst({
      where: {
        id,
        agentId: userId,
      },
    });

    if (!existingVisit) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    // Update the visit
    const updatedVisit = await prisma.fieldVisit.update({
      where: { id },
      data: {
        status: 'RESCHEDULED',
        scheduledAt: new Date(newDate),
        remarks: reason,
      },
    });

    res.json({ visit: updatedVisit });
  } catch (error) {
    next(error);
  }
}
*/

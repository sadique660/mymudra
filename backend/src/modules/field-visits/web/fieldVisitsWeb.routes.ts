// src/modules/field-visits/web/fieldVisitsWeb.routes.ts
import { Router, type Request, type Response, type NextFunction } from 'express';
import { FieldVisitsService } from '../fieldVisits.service.js';
import { requireAuth } from '../../../middleware/jwtAuth.js';
import { prisma } from '../../../shared/utils/prismaClient.js';

const router = Router();

// Apply authentication to all routes
router.use(requireAuth);

// Get field visit report with aggregated data (Admin only)
export async function getFieldVisitReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userRole = req.user?.role;
    
    // Only admins and supervisors can view all field visits
    if (userRole !== 'ADMIN' && userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { period, dateFrom, dateTo } = req.query;

    // Calculate date range based on period — IST‑aware
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

    function istNowStartOfDay(): Date {
      const nowUTC = Date.now();
      const nowIST = new Date(nowUTC + IST_OFFSET_MS);
      const y = nowIST.getUTCFullYear();
      const m = nowIST.getUTCMonth();
      const d = nowIST.getUTCDate();
      return new Date(Date.UTC(y, m, d, 0, 0, 0, 0) - IST_OFFSET_MS);
    }

    function istNowEndOfDay(): Date {
      const nowUTC = Date.now();
      const nowIST = new Date(nowUTC + IST_OFFSET_MS);
      const y = nowIST.getUTCFullYear();
      const m = nowIST.getUTCMonth();
      const d = nowIST.getUTCDate();
      return new Date(Date.UTC(y, m, d, 23, 59, 59, 999) - IST_OFFSET_MS);
    }

    let startDate: Date;
    let endDate: Date = istNowEndOfDay();

    switch (period) {
      case 'daily':
        startDate = istNowStartOfDay();
        break;
      case 'weekly':
        startDate = new Date(istNowStartOfDay().getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '15days':
        startDate = new Date(istNowStartOfDay().getTime() - 15 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly': {
        const nowUTC = Date.now();
        const nowIST = new Date(nowUTC + IST_OFFSET_MS);
        const y = nowIST.getUTCFullYear();
        const m = nowIST.getUTCMonth() - 1;
        startDate = new Date(Date.UTC(y, m, nowIST.getUTCDate(), 0, 0, 0, 0) - IST_OFFSET_MS);
        break;
      }
      case 'custom':
        if (dateFrom && dateTo) {
          startDate = new Date(`${dateFrom as string}T00:00:00+05:30`);
          endDate = new Date(`${dateTo as string}T23:59:59.999+05:30`);
        } else {
          const nowUTC2 = Date.now();
          const nowIST2 = new Date(nowUTC2 + IST_OFFSET_MS);
          const y2 = nowIST2.getUTCFullYear();
          const m2 = nowIST2.getUTCMonth() - 1;
          startDate = new Date(Date.UTC(y2, m2, nowIST2.getUTCDate(), 0, 0, 0, 0) - IST_OFFSET_MS);
        }
        break;
      default: {
        const nowUTC3 = Date.now();
        const nowIST3 = new Date(nowUTC3 + IST_OFFSET_MS);
        const y3 = nowIST3.getUTCFullYear();
        const m3 = nowIST3.getUTCMonth() - 1;
        startDate = new Date(Date.UTC(y3, m3, nowIST3.getUTCDate(), 0, 0, 0, 0) - IST_OFFSET_MS);
      }
    }

    // Fetch all field visits in date range with related data
    const fieldVisits = await prisma.fieldVisit.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        agent: {
          include: {
            role: true,
          },
        },
        loanType: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate summary
    const summary = {
      totalVisits: fieldVisits.length,
      completedVisits: fieldVisits.filter((v: any) => v.status === 'COMPLETED').length,
      pendingVisits: fieldVisits.filter((v: any) => v.status === 'PENDING').length,
      lostVisits: fieldVisits.filter((v: any) => v.status === 'REJECTED').length,
    };

    // Format records for frontend
    const records = fieldVisits.map((visit: any) => ({
      id: visit.id,
      leadId: null, // No lead relation in new model
      leadName: `${visit.clientFirstName} ${visit.clientLastName}`,
      agentId: visit.agentId,
      agentName: visit.agent.name || 'Unknown Agent',
      agentRole: visit.agent.role.name,
      visitLocation: visit.locationString || visit.clientLocation,
      scheduledAt: null,
      visitedAt: visit.createdAt.toISOString(),
      latitude: visit.latitude,
      longitude: visit.longitude,
      status: visit.status,
      remarks: visit.loanType ? `Loan Type: ${visit.loanType.name}` : null,
      imageUrl: visit.imagePath ? `/uploads/${visit.imagePath}` : null,
    }));

    // Aggregate by agent
    const agentMap = new Map<string, {
      agentId: string;
      agentName: string;
      role: string;
      totalVisits: number;
      completedVisits: number;
      pendingVisits: number;
      lostVisits: number;
    }>();
    
    fieldVisits.forEach((visit: any) => {
      const agentId = visit.agentId;
      
      if (!agentMap.has(agentId)) {
        agentMap.set(agentId, {
          agentId,
          agentName: visit.agent.name || 'Unknown Agent',
          role: visit.agent.role.name,
          totalVisits: 0,
          completedVisits: 0,
          pendingVisits: 0,
          lostVisits: 0,
        });
      }
      
      const agentData = agentMap.get(agentId)!;
      agentData.totalVisits++;
      
      if (visit.status === 'COMPLETED') agentData.completedVisits++;
      else if (visit.status === 'PENDING') agentData.pendingVisits++;
      else if (visit.status === 'REJECTED') agentData.lostVisits++;
    });

    const byAgent = Array.from(agentMap.values());

    res.json({ summary, records, byAgent });
  } catch (error) {
    next(error);
  }
}

// Get single field visit by ID (Admin only)
export async function getVisitByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userRole = req.user?.role;
    
    if (userRole !== 'ADMIN' && userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Field visit ID is required' });
    }
    
    const fieldVisit = await FieldVisitsService.getFieldVisitById(id);
    
    if (!fieldVisit) {
      return res.status(404).json({ error: 'Field visit not found' });
    }
    
    res.json({ fieldVisit });
  } catch (error) {
    next(error);
  }
}

// Mount routes
router.get('/', getFieldVisitReportHandler);
router.get('/:id', getVisitByIdHandler);

export default router;

import { Router } from 'express';
import { requireAuth, requireWebAdmin } from '../../../middleware/jwtAuth.js';
import type { Request, Response, NextFunction } from 'express';
import { LeadsService } from '../leads.service.js';
import { CreateLeadSchema, sanitizeLeadInput } from '../dto/createLead.dto.js';
import { prisma } from '../../../shared/utils/prismaClient.js';
import { leadsPublicLimiter, staffUserLimiter } from '../../../middleware/rateLimit.js';
import { ENV } from '../../../config/env.js';
import {
  addToFollowUpHandler,
  markAsConvertedHandler,
  markAsLostHandler,
  reassignForFieldVisitHandler,
  reassignToSeniorHandler,
  reassignToSupervisorHandler,
  getUsersByLocationHandler,
  getWorkLocationsHandler,
} from '../mobile/leadActions.routes.js';

// Bulk upload schema
import { z } from 'zod';

const BulkUploadSchema = z.object({
  leads: z.array(CreateLeadSchema),
});

const BulkAssignSchema = z.object({
  leadIds: z.array(z.string()),
  userId: z.string(),
  assignmentType: z.enum(['telecaller', 'senior']).optional(),
});

// Web handlers for full independence
async function createLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Sanitize data before validation
    const sanitizedData = sanitizeLeadInput(req.body);
    const input = CreateLeadSchema.parse(sanitizedData);
    
    // Check for duplicate lead
    const { prisma } = await import('../../../shared/utils/prismaClient.js');
    const duplicateWhere: any = {
      firstName: input.firstName,
      phone: input.phone,
      isDeleted: false,
    };

    if (input.lastName) {
      duplicateWhere.lastName = input.lastName;
    }

    const duplicateCheck = await prisma.lead.findFirst({
      where: duplicateWhere,
    });

    if (duplicateCheck) {
      return res.status(409).json({ 
        error: 'Duplicate lead',
        message: 'A lead with the same first name, last name, and phone number already exists',
        existingLeadId: duplicateCheck.id 
      });
    }

    const lead = await LeadsService.createLead(input);
    res.status(201).json({ lead });
  } catch (error) {
    next(error);
  }
}


async function getLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { scoreMin, scoreMax, city, assigned, search, dateFrom, dateTo, status, page, limit } = req.query;

    const filters: any = {};
    if (scoreMin) filters.scoreMin = Number(scoreMin);
    if (scoreMax) filters.scoreMax = Number(scoreMax);
    if (city) filters.city = city as string;
    if (assigned !== undefined) filters.assigned = assigned === 'true';
    if (search) filters.search = search as string;
    if (dateFrom) filters.dateFrom = dateFrom as string;
    if (dateTo) filters.dateTo = dateTo as string;
    if (status) filters.status = status as string;

    const pagination: { page?: number; limit?: number } = {};
    if (page !== undefined) pagination.page = Number(page);
    if (limit !== undefined) pagination.limit = Number(limit);

    const leads = await LeadsService.getLeads(filters, pagination);
    res.json({ items: leads });
  } catch (error) {
    next(error);
  }
}

// Staff-specific: My Leads (web) using same shape as mobile /mobile/leads/my-leads
async function getMyLeadsForStaffHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const leads = await prisma.lead.findMany({
      where: {
        currentOwnerId: userId,
        isDeleted: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        secondaryPhone: true,
        address: true,
        city: true,
        state: true,
        pincode: true,
        sourceId: true,
        sourceName: true,
        sourceType: true,
        currentOwnerId: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        currentOwner: {
          select: {
            id: true,
            name: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
        events: {
          where: {
            newStatus: { not: null },
          },
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            eventType: true,
            note: true,
            scheduledAt: true,
            newStatus: true,
            createdAt: true,
          },
        },
        assignments: {
          orderBy: { assignedAt: 'desc' },
          take: 1,
          select: {
            assignedAt: true,
            assignedBy: {
              select: {
                name: true,
                role: { select: { name: true } },
                workLocation: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    const formattedLeads = leads.map((lead: any) => {
      const relevantEvent =
        lead.events.find((event: any) => event.newStatus === lead.status) ||
        lead.events[0];

      const lastAssignment = lead.assignments?.[0] ?? null;

      return {
        id: lead.id,
        firstName: lead.firstName || '',
        lastName: lead.lastName || '',
        email: lead.email,
        mobile: lead.phone || '',
        secondaryMobile: lead.secondaryPhone,
        address: lead.address || '',
        city: lead.city || '',
        state: lead.state || '',
        pincode: lead.pincode || '',
        sourceId: lead.sourceId || '',
        sourceName: lead.sourceName || '',
        sourceType: lead.sourceType || '',
        currentOwnerId: lead.currentOwnerId || '',
        currentOwnerName: lead.currentOwner?.name,
        currentOwnerRole: lead.currentOwner?.role?.name,
        isReassigned: lead.sourceId !== lead.currentOwnerId,
        reassignedTo: null,
        reassignedToName: null,
        reassignedToRole: null,
        reassignedAt: null,
        status: lead.status,
        createdAt: lead.createdAt,
        updatedAt: lead.updatedAt,
        followUpDate: relevantEvent?.scheduledAt || null,
        followUpNote: relevantEvent?.note || null,
        lastAssignedByName: lastAssignment?.assignedBy?.name ?? null,
        lastAssignedByRole: lastAssignment?.assignedBy?.role?.name ?? null,
        lastAssignedByWorkLocation: lastAssignment?.assignedBy?.workLocation?.name ?? null,
        lastAssignedAt: lastAssignment?.assignedAt ?? null,
      };
    });

    res.json({ leads: formattedLeads });
  } catch (error) {
    next(error);
  }
}

async function getLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const lead = await LeadsService.getLeadById(id);
    res.json({ lead });
  } catch (error) {
    next(error);
  }
}

async function updateLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const updates = req.body; // Partial validation handled in service
    const lead = await LeadsService.updateLead(id, updates);
    res.json({ lead });
  } catch (error) {
    next(error);
  }
}

async function deleteLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await LeadsService.deleteLead(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function hardDeleteLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (ENV.HARD_DELETE_LEADS !== 'true') {
      return res.status(403).json({ error: 'Hard delete is disabled' });
    }

    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });

    const clientLoginCount = await prisma.clientLogin.count({ where: { leadId: id } });
    if (clientLoginCount > 0) {
      return res.status(400).json({
        error: 'Cannot hard delete lead with client logins',
        message: 'Cannot hard delete this lead because a client login already exists for it.',
      });
    }

    await prisma.$transaction([
      prisma.leadEvent.deleteMany({ where: { leadId: id } }),
      prisma.leadNote.deleteMany({ where: { leadId: id } }),
      prisma.leadAssignment.deleteMany({ where: { leadId: id } }),
      prisma.lead.delete({ where: { id } }),
    ]);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function assignLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { userId, reason } = req.body;
    if (!id || !userId) return res.status(400).json({ error: 'ID and userId required' });
    const lead = await LeadsService.assignLead(id, userId, reason);
    res.json({ lead });
  } catch (error) {
    next(error);
  }
}

async function convertLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { plan, remarks } = req.body;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const lead = await LeadsService.convertLead(id, plan, remarks);
    res.json({ lead });
  } catch (error) {
    next(error);
  }
}

async function updateLeadStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    if (!id || !status) return res.status(400).json({ error: 'ID and status required' });
    const lead = await LeadsService.updateLeadStatus(id, status, reason);
    res.json({ lead });
  } catch (error) {
    next(error);
  }
}

async function addLeadNoteHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { note, type } = req.body;
    if (!id || !note) return res.status(400).json({ error: 'ID and note required' });
    const leadNote = await LeadsService.addLeadNote(id, note, type);
    res.json({ note: leadNote });
  } catch (error) {
    next(error);
  }
}

async function getLeadHistoryHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const history = await LeadsService.getLeadHistory(id);
    res.json({ history });
  } catch (error) {
    next(error);
  }
}

async function bulkUploadLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Sanitize each lead data before validation
    const sanitizedLeads = req.body.leads?.map((lead: any) => sanitizeLeadInput(lead)) || [];
    
    // TEMP LOG: what frontend sent vs sanitized (only small sample)
    const rawLeads = Array.isArray(req.body.leads) ? req.body.leads : [];
    const sampleRaw = rawLeads[0] || null;
    const sampleSanitized = sanitizedLeads[0] || null;
    const { logger } = await import('../../../shared/utils/logger.js');
    logger.info({
      totalRaw: rawLeads.length,
      totalSanitized: sanitizedLeads.length,
      sampleRaw,
      sampleSanitized,
    }, 'Bulk upload leads – incoming payload (raw vs sanitized)');

    // Validate sanitized data
    const input = BulkUploadSchema.parse({ leads: sanitizedLeads });
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const results = await LeadsService.bulkUploadLeads(input.leads, userId);
    logger.info({
      total: results.total,
      successful: results.successful,
      failed: results.failed,
      duplicates: results.duplicates,
      firstError: results.errors?.[0] || null,
    }, 'Bulk upload leads – service results');
    res.json(results);
  } catch (error) {
    next(error);
  }
}

async function bulkAssignLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = BulkAssignSchema.parse(req.body);
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const results = await LeadsService.bulkAssignLeads(input.leadIds, input.userId, input.assignmentType || 'telecaller');
    res.json(results);
  } catch (error) {
    next(error);
  }
}

async function bulkAssignPostponedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = BulkAssignSchema.parse(req.body);
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const results = await LeadsService.bulkAssignPostponedLeads(
      input.leadIds,
      input.userId,
      input.assignmentType || 'telecaller',
    );
    res.json(results);
  } catch (error) {
    next(error);
  }
}

async function getUnassignedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, city, scoreMin, scoreMax } = req.query;
    const leads = await LeadsService.getUnassignedLeads({
      search: search as string,
      city: city as string,
      scoreMin: scoreMin ? Number(scoreMin) : undefined,
      scoreMax: scoreMax ? Number(scoreMax) : undefined
    });
    res.json({ items: leads });
  } catch (error) {
    next(error);
  }
}

async function getAssignedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, city, scoreMin, scoreMax } = req.query;

    const filters: any = {
      assigned: true,
      status: { notIn: ['CONVERTED', 'POSTPONED'] },
      search: search as string,
      city: city as string,
      scoreMin: scoreMin ? Number(scoreMin) : undefined,
      scoreMax: scoreMax ? Number(scoreMax) : undefined,
    };

    const leads = await LeadsService.getLeads(filters);
    res.json({ items: leads });
  } catch (error) {
    next(error);
  }
}

async function getPostponedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, city, showOverdueOnly } = req.query;
    const leads = await LeadsService.getPostponedLeads({
      search: search as string,
      city: city as string,
      showOverdueOnly: showOverdueOnly === 'true'
    });
    res.json({ items: leads });
  } catch (error) {
    next(error);
  }
}


const router = Router();

// Public routes
router.post('/', leadsPublicLimiter, createLeadHandler);

// All other routes require auth
router.use(requireAuth);
router.use(staffUserLimiter);

// Staff self-service leads (Web, unencrypted, reusing mobile logic)
router.get('/staff/my-leads', getMyLeadsForStaffHandler);
router.get('/staff/work-locations', getWorkLocationsHandler);
router.get('/staff/users-by-location', getUsersByLocationHandler);
router.post('/staff/actions/add-to-followup', addToFollowUpHandler);
router.post('/staff/actions/mark-converted', markAsConvertedHandler);
router.post('/staff/actions/mark-lost', markAsLostHandler);
router.post('/staff/actions/reassign-field-visit', reassignForFieldVisitHandler);
router.post('/staff/actions/reassign-to-senior', reassignToSeniorHandler);
router.post('/staff/actions/reassign-to-supervisor', reassignToSupervisorHandler);

// Standard CRUD routes
router.get('/', getLeadsHandler);
router.get('/:id', getLeadHandler);
router.put('/:id', updateLeadHandler);
router.delete('/:id', deleteLeadHandler);
router.delete('/:id/hard', requireWebAdmin, hardDeleteLeadHandler);

// Lead-specific operations
router.post('/:id/assign', assignLeadHandler);
router.post('/:id/convert', convertLeadHandler);
router.patch('/:id/status', updateLeadStatusHandler);
router.post('/:id/notes', addLeadNoteHandler);
router.get('/:id/history', getLeadHistoryHandler);

// Bulk operations
router.post('/bulk-upload', bulkUploadLeadsHandler);
router.post('/bulk-assign', bulkAssignLeadsHandler);
router.post('/bulk-assign-postponed', bulkAssignPostponedLeadsHandler);

// Filtered views
router.get('/filtered/unassigned', getUnassignedLeadsHandler);
router.get('/filtered/assigned', getAssignedLeadsHandler);
router.get('/filtered/postponed', getPostponedLeadsHandler);

export default router;

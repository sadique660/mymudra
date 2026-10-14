import type { Request, Response, NextFunction } from 'express';
import { LeadsService } from '../leads.service.js';
import { CreateLeadSchema, sanitizeLeadInput } from '../dto/createLead.dto.js';
import { prisma } from '../../../shared/utils/prismaClient.js';
import { getISTDate } from '../../../shared/utils/timezone.js';
import type { Prisma } from '@prisma/client';
import {
  addToFollowUpHandler,
  markAsConvertedHandler,
  markAsLostHandler,
  reassignForFieldVisitHandler,
  reassignToSeniorHandler,
  reassignToSupervisorHandler,
  getUsersByLocationHandler,
  getWorkLocationsHandler,
} from './leadActions.routes.js';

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

export async function createLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Sanitize data before validation
    const sanitizedData = sanitizeLeadInput(req.body);
    const input = CreateLeadSchema.parse(sanitizedData);

    // Check for duplicate lead (match admin/web behavior)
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
      select: { id: true },
    });

    if (duplicateCheck) {
      return res.status(409).json({
        error: 'Duplicate lead',
        message: 'A lead with the same first name, last name, and phone number already exists',
        existingLeadId: duplicateCheck.id,
      });
    }

    // Always attribute the lead source to the authenticated creator.
    // Client-provided source fields must not override server truth.
    const resolvedSourceId = userId;
    const resolvedSourceName = (req.user as any)?.name || "";
    const resolvedSourceType = (req.user as any)?.role || "";

    // Use currentOwnerId from request if provided (supervisor assignment),
    // otherwise assign to creator (self-assignment).
    const leadData = {
      ...input,
      sourceId: resolvedSourceId,
      sourceName: resolvedSourceName,
      sourceType: resolvedSourceType,
      currentOwnerId: input.currentOwnerId || userId,
      createdById: userId,
    };

    const lead = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const createdLead = await tx.lead.create({
        data: {
          firstName: leadData.firstName,
          lastName: leadData.lastName ?? null,
          email: leadData.email || null,
          phone: leadData.phone,
          secondaryPhone: leadData.secondaryPhone || null,
          address: leadData.address,
          city: leadData.city,
          state: leadData.state ?? null,
          pincode: leadData.pincode ?? null,
          score: leadData.score ?? 0,
          sourceId: leadData.sourceId || null,
          sourceName: leadData.sourceName || null,
          sourceType: leadData.sourceType || null,
          currentOwnerId: leadData.currentOwnerId || null,
          createdById: leadData.createdById || null,
        },
      });

      // Create assignment history at creation time when owner is set.
      // This keeps parity with later reassignment routes and avoids cases
      // where the admin panel shows inconsistent assignment metadata.
      if (createdLead.currentOwnerId) {
        const owner = await tx.user.findUnique({
          where: { id: createdLead.currentOwnerId },
          select: { role: { select: { name: true } } },
        });

        await tx.leadAssignment.create({
          data: {
            leadId: createdLead.id,
            assignedToId: createdLead.currentOwnerId,
            assignedById: userId,
            toRole: (owner?.role?.name as any) || undefined,
            reason:
              createdLead.currentOwnerId === userId
                ? 'Assigned to self on creation'
                : 'Assigned on creation',
            mode: 'manual',
            active: true,
          },
        });
      }

      // If there's a note, create a lead note
      if (input.note && input.note.trim().length > 0) {
        await tx.leadNote.create({
          data: {
            leadId: createdLead.id,
            authorId: userId,
            type: 'INTERNAL',
            content: input.note,
          },
        });
      }

      return createdLead;
    });
    
    res.status(201).json({ lead });
  } catch (error) {
    next(error);
  }
}

export async function getLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { scoreMin, scoreMax, city, assigned, search, dateFrom, dateTo } = req.query;

    const filters: any = {};
    if (scoreMin) filters.scoreMin = Number(scoreMin);
    if (scoreMax) filters.scoreMax = Number(scoreMax);
    if (city) filters.city = city as string;
    if (assigned !== undefined) filters.assigned = assigned === 'true';
    if (search) filters.search = search as string;
    if (dateFrom) filters.dateFrom = dateFrom as string;
    if (dateTo) filters.dateTo = dateTo as string;

    const leads = await LeadsService.getLeads(filters);
    res.json({ items: leads });
  } catch (error) {
    next(error);
  }
}

export async function getLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const lead = await LeadsService.getLeadById(id);

    // Fetch last assignment info for this lead
    const lastAssignment = await prisma.leadAssignment.findFirst({
      where: { leadId: id },
      orderBy: { assignedAt: 'desc' },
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
    });

    const enrichedLead = {
      ...lead,
      lastAssignedByName: lastAssignment?.assignedBy?.name ?? null,
      lastAssignedByRole: lastAssignment?.assignedBy?.role?.name ?? null,
      lastAssignedByWorkLocation: lastAssignment?.assignedBy?.workLocation?.name ?? null,
      lastAssignedAt: lastAssignment?.assignedAt ?? null,
    };

    res.json({ lead: enrichedLead });
  } catch (error) {
    next(error);
  }
}

export async function updateLeadHandler(req: Request, res: Response, next: NextFunction) {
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

export async function deleteLeadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await LeadsService.deleteLead(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function assignLeadHandler(req: Request, res: Response, next: NextFunction) {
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

export async function convertLeadHandler(req: Request, res: Response, next: NextFunction) {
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

export async function updateLeadStatusHandler(req: Request, res: Response, next: NextFunction) {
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

export async function addLeadNoteHandler(req: Request, res: Response, next: NextFunction) {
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

export async function getLeadHistoryHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const history = await LeadsService.getLeadHistory(id);
    res.json({ history });
  } catch (error) {
    next(error);
  }
}

export async function bulkUploadLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    // Sanitize each lead data before validation
    const sanitizedLeads = req.body.leads?.map((lead: any) => sanitizeLeadInput(lead)) || [];
    
    // Validate sanitized data
    const input = BulkUploadSchema.parse({ leads: sanitizedLeads });
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const results = await LeadsService.bulkUploadLeads(input.leads, userId);
    res.json(results);
  } catch (error) {
    next(error);
  }
}

export async function bulkAssignLeadsHandler(req: Request, res: Response, next: NextFunction) {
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

export async function getUnassignedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, city, scoreMin, scoreMax } = req.query;

    const filters: any = {
      assigned: false,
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

export async function getAssignedLeadsHandler(req: Request, res: Response, next: NextFunction) {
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

// Mobile-specific: Get all leads assigned to the current user
export async function getMyLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Get all leads where user is the current owner (regardless of who created them)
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
        // Include the most recent assignment to get "assigned by" info
        assignments: {
          orderBy: {
            assignedAt: 'desc',
          },
          take: 1,
          select: {
            assignedAt: true,
            toRole: true,
            reason: true,
            mode: true,
            assignedBy: {
              select: {
                id: true,
                name: true,
                role: {
                  select: {
                    name: true,
                  },
                },
                workLocation: {
                  select: {
                    name: true,
                  },
                },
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
      },
    });

    // Transform to match mobile app model
    const formattedLeads = leads.map((lead: any) => {
      // Find the event that matches the current lead status
      const relevantEvent =
        lead.events.find((event: any) => event.newStatus === lead.status) ||
        lead.events[0];
      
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
        // Last assignment info (who assigned this lead to the current user)
        lastAssignedByName: lead.assignments?.[0]?.assignedBy?.name || null,
        lastAssignedByRole: lead.assignments?.[0]?.assignedBy?.role?.name || null,
        lastAssignedByWorkLocation: lead.assignments?.[0]?.assignedBy?.workLocation?.name || null,
        lastAssignedAt: lead.assignments?.[0]?.assignedAt || null,
        status: lead.status,
        createdAt: lead.createdAt,
        updatedAt: lead.updatedAt,
        // Followup information from event that matches current status
        followUpDate: relevantEvent?.scheduledAt || null,
        followUpNote: relevantEvent?.note || null,
      };
    });

    res.json({ leads: formattedLeads });
  } catch (error) {
    next(error);
  }
}

// Mobile-specific: Get lead statistics for user
export async function getMyLeadStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    // Get total leads created by user
    const totalLeads = await prisma.lead.count({
      where: {
        sourceId: userId,
        isDeleted: false,
      },
    });

    // Get current month's leads
    const now = getISTDate();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthLeads = await prisma.lead.count({
      where: {
        sourceId: userId,
        isDeleted: false,
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
    });

    res.json({
      totalLeads,
      monthLeads,
    });
  } catch (error) {
    next(error);
  }
}

// Mobile-specific: Get user conversion statistics
// Returns converted leads count and approved client logins count
export async function getMyConversionStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    const userName = req.user?.name;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const stats = await LeadsService.getUserConversionStats(userId);

    res.json({
      userId,
      userName,
      ...stats,
    });
  } catch (error) {
    next(error);
  }
}

// Get full assignment history for a lead (breadcrumb chain)
export async function getAssignmentHistoryHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id: leadId } = req.params;
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (!leadId) return res.status(400).json({ error: 'Lead ID is required' });

    const assignments = await prisma.leadAssignment.findMany({
      where: { leadId },
      orderBy: { assignedAt: 'asc' },
      select: {
        id: true,
        assignedAt: true,
        toRole: true,
        fromRole: true,
        reason: true,
        mode: true,
        active: true,
        assignedTo: {
          select: {
            id: true,
            name: true,
            role: {
              select: { name: true },
            },
            workLocation: {
              select: { name: true },
            },
          },
        },
        assignedBy: {
          select: {
            id: true,
            name: true,
            role: {
              select: { name: true },
            },
            workLocation: {
              select: { name: true },
            },
          },
        },
      },
    });

    const formatted = assignments.map((a: any) => ({
      id: a.id,
      assignedToName: a.assignedTo?.name || 'Unknown',
      assignedToRole: a.assignedTo?.role?.name || '',
      assignedToWorkLocation: a.assignedTo?.workLocation?.name || '',
      assignedByName: a.assignedBy?.name || 'System',
      assignedByRole: a.assignedBy?.role?.name || '',
      assignedByWorkLocation: a.assignedBy?.workLocation?.name || '',
      toRole: a.toRole,
      fromRole: a.fromRole,
      reason: a.reason,
      mode: a.mode,
      assignedAt: a.assignedAt,
      active: a.active,
    }));

    res.json({ assignments: formatted });
  } catch (error) {
    next(error);
  }
}

import { Router } from 'express';
import { requireAuth } from '../../../middleware/jwtAuth.js';

const router = Router();

// All routes require auth
router.use(requireAuth);

// Mobile-specific routes (MUST be before :id routes)
router.get('/my-leads', getMyLeadsHandler);
router.get('/my-stats', getMyLeadStatsHandler);
router.get('/my-conversion-stats', getMyConversionStatsHandler);

// Filtered views (MUST be before :id routes)
router.get('/filtered/unassigned', getUnassignedLeadsHandler);
router.get('/filtered/assigned', getAssignedLeadsHandler);

// Helper routes for action modals (MUST be before :id routes)
router.get('/work-locations', getWorkLocationsHandler);
router.get('/users-by-location', getUsersByLocationHandler);

// Bulk operations
router.post('/bulk-upload', bulkUploadLeadsHandler);
router.post('/bulk-assign', bulkAssignLeadsHandler);

// Standard CRUD routes
router.post('/', createLeadHandler);
router.get('/', getLeadsHandler);
router.get('/:id', getLeadHandler);
router.put('/:id', updateLeadHandler);
router.delete('/:id', deleteLeadHandler);

// Lead-specific operations
router.post('/:id/assign', assignLeadHandler);
router.post('/:id/convert', convertLeadHandler);
router.patch('/:id/status', updateLeadStatusHandler);
router.post('/:id/notes', addLeadNoteHandler);
router.get('/:id/history', getLeadHistoryHandler);
router.get('/:id/assignment-history', getAssignmentHistoryHandler);

// Lead action routes
router.post('/actions/add-to-followup', addToFollowUpHandler);
router.post('/actions/mark-converted', markAsConvertedHandler);
router.post('/actions/mark-lost', markAsLostHandler);
router.post('/actions/reassign-field-visit', reassignForFieldVisitHandler);
router.post('/actions/reassign-to-senior', reassignToSeniorHandler);
router.post('/actions/reassign-to-supervisor', reassignToSupervisorHandler);

export default router;

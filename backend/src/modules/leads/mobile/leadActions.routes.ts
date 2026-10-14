import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../../../shared/utils/prismaClient.js';
import {
  AddToFollowUpSchema,
  MarkAsConvertedSchema,
  MarkAsLostSchema,
  ReassignForFieldVisitSchema,
  ReassignToSeniorSchema,
  ReassignToSupervisorSchema,
} from '../dto/leadActions.dto.js';

// Add to Follow-up
export async function addToFollowUpHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = AddToFollowUpSchema.parse(req.body);

    // Update lead status
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'FOLLOW_UP',
        statusUpdatedAt: new Date(),
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'FOLLOW_UP_SCHEDULED',
        oldStatus: lead.status,
        newStatus: 'FOLLOW_UP',
        note: input.reason,
        scheduledAt: new Date(input.followUpDate),
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Mark as Converted
export async function markAsConvertedHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = MarkAsConvertedSchema.parse(req.body);

    const existingLead = await prisma.lead.findUnique({
      where: { id: input.leadId },
      select: { status: true },
    });

    if (!existingLead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Prepare metadata with loan type info
    const metadata: any = {
      conversionRemark: input.remark,
      convertedBy: userId,
      convertedAt: new Date().toISOString(),
    };
    
    if (input.loanTypeId) {
      metadata.loanTypeId = input.loanTypeId;
    }

    // Update lead status
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'CONVERTED',
        statusUpdatedAt: new Date(),
        convertedById: userId,
        convertedAt: new Date(),
        metadata,
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'CONVERTED',
        oldStatus: existingLead.status,
        newStatus: 'CONVERTED',
        note: input.remark,
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Mark as Lost (Postponed)
export async function markAsLostHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = MarkAsLostSchema.parse(req.body);

    // Update lead status to POSTPONED and store available date in metadata
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'POSTPONED',
        statusUpdatedAt: new Date(),
        metadata: {
          postponedReason: input.reason,
          availableDate: input.availableDate,
          postponedBy: userId,
          postponedAt: new Date().toISOString(),
        },
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'POSTPONED',
        oldStatus: lead.status,
        newStatus: 'POSTPONED',
        note: input.reason,
        scheduledAt: new Date(input.availableDate),
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Reassign for Field Visit
export async function reassignForFieldVisitHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = ReassignForFieldVisitSchema.parse(req.body);

    // Get assigned user details
    const assignedUser = await prisma.user.findUnique({
      where: { id: input.assignedToId },
      include: { role: true },
    });

    if (!assignedUser) {
      return res.status(404).json({ error: 'Assigned user not found' });
    }

    // Update lead status and owner
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'ASSIGNED_TO_FIELD',
        statusUpdatedAt: new Date(),
        currentOwnerId: input.assignedToId,
      },
    });

    // NOTE: FieldVisit is now independent and not created here
    // Field agents will create their own field visit records with proof

    // Create assignment record
    await prisma.leadAssignment.create({
      data: {
        leadId: input.leadId,
        assignedToId: input.assignedToId,
        assignedById: userId,
        toRole: assignedUser.role.name as any,
        reason: input.reason,
        mode: 'manual',
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'REASSIGNED_FIELD_VISIT',
        oldStatus: lead.status,
        newStatus: 'ASSIGNED_TO_FIELD',
        note: input.reason,
        scheduledAt: new Date(input.visitDate),
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Reassign to Senior
export async function reassignToSeniorHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = ReassignToSeniorSchema.parse(req.body);

    // Update lead status and owner
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'ASSIGNED_TO_SENIOR',
        statusUpdatedAt: new Date(),
        currentOwnerId: input.seniorId,
      },
    });

    // Create assignment record
    await prisma.leadAssignment.create({
      data: {
        leadId: input.leadId,
        assignedToId: input.seniorId,
        assignedById: userId,
        toRole: 'SENIOR',
        reason: input.reason,
        mode: 'manual',
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'REASSIGNED_TO_SENIOR',
        oldStatus: lead.status,
        newStatus: 'ASSIGNED_TO_SENIOR',
        note: input.reason,
        scheduledAt: new Date(input.assignmentDate),
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Reassign to Supervisor
export async function reassignToSupervisorHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const input = ReassignToSupervisorSchema.parse(req.body);

    // Update lead status and owner
    const lead = await prisma.lead.update({
      where: { id: input.leadId },
      data: {
        status: 'ASSIGNED_TO_SUPERVISOR',
        statusUpdatedAt: new Date(),
        currentOwnerId: input.supervisorId,
      },
    });

    // Create assignment record
    await prisma.leadAssignment.create({
      data: {
        leadId: input.leadId,
        assignedToId: input.supervisorId,
        assignedById: userId,
        toRole: 'SUPERVISOR',
        reason: input.reason,
        mode: 'manual',
      },
    });

    // Create lead event
    await prisma.leadEvent.create({
      data: {
        leadId: input.leadId,
        eventType: 'REASSIGNED_TO_SUPERVISOR',
        oldStatus: lead.status,
        newStatus: 'ASSIGNED_TO_SUPERVISOR',
        note: input.reason,
        scheduledAt: new Date(input.assignmentDate),
        createdById: userId,
      },
    });

    res.json({ success: true, lead });
  } catch (error) {
    next(error);
  }
}

// Get users by work location and role (helper endpoint)
export async function getUsersByLocationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { workLocationId, role, roles } = req.query;

    if (!workLocationId) {
      return res.status(400).json({ error: 'workLocationId is required' });
    }

    const where: any = {
      workLocationId: workLocationId as string,
      isActive: true,
    };

    // Support both single role and multiple roles
    if (roles) {
      // Multiple roles (comma-separated for field visit)
      const roleArray = (roles as string).split(',');
      where.role = { name: { in: roleArray } };
    } else if (role) {
      // Single role
      where.role = { name: role as string };
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        role: {
          select: {
            name: true,
          },
        },
      },
      orderBy: [
        { role: { name: 'asc' } }, // Group by role
        { name: 'asc' },           // Then by name
      ],
    });

    const formattedUsers = users.map((user: any) => ({
      id: user.id,
      name: user.name,
      role: user.role.name,
    }));

    console.log(`Found ${formattedUsers.length} users for location ${workLocationId}`);
    res.json({ users: formattedUsers });
  } catch (error) {
    console.error('Error fetching users:', error);
    next(error);
  }
}

// Get all work locations (helper endpoint)
export async function getWorkLocationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const locations = await prisma.location.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
        address: true,
        city: true,
        state: true,
      },
    });

    console.log(`Found ${locations.length} active locations`);
    res.json({ locations });
  } catch (error) {
    console.error('Error fetching locations:', error);
    next(error);
  }
}

// src/modules/leads/leads.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import type { CreateLeadInput } from "./dto/createLead.dto.js";

export const LeadsRepo = {
  async create(input: CreateLeadInput & { score: number, currentOwnerId?: string, createdById?: string, sourceId?: string, sourceType?: string, sourceName?: string, note?: string }) {
    return prisma.lead.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName ?? null,
        email: input.email || null,
        phone: input.phone,
        secondaryPhone: input.secondaryPhone || null,
        address: input.address,
        city: input.city,
        state: input.state ?? null,
        pincode: input.pincode ?? null,
        score: input.score,
        // Source tracking fields
        sourceId: input.sourceId || null,
        sourceName: input.sourceName || null,
        sourceType: input.sourceType || null,
        // Owner tracking - use provided currentOwnerId (e.g., selected supervisor)
        currentOwnerId: input.currentOwnerId || null,
        createdById: input.createdById || null,
      },
    });
  },

  async findAll(filters?: {
    scoreMin?: number;
    scoreMax?: number;
    city?: string;
    assigned?: boolean;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    sourceType?: string;
    events?: {
      some: {
        eventType: string;
        scheduledAt?: { lte?: Date };
      }
    }
  }, pagination?: { skip?: number; take?: number }) {
    const where: any = { isDeleted: false };

    // Status filtering
    if (filters?.status) where.status = filters.status;

    // Source type filtering
    if (filters?.sourceType) where.sourceType = filters.sourceType;

    // Score filtering
    if (filters?.scoreMin !== undefined || filters?.scoreMax !== undefined) {
      where.score = {};
      if (filters?.scoreMin !== undefined) where.score.gte = filters.scoreMin;
      if (filters?.scoreMax !== undefined) where.score.lte = filters.scoreMax;
    }

    // City filtering
    if (filters?.city) where.city = filters.city;

    // Assigned/Unassigned filtering
    if (filters?.assigned !== undefined) {
      if (filters.assigned) {
        // Assigned leads: have currentOwnerId
        where.currentOwnerId = { not: null };
      } else {
        // Unassigned leads: no currentOwnerId
        where.currentOwnerId = null;
      }
    }

    // Date range filtering
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters?.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters?.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    // Search filtering (search in name, email, phone)
    if (filters?.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { phone: { contains: filters.search, mode: 'insensitive' } },
        { secondaryPhone: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Events filtering
    if (filters?.events) {
      where.events = filters.events;
    }

    const leads = await prisma.lead.findMany({
      where,
      include: {
        currentOwner: {
          select: { id: true, name: true, email: true, role: { select: { name: true } } }
        },
        events: {
          where: { newStatus: 'POSTPONED' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { scheduledAt: true, note: true, createdAt: true }
        },
        _count: {
          select: { notes: true, events: true, assignments: true }
        }
      },
      orderBy: { createdAt: "desc" },
      ...(pagination?.skip !== undefined ? { skip: pagination.skip } : {}),
      ...(pagination?.take !== undefined ? { take: pagination.take } : {}),
    });

    // Map leads to include scheduleAt from latest postponed event
    return leads.map((lead: any) => ({
      ...lead,
      scheduleAt: lead.events[0]?.scheduledAt || null,
      events: undefined // Remove events array from response
    }));
  },

  async findById(id: string) {
    return prisma.lead.findUnique({
      where: { id },
    });
  },

  async update(id: string, updates: Partial<CreateLeadInput>) {
    const data: any = {};
    if (updates.firstName !== undefined) data.firstName = updates.firstName;
    if (updates.lastName !== undefined) data.lastName = updates.lastName;
    if (updates.email !== undefined) data.email = updates.email;
    if (updates.phone !== undefined) data.phone = updates.phone;
    if (updates.secondaryPhone !== undefined) data.secondaryPhone = updates.secondaryPhone;
    if (updates.address !== undefined) data.address = updates.address;
    if (updates.city !== undefined) data.city = updates.city;
    if (updates.state !== undefined) data.state = updates.state;
    if (updates.pincode !== undefined) data.pincode = updates.pincode;
    if (updates.score !== undefined) data.score = updates.score;

    return prisma.lead.update({
      where: { id },
      data,
    });
  },

  async delete(id: string) {
    return prisma.lead.update({
      where: { id },
      data: { isDeleted: true },
    });
  },
};

// src/modules/field-visits/fieldVisits.repo.ts
import { prisma } from "../../shared/utils/prismaClient.js";

export const FieldVisitsRepo = {
  async create(input: {
    agentId: string;
    clientFirstName: string;
    clientLastName: string;
    clientLocation: string;
    latitude?: number;
    longitude?: number;
    locationString?: string;
    loanTypeId?: string;
    status?: string;
    imagePath?: string;
  }) {
    return prisma.fieldVisit.create({
      data: {
        agentId: input.agentId,
        clientFirstName: input.clientFirstName,
        clientLastName: input.clientLastName,
        clientLocation: input.clientLocation,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        locationString: input.locationString ?? null,
        loanTypeId: input.loanTypeId ?? null,
        status: input.status ?? "PENDING",
        imagePath: input.imagePath ?? null,
      },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: { select: { name: true } },
          },
        },
        loanType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  async findByAgentId(agentId: string) {
    return prisma.fieldVisit.findMany({
      where: { agentId },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            role: { select: { name: true } },
          },
        },
        loanType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: string) {
    return prisma.fieldVisit.findUnique({
      where: { id },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: { select: { name: true } },
          },
        },
        loanType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  async update(id: string, updates: Partial<{
    clientFirstName?: string;
    clientLastName?: string;
    clientLocation?: string;
    status?: string;
    loanTypeId?: string;
    latitude?: number;
    longitude?: number;
    locationString?: string;
  }>) {
    return prisma.fieldVisit.update({
      where: { id },
      data: updates,
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            role: { select: { name: true } },
          },
        },
        loanType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  // For admin panel - view all field visits with filters
  async findAll(filters?: {
    agentId?: string;
    status?: string;
    loanTypeId?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }) {
    const where: any = {};
    
    if (filters?.agentId) where.agentId = filters.agentId;
    if (filters?.status) where.status = filters.status;
    if (filters?.loanTypeId) where.loanTypeId = filters.loanTypeId;
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) where.createdAt.lte = filters.dateTo;
    }

    return prisma.fieldVisit.findMany({
      where,
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            role: { select: { name: true } },
          },
        },
        loanType: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },
};
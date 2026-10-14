import { prisma } from '../../shared/utils/prismaClient.js';
import type { CreateInterestedClientInput } from './dto/create-interested-client.dto.js';

export const InterestedClientsRepo = {
  async create(input: CreateInterestedClientInput) {
    return prisma.lead.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        email: input.email || null,
        address: input.address,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        status: input.status,
        sourceType: input.sourceType,
        sourceName: 'Contact Form'
      }
    });
  },

  async findAll() {
    return prisma.lead.findMany({
      where: {
        status: 'INTERESTED_CLIENT',
        sourceType: 'WEBSITE'
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findAllAssigned() {
    return prisma.lead.findMany({
      where: {
        status: 'INTERESTED_CLIENT',
        sourceType: 'WEBSITE',
        currentOwnerId: { not: null }
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async assign(id: string, userId: string, reason: string) {
    return prisma.$transaction([
      prisma.lead.update({
        where: { id },
        data: { 
          currentOwnerId: userId,
          status: 'ASSIGNED_TO_FIELD'
        },
      }),
      prisma.leadAssignment.create({
        data: {
          leadId: id,
          assignedToId: userId,
          reason,
          active: true
        }
      })
    ]);
  },
};

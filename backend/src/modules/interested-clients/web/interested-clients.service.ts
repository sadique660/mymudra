import { InterestedClientsRepo } from '../interested-clients.repo.js';
import type { CreateInterestedClientInput } from '../dto/create-interested-client.dto.js';
import { prisma } from '../../../shared/utils/prismaClient.js';

export const InterestedClientsService = {
  create: async (input: CreateInterestedClientInput) => {
    return InterestedClientsRepo.create(input);
  },

  getAll: async () => {
    return prisma.lead.findMany({
      where: {
        status: 'INTERESTED_CLIENT',
        sourceType: 'WEBSITE'
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  getAssigned: async () => {
    return prisma.lead.findMany({
      where: {
        status: 'INTERESTED_CLIENT',
        sourceType: 'WEBSITE',
        currentOwnerId: { not: null }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  assign: async (id: string, userId: string, reason: string) => {
    return InterestedClientsRepo.assign(id, userId, reason);
  },
};

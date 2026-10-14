import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const ConversionReportsService = {
  async getConversionStats(timePeriods: string[], userId?: string) {
    // Implementation would mirror controller logic but return raw data
    // Can be used for other reporting needs
    throw new Error('Not implemented - use controller directly');
  }
};

// Ensure Prisma connection is closed on process exit
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

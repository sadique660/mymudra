// src/modules/logs/logs.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";

export const LogsService = {
  async getLogs(filters?: { level?: string; userId?: string; message?: string; dateFrom?: string; dateTo?: string; skip?: number; take?: number }) {
    logger.info({ filters }, "Fetching logs");

    const where: any = {};
    if (filters?.level) where.level = filters.level;
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.message) where.message = { contains: filters.message };
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    const [logs, total] = await Promise.all([
      prisma.log.findMany({
        where,
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        skip: filters?.skip ?? 0,
        take: filters?.take ?? 50,
      }),
      prisma.log.count({ where }),
    ]);

    return { logs, total };
  },

  async getLogById(id: string) {
    const log = await prisma.log.findUnique({
      where: { id },
      include: { user: { select: { name: true } } },
    });
    if (!log) throw new Error("Log not found");
    return log;
  },

  async createLog(level: string, message: string, meta: any, userId?: string) {
    return prisma.log.create({
      data: {
        level,
        message,
        ...(meta && { meta: JSON.parse(JSON.stringify(meta)) }),
        ...(userId && { userId }),
      },
    });
  },
};

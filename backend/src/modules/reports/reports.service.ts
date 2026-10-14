// src/modules/reports/reports.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";

export const ReportsService = {
  async getLeadsReport(filters?: { city?: string; scoreMin?: number; scoreMax?: number; dateFrom?: string; dateTo?: string }) {
    logger.info({ filters }, "Generating leads report");

    const where: any = {};
    if (filters?.city) where.city = filters.city;
    if (filters?.scoreMin !== undefined) where.score = { gte: filters.scoreMin };
    if (filters?.scoreMax !== undefined) where.score = { ...where.score, lte: filters.scoreMax };
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    const leads = await prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const summary = {
      total: leads.length,
      averageScore: leads.length > 0 ? leads.reduce((sum: number, l: any) => sum + l.score, 0) / leads.length : 0,
    };

    return { leads, summary };
  },

  async getAttendanceReport(filters?: { userId?: string; dateFrom?: string; dateTo?: string }) {
    logger.info({ filters }, "Generating attendance report");

    const where: any = {};
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    const attendance = await prisma.attendance.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });

    const summary = {
      total: attendance.length,
      byType: {
        CLOCK_IN: attendance.filter((a: any) => a.type === 'CLOCK_IN').length,
        CLOCK_OUT: attendance.filter((a: any) => a.type === 'CLOCK_OUT').length,
      },
    };

    return { attendance, summary };
  },

  async getUsersReport() {
    logger.info("Generating users report");

    const users = await prisma.user.findMany({
      include: { role: true },
    });

    const summary = {
      total: users.length,
      byRole: users.reduce((acc: Record<string, number>, u: any) => {
        if (u.role?.name) {
          acc[u.role.name] = (acc[u.role.name] || 0) + 1;
        }
        return acc;
      }, {}),
    };

    return { users, summary };
  },
};

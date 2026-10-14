// src/modules/admin/admin.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";

export const AdminService = {
  async getStats() {
    logger.info("Fetching admin stats");

    const [userCount, leadCount, attendanceCount, locationCount, clientCount] = await Promise.all([
      prisma.user.count(),
      prisma.lead.count(),
      prisma.attendance.count(),
      prisma.location.count(),
      prisma.clientLogin.count(),
    ]);

    const recentLeads = await prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, firstName: true, lastName: true, email: true, phone: true, createdAt: true },
    });

    const recentAttendance = await prisma.attendance.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } },
    });

    return {
      counts: {
        users: userCount,
        leads: leadCount,
        attendance: attendanceCount,
        locations: locationCount,
        clients: clientCount,
      },
      recent: {
        leads: recentLeads,
        attendance: recentAttendance,
      },
    };
  },

  async getDashboardData() {
    logger.info("Fetching dashboard data");

    // Similar to stats, but perhaps more detailed
    return this.getStats();
  },
};

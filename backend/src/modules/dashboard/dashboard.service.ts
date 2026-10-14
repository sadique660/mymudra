// src/modules/dashboard/dashboard.service.ts
import { prisma } from "../../shared/utils/prismaClient.js";
import { logger } from "../../shared/utils/logger.js";
import { getISTStartOfDay, getISTEndOfDay } from "../../shared/utils/timezone.js";

export const DashboardService = {
  async getUserDashboard(userId: string) {
    logger.info({ userId }, "Fetching user dashboard");

    // Fetch user's leads, attendance, etc.
    const [leadCount, attendanceToday, recentLeads, recentAttendance] = await Promise.all([
      prisma.lead.count({ where: { currentOwnerId: userId } }),
      prisma.attendance.count({
        where: {
          userId,
          createdAt: {
            gte: getISTStartOfDay(),
            lte: getISTEndOfDay(),
          },
        },
      }),
      prisma.lead.findMany({
        where: { currentOwnerId: userId },
        take: 5,
        orderBy: { updatedAt: 'desc' },
        select: { id: true, firstName: true, lastName: true, email: true, phone: true, score: true },
      }),
      prisma.attendance.findMany({
        where: { userId },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      summary: {
        totalLeads: leadCount,
        attendanceToday,
      },
      recent: {
        leads: recentLeads,
        attendance: recentAttendance,
      },
    };
  },

  async getManagerDashboard(managerId: string) {
    logger.info({ managerId }, "Fetching manager dashboard");

    // For managers, show all team stats (simplified)
    const teamUsers = await prisma.user.findMany({
      where: { isDeleted: false, isActive: true },
      select: { id: true, name: true },
      take: 20, // Limit to prevent large queries
    });

    const teamIds = teamUsers.map((u: any) => u.id);

    const [totalLeads, totalAttendance, recentActivities] = await Promise.all([
      prisma.lead.count({ where: { currentOwnerId: { in: teamIds } } }),
      prisma.attendance.count({ where: { userId: { in: teamIds } } }),
      // Recent activities: mix of leads and attendance
      Promise.all([
        prisma.lead.findMany({
          where: { currentOwnerId: { in: teamIds } },
          take: 3,
          orderBy: { updatedAt: 'desc' },
          select: { id: true, firstName: true, lastName: true, updatedAt: true, currentOwner: { select: { name: true } } },
        }),
        prisma.attendance.findMany({
          where: { userId: { in: teamIds } },
          take: 3,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { name: true } } },
        }),
      ]),
    ]);

    return {
      team: teamUsers,
      summary: {
        totalLeads,
        totalAttendance,
      },
      recentActivities: {
        leads: recentActivities[0],
        attendance: recentActivities[1],
      },
    };
  },

  async getStats() {
    const [totalLeads, totalUsers, convertedLeads] = await Promise.all([
      prisma.lead.count({ where: { isDeleted: false } }),
      prisma.user.count({ where: { isDeleted: false, isActive: true } }),
      prisma.lead.count({ where: { status: 'CONVERTED', isDeleted: false } }),
    ]);

    const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(2) + '%' : '0%';

    return {
      totalLeads,
      totalUsers,
      totalReports: 0, // Placeholder - reports table doesn't exist yet
      conversionRate,
      trends: {
        leads: '+0%', // Placeholder
        users: '+0%',
        reports: '+0%',
        conversion: '+0%',
      },
    };
  },

  async getActivity(limit: number = 10) {
    const recentLeads = await prisma.lead.findMany({
      where: { isDeleted: false },
      take: limit,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        updatedAt: true,
        status: true,
      },
    });

    return recentLeads.map((lead: any) => ({
      id: lead.id,
      type: 'lead',
      message: `Lead ${lead.firstName} ${lead.lastName} - Status: ${lead.status}`,
      timestamp: lead.updatedAt.toISOString(),
      link: `/leads/${lead.id}`,
      count: 1,
    }));
  },

  async getLeadStatusDistribution() {
    const statusCounts = await prisma.lead.groupBy({
      by: ['status'],
      where: { isDeleted: false },
      _count: { status: true },
    });

    const statusLabels: Record<string, string> = {
      NEW: 'New',
      CONTACTED: 'Contacted',
      FOLLOW_UP: 'Follow Up',
      POSTPONED: 'Postponed',
      ASSIGNED_TO_SENIOR: 'Assigned to Senior',
      ASSIGNED_TO_FIELD: 'Assigned to Field',
      VISIT_SCHEDULED: 'Visit Scheduled',
      VISITED: 'Visited',
      CONVERTED: 'Converted',
      LOST: 'Lost',
      INVALID: 'Invalid',
      ARCHIVED: 'Archived',
    };

    return statusCounts.map((item: any) => ({
      status: item.status,
      count: item._count.status,
      label: statusLabels[item.status] || item.status,
    }));
  },

  async getLeadSources() {
    const sources = await prisma.lead.groupBy({
      by: ['sourceType'],
      where: { isDeleted: false, sourceType: { not: null } },
      _count: { sourceType: true },
      orderBy: { _count: { sourceType: 'desc' } },
      take: 5,
    });

    return sources.map((item: any) => ({
      sourceType: item.sourceType || 'Unknown',
      count: item._count.sourceType,
    }));
  },

  async getTopPerformers(limit: number = 5) {
    const performers = await prisma.user.findMany({
      where: { isDeleted: false, isActive: true },
      select: {
        id: true,
        name: true,
        role: { select: { name: true } },
        _count: {
          select: {
            convertedLeads: true,
          },
        },
      },
      orderBy: {
        convertedLeads: { _count: 'desc' },
      },
      take: limit,
    });

    return performers.map((user: any) => ({
      id: user.id,
      name: user.name || 'Unknown',
      role: user.role.name,
      conversions: user._count.convertedLeads,
    }));
  },

  async getUpcomingFollowups(limit: number = 5) {
    // Placeholder: assuming followups are leads with FOLLOW_UP status
    const followups = await prisma.lead.findMany({
      where: {
        status: 'FOLLOW_UP',
        isDeleted: false,
      },
      take: limit,
      orderBy: { updatedAt: 'asc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        phone: true,
        updatedAt: true,
        currentOwner: { select: { name: true } },
      },
    });

    return followups.map((lead: any) => ({
      id: lead.id,
      scheduledAt: lead.updatedAt.toISOString(),
      leadName: `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Unknown',
      leadPhone: lead.phone,
      note: null,
      assignedTo: lead.currentOwner?.name || null,
    }));
  },

  async getRecentVisits(limit: number = 5) {
    const visits = await prisma.fieldVisit.findMany({
      where: { status: 'COMPLETED' },
      take: limit,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        clientFirstName: true,
        clientLastName: true,
        clientLocation: true,
        locationString: true,
        status: true,
        agent: { select: { name: true } },
      },
    });

    return visits.map((visit: any) => ({
      id: visit.id,
      visitedAt: visit.updatedAt.toISOString(),
      leadName: `${visit.clientFirstName || ''} ${visit.clientLastName || ''}`.trim() || 'Unknown',
      location: visit.locationString || visit.clientLocation || 'Unknown',
      agentName: visit.agent?.name || 'Unknown',
      remarks: null, // Field doesn't exist in new schema
    }));
  },
};

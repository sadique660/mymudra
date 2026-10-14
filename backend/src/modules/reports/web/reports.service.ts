// src/modules/reports/web/reports.service.ts
import { prisma } from "../../../shared/utils/prismaClient.js";
import { logger } from "../../../shared/utils/logger.js";

/**
 * IST offset in milliseconds (UTC+5:30)
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export interface DateFilter {
  dateFrom?: string;
  dateTo?: string;
  period?: 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';
  // Optional partner bank filter (used by disbursal report)
  partnerBankId?: string;
}

export interface ConversionRateReport {
  summary: {
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    assignedLeads: number;
    unassignedLeads: number;
  };
  byAssignee: Array<{
    userId: string;
    userName: string;
    totalAssigned: number;
    converted: number;
    conversionRate: number;
  }>;
  bySource: Array<{
    sourceType: string;
    sourceName: string;
    totalLeads: number;
    converted: number;
    conversionRate: number;
  }>;
  byStatus: Array<{
    status: string;
    count: number;
  }>;
  timeline: Array<{
    date: string;
    total: number;
    converted: number;
  }>;
}

export interface TelecallerActivityRow {
  userId: string;
  userName: string;
  role: string;
  totalEvents: number;
  converted: number;
  postponed: number;
  reassignedFieldVisit: number;
  reassignedSenior: number;
  reassignedSupervisor: number;
  other: number;
}

export interface TelecallerActivityReport {
  summary: {
    totalEvents: number;
    uniqueTelecallers: number;
  };
  byTelecaller: TelecallerActivityRow[];
}

export interface LeadsBySourceReport {
  summary: {
    total: number;
    bySourceType: Record<string, number>;
  };
  details: Array<{
    sourceType: string;
    sourceName: string;
    sourceId: string | null;
    count: number;
    converted: number;
    conversionRate: number;
  }>;
  byCreator: Array<{
    userId: string;
    userName: string;
    role: string;
    leadsCreated: number;
    converted: number;
  }>;
}

export interface LeadStatusReport {
  summary: {
    total: number;
    byStatus: Record<string, number>;
  };
  statusDistribution: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

export interface LeadAssignmentReport {
  summary: {
    totalAssignments: number;
    uniqueAgents: number;
    averageLeadsPerAgent: number;
  };
  byAgent: Array<{
    userId: string;
    userName: string;
    role: string;
    totalAssigned: number;
    activeLeads: number;
    convertedLeads: number;
    lostLeads: number;
    conversionRate: number;
  }>;
}

export interface ConvertedLeadsReportRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  sourceName: string | null;
  sourceType: string | null;
  status: string;
  createdAt: string;
  convertedAt: string | null;
  convertedById: string | null;
  convertedByName: string | null;
}

export interface ConvertedLeadsReport {
  summary: {
    totalConvertedLeads: number;
  };
  items: ConvertedLeadsReportRow[];
}

export interface DisbursalReportRow {
  id: string;
  clientName: string;
  partnerBankName: string | null;
  loanTypeName: string | null;
  loseNo: string | null;
  loginAmount: number | null;
  disbAmount: number | null;
  status: string;
  loginDate: string | null;
  disbursedDate: string | null;
}

export interface DisbursalReport {
  summary: {
    totalApprovedLogins: number;
    totalDisbursedAmount: number;
    totalLoginAmount: number;
    rejectedLogins: number;
  };
  items: DisbursalReportRow[];
}

export interface PostponedLeadsReportRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  sourceName: string | null;
  sourceType: string | null;
  statusUpdatedAt: string | null;
}

export interface PostponedLeadsReport {
  summary: {
    totalPostponedLeads: number;
  };
  items: PostponedLeadsReportRow[];
}

/**
 * Parse a YYYY-MM-DD string as the start of that day in IST (00:00:00 IST),
 * returning the corresponding UTC Date for database queries.
 * Example: '2026-04-01' → 2026-03-31T18:30:00.000Z (00:00 IST = 18:30 previous day UTC)
 */
function parseISTDateOnlyStart(value: string): Date {
  return new Date(`${value}T00:00:00+05:30`);
}

/**
 * Parse a YYYY-MM-DD string as the end of that day in IST (23:59:59.999 IST),
 * returning the corresponding UTC Date for database queries.
 * Example: '2026-04-22' → 2026-04-22T18:29:59.999Z (23:59:59.999 IST)
 */
function parseISTDateOnlyEnd(value: string): Date {
  return new Date(`${value}T23:59:59.999+05:30`);
}

/**
 * Get the start of today in IST as a UTC Date.
 * Uses manual IST offset to be server-timezone independent.
 */
function getISTNowStartOfDay(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  const d = nowIST.getUTCDate();
  // 00:00:00 IST in UTC = subtract IST offset
  return new Date(Date.UTC(y, m, d, 0, 0, 0, 0) - IST_OFFSET_MS);
}

/**
 * Get the end of today in IST as a UTC Date.
 */
function getISTNowEndOfDay(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  const d = nowIST.getUTCDate();
  // 23:59:59.999 IST in UTC = subtract IST offset
  return new Date(Date.UTC(y, m, d, 23, 59, 59, 999) - IST_OFFSET_MS);
}

/**
 * Get the start of the first day of the current month in IST as a UTC Date.
 */
function getISTStartOfMonth(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  return new Date(Date.UTC(y, m, 1, 0, 0, 0, 0) - IST_OFFSET_MS);
}

function getDateRange(filters: DateFilter): { dateFrom: Date; dateTo: Date } {
  const dateTo = getISTNowEndOfDay();
  let dateFrom: Date;

  if (filters.period === 'daily') {
    dateFrom = getISTNowStartOfDay();
  } else if (filters.period === 'weekly') {
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 6 * 24 * 60 * 60 * 1000);
  } else if (filters.period === '15days') {
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 14 * 24 * 60 * 60 * 1000);
  } else if (filters.period === 'monthly') {
    dateFrom = getISTStartOfMonth();
  } else if (filters.period === 'custom' && filters.dateFrom && filters.dateTo) {
    dateFrom = parseISTDateOnlyStart(filters.dateFrom);
    return { dateFrom, dateTo: parseISTDateOnlyEnd(filters.dateTo) };
  } else {
    // Default to last 30 days
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  return { dateFrom, dateTo };
}

export const WebReportsService = {
  /**
   * Get Conversion Rate Report
   * Shows conversion statistics with various breakdowns
   */
  async getConversionRateReport(filters: DateFilter): Promise<ConversionRateReport> {
    logger.info({ filters }, "Generating conversion rate report");
    
    const { dateFrom, dateTo } = getDateRange(filters);

    // Get all leads in date range
    const leads = await prisma.lead.findMany({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
        isDeleted: false,
      },
      include: {
        currentOwner: {
          select: {
            id: true,
            name: true,
            role: { select: { name: true } },
          },
        },
        convertedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const totalLeads = leads.length;
    const convertedLeads = leads.filter((l: any) => l.status === 'CONVERTED').length;
    const assignedLeads = leads.filter((l: any) => l.currentOwnerId !== null).length;
    const conversionRate = totalLeads > 0 ? (convertedLeads / totalLeads) * 100 : 0;

    // By Assignee
    const assigneeMap = new Map<string, { name: string; total: number; converted: number }>();
    leads.forEach((lead: any) => {
      if (lead.currentOwnerId && lead.currentOwner) {
        const key = lead.currentOwnerId;
        if (!assigneeMap.has(key)) {
          assigneeMap.set(key, {
            name: lead.currentOwner.name || 'Unknown',
            total: 0,
            converted: 0,
          });
        }
        const entry = assigneeMap.get(key)!;
        entry.total++;
        if (lead.status === 'CONVERTED') entry.converted++;
      }
    });

    const byAssignee = Array.from(assigneeMap.entries()).map(([userId, data]) => ({
      userId,
      userName: data.name,
      totalAssigned: data.total,
      converted: data.converted,
      conversionRate: data.total > 0 ? (data.converted / data.total) * 100 : 0,
    }));

    // By Source
    const sourceMap = new Map<string, { sourceName: string; total: number; converted: number }>();
    leads.forEach((lead: any) => {
      const key = `${lead.sourceType || 'UNKNOWN'}`;
      if (!sourceMap.has(key)) {
        sourceMap.set(key, {
          sourceName: lead.sourceName || 'Unknown',
          total: 0,
          converted: 0,
        });
      }
      const entry = sourceMap.get(key)!;
      entry.total++;
      if (lead.status === 'CONVERTED') entry.converted++;
    });

    const bySource = Array.from(sourceMap.entries()).map(([sourceType, data]) => ({
      sourceType: sourceType || 'UNKNOWN',
      sourceName: data.sourceName,
      totalLeads: data.total,
      converted: data.converted,
      conversionRate: data.total > 0 ? (data.converted / data.total) * 100 : 0,
    }));

    // By Status
    const statusMap = new Map<string, number>();
    leads.forEach((lead: any) => {
      statusMap.set(lead.status, (statusMap.get(lead.status) || 0) + 1);
    });

    const byStatus = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    // Timeline (daily aggregation)
    const timelineMap = new Map<string, { total: number; converted: number }>();
    leads.forEach((lead: any) => {
      const dateKey = lead.createdAt.toISOString().split('T')[0] || '';
      if (dateKey && !timelineMap.has(dateKey)) {
        timelineMap.set(dateKey, { total: 0, converted: 0 });
      }
      if (dateKey) {
        const entry = timelineMap.get(dateKey)!;
        entry.total++;
        if (lead.status === 'CONVERTED') entry.converted++;
      }
    });

    const timeline = Array.from(timelineMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      summary: {
        totalLeads,
        convertedLeads,
        conversionRate: Math.round(conversionRate * 100) / 100,
        assignedLeads,
        unassignedLeads: totalLeads - assignedLeads,
      },
      byAssignee,
      bySource,
      byStatus,
      timeline,
    };
  },

  /**
   * Get Leads by Source Report
   * Shows lead creation statistics by source type and creator
   */
  async getLeadsBySourceReport(filters: DateFilter): Promise<LeadsBySourceReport> {
    logger.info({ filters }, "Generating leads by source report");
    
    const { dateFrom, dateTo } = getDateRange(filters);

    const leads = await prisma.lead.findMany({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
        isDeleted: false,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            role: { select: { name: true } },
          },
        },
      },
    });

    const total = leads.length;

    // By Source Type
    const sourceTypeMap = new Map<string, number>();
    const sourceDetailsMap = new Map<string, { sourceName: string; sourceId: string | null; count: number; converted: number }>();
    
    leads.forEach((lead: any) => {
      const sourceType = lead.sourceType || 'UNKNOWN';
      sourceTypeMap.set(sourceType, (sourceTypeMap.get(sourceType) || 0) + 1);

      const detailKey = `${sourceType}-${lead.sourceName || 'Unknown'}-${lead.sourceId || 'null'}`;
      if (!sourceDetailsMap.has(detailKey)) {
        sourceDetailsMap.set(detailKey, {
          sourceName: lead.sourceName || 'Unknown',
          sourceId: lead.sourceId,
          count: 0,
          converted: 0,
        });
      }
      const entry = sourceDetailsMap.get(detailKey)!;
      entry.count++;
      if (lead.status === 'CONVERTED') entry.converted++;
    });

    const bySourceType = Object.fromEntries(sourceTypeMap);

    const details = Array.from(sourceDetailsMap.entries()).map(([key, data]) => {
      const sourceType = key.split('-')[0] || 'UNKNOWN';
      return {
        sourceType,
        sourceName: data.sourceName,
        sourceId: data.sourceId,
        count: data.count,
        converted: data.converted,
        conversionRate: data.count > 0 ? Math.round((data.converted / data.count) * 10000) / 100 : 0,
      };
    });

    // By Creator
    const creatorMap = new Map<string, { name: string; role: string; count: number; converted: number }>();
    leads.forEach((lead: any) => {
      if (lead.createdById && lead.createdBy) {
        const key = lead.createdById;
        if (!creatorMap.has(key)) {
          creatorMap.set(key, {
            name: lead.createdBy.name || 'Unknown',
            role: lead.createdBy.role?.name || 'Unknown',
            count: 0,
            converted: 0,
          });
        }
        const entry = creatorMap.get(key)!;
        entry.count++;
        if (lead.status === 'CONVERTED') entry.converted++;
      }
    });

    const byCreator = Array.from(creatorMap.entries()).map(([userId, data]) => ({
      userId,
      userName: data.name,
      role: data.role,
      leadsCreated: data.count,
      converted: data.converted,
    }));

    return {
      summary: {
        total,
        bySourceType,
      },
      details,
      byCreator,
    };
  },

  /**
   * Get Lead Status Distribution Report
   */
  async getLeadStatusReport(filters: DateFilter): Promise<LeadStatusReport> {
    logger.info({ filters }, "Generating lead status report");
    
    const { dateFrom, dateTo } = getDateRange(filters);

    const leads = await prisma.lead.findMany({
      where: {
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
        isDeleted: false,
      },
      select: {
        status: true,
      },
    });

    const total = leads.length;
    const statusMap = new Map<string, number>();
    
    leads.forEach((lead: any) => {
      statusMap.set(lead.status, (statusMap.get(lead.status) || 0) + 1);
    });

    const byStatus = Object.fromEntries(statusMap);
    
    const statusDistribution = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
      percentage: total > 0 ? Math.round((count / total) * 10000) / 100 : 0,
    }));

    return {
      summary: {
        total,
        byStatus,
      },
      statusDistribution,
    };
  },

  /**
   * Get Lead Assignment Performance Report
   */
  async getLeadAssignmentReport(filters: DateFilter): Promise<LeadAssignmentReport> {
    logger.info({ filters }, "Generating lead assignment report");
    
    const { dateFrom, dateTo } = getDateRange(filters);

    // Get all assignments in date range
    const assignments = await prisma.leadAssignment.findMany({
      where: {
        assignedAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            role: { select: { name: true } },
          },
        },
        lead: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });

    const totalAssignments = assignments.length;
    const uniqueAgents = new Set(assignments.map((a: any) => a.assignedToId).filter(Boolean)).size;

    // By Agent
    const agentMap = new Map<string, {
      name: string;
      role: string;
      total: number;
      active: number;
      converted: number;
      lost: number;
    }>();

    assignments.forEach((assignment: any) => {
      if (assignment.assignedToId && assignment.assignedTo) {
        const key = assignment.assignedToId;
        if (!agentMap.has(key)) {
          agentMap.set(key, {
            name: assignment.assignedTo.name || 'Unknown',
            role: assignment.assignedTo.role?.name || 'Unknown',
            total: 0,
            active: 0,
            converted: 0,
            lost: 0,
          });
        }
        const entry = agentMap.get(key)!;
        entry.total++;
        
        const leadStatus = assignment.lead?.status;
        if (leadStatus === 'CONVERTED') entry.converted++;
        else if (leadStatus === 'LOST') entry.lost++;
        else entry.active++;
      }
    });

    const byAgent = Array.from(agentMap.entries()).map(([userId, data]) => ({
    userId,
    userName: data.name,
    role: data.role,
    totalAssigned: data.total,
    activeLeads: data.active,
    convertedLeads: data.converted,
    lostLeads: data.lost,
    conversionRate: data.total > 0 ? (data.converted / data.total) * 100 : 0,
  }));

  return {
    summary: {
      totalAssignments,
      uniqueAgents,
      averageLeadsPerAgent: uniqueAgents > 0
        ? Math.round((totalAssignments / uniqueAgents) * 100) / 100
        : 0,
    },
    byAgent,
  };
},

  /**
   * Get Disbursal Report
   * Uses ClientLogin: APPROVED status and disbursedDate in period.
   * Also counts REJECTED client logins in the same period.
   */
  async getDisbursalReport(filters: DateFilter): Promise<DisbursalReport> {
    logger.info({ filters }, "Generating disbursal report");

    const { dateFrom, dateTo } = getDateRange(filters);

    // Disbursed logins in period (strictly by disbursedDate).
    const approvedLogins = await prisma.clientLogin.findMany({
      where: {
        status: "DISBURSED",
        disbursedDate: {
          not: null,
          gte: dateFrom,
          lte: dateTo,
        },
        ...(filters.partnerBankId ? { partnerBankId: filters.partnerBankId } : {}),
      },
      include: {
        partnerBank: { select: { name: true } },
        loanType: { select: { name: true } },
      },
      orderBy: {
        disbursedDate: "desc",
      },
    });

    const items: DisbursalReportRow[] = approvedLogins.map((login: any) => ({
      id: login.id,
      clientName: login.clientName,
      partnerBankName: login.partnerBank?.name ?? null,
      loanTypeName: login.loanType?.name ?? null,
      loseNo: login.loseNo ?? null,
      loginAmount: login.loginAmount ?? null,
      disbAmount: login.disbAmount ?? null,
      status: login.status,
      loginDate: login.loginDate ? login.loginDate.toISOString() : null,
      disbursedDate: login.disbursedDate ? login.disbursedDate.toISOString() : null,
    }));

    const totalApprovedLogins = items.length;
    const totalDisbursedAmount = items.reduce(
      (sum, row) => sum + (row.disbAmount ?? 0),
      0,
    );
    const totalLoginAmount = items.reduce(
      (sum, row) => sum + (row.loginAmount ?? 0),
      0,
    );

    // Rejected client logins in same calendar window (by createdAt)
    const rejectedLogins = await prisma.clientLogin.count({
      where: {
        status: "REJECTED",
        createdAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    return {
      summary: {
        totalApprovedLogins,
        totalDisbursedAmount,
        totalLoginAmount,
        rejectedLogins,
      },
      items,
    };
  },

  /**
   * Get Postponed Leads Report
   * Returns leads that are currently in POSTPONED status whose statusUpdatedAt
   * falls within the given period.
   */
  async getPostponedLeadsReport(filters: DateFilter): Promise<PostponedLeadsReport> {
    logger.info({ filters }, "Generating postponed leads report");

    const { dateFrom, dateTo } = getDateRange(filters);

    const leads = await prisma.lead.findMany({
      where: {
        status: 'POSTPONED',
        isDeleted: false,
        statusUpdatedAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      orderBy: {
        statusUpdatedAt: 'desc',
      },
    });

    const items: PostponedLeadsReportRow[] = leads.map((lead: any) => ({
      id: lead.id,
      firstName: lead.firstName ?? null,
      lastName: lead.lastName ?? null,
      phone: lead.phone ?? null,
      city: lead.city ?? null,
      state: lead.state ?? null,
      sourceName: lead.sourceName ?? null,
      sourceType: lead.sourceType ?? null,
      statusUpdatedAt: lead.statusUpdatedAt ? lead.statusUpdatedAt.toISOString() : null,
    }));

    return {
      summary: {
        totalPostponedLeads: items.length,
      },
      items,
    };
  },

  /**
   * Get Converted Leads Report
   * Returns all converted leads in the given period (filtered by convertedAt)
   */
  async getConvertedLeadsReport(filters: DateFilter): Promise<ConvertedLeadsReport> {
    logger.info({ filters }, "Generating converted leads report");

    const { dateFrom, dateTo } = getDateRange(filters);

    const leads = await prisma.lead.findMany({
      where: {
        status: "CONVERTED",
        isDeleted: false,
        convertedAt: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      include: {
        convertedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        convertedAt: "desc",
      },
    });

    const items: ConvertedLeadsReportRow[] = leads.map((lead: any) => ({
      id: lead.id,
      firstName: lead.firstName ?? null,
      lastName: lead.lastName ?? null,
      phone: lead.phone ?? null,
      email: lead.email ?? null,
      city: lead.city ?? null,
      state: lead.state ?? null,
      sourceName: lead.sourceName ?? null,
      sourceType: lead.sourceType ?? null,
      status: lead.status,
      createdAt: lead.createdAt.toISOString(),
      convertedAt: lead.convertedAt ? lead.convertedAt.toISOString() : null,
      convertedById: lead.convertedById ?? null,
      convertedByName: lead.convertedBy?.name ?? null,
    }));

    return {
      summary: {
        totalConvertedLeads: items.length,
      },
      items,
    };
  },

/**
 * Telecaller Activity Report
 * Counts how many lead events/actions were performed by each telecaller in the given period.
 */
async getTelecallerActivityReport(filters: DateFilter): Promise<TelecallerActivityReport> {
  logger.info({ filters }, "Generating telecaller activity report");

  const { dateFrom, dateTo } = getDateRange(filters);

  // Fetch lead events joined with creator user and role, filtered by date
  const events = await prisma.leadEvent.findMany({
    where: {
      createdAt: {
        gte: dateFrom,
        lte: dateTo,
      },
      createdBy: {
        // Only telecallers
        role: {
          name: 'TELECALLER',
        },
      },
    },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          role: { select: { name: true } },
        },
      },
    },
  });

  const totalEvents = events.length;
  const uniqueTelecallers = new Set(events.map((e: any) => e.createdById).filter(Boolean)).size;

  type TelecallerAgg = {
    name: string;
    role: string;
    totalEvents: number;
    converted: number;
    postponed: number;
    reassignedFieldVisit: number;
    reassignedSenior: number;
    reassignedSupervisor: number;
    other: number;
  };

  const aggMap = new Map<string, TelecallerAgg>();

  events.forEach((event: any) => {
    if (!event.createdById || !event.createdBy) return;

    const key = event.createdById;
    if (!aggMap.has(key)) {
      aggMap.set(key, {
        name: event.createdBy.name || 'Unknown',
        role: event.createdBy.role?.name || 'TELECALLER',
        totalEvents: 0,
        converted: 0,
        postponed: 0,
        reassignedFieldVisit: 0,
        reassignedSenior: 0,
        reassignedSupervisor: 0,
        other: 0,
      });
    }

    const entry = aggMap.get(key)!;
    entry.totalEvents++;

    switch (event.eventType) {
      case 'CONVERTED':
      case 'CONVERSION':
        entry.converted++;
        break;
      case 'POSTPONED':
        entry.postponed++;
        break;
      case 'REASSIGNED_FIELD_VISIT':
        entry.reassignedFieldVisit++;
        break;
      case 'REASSIGNED_TO_SENIOR':
        entry.reassignedSenior++;
        break;
      case 'REASSIGNED_TO_SUPERVISOR':
        entry.reassignedSupervisor++;
        break;
      default:
        entry.other++;
        break;
    }
  });

  const byTelecaller: TelecallerActivityRow[] = Array.from(aggMap.entries()).map(
    ([userId, data]) => ({
      userId,
      userName: data.name,
      role: data.role,
      totalEvents: data.totalEvents,
      converted: data.converted,
      postponed: data.postponed,
      reassignedFieldVisit: data.reassignedFieldVisit,
      reassignedSenior: data.reassignedSenior,
      reassignedSupervisor: data.reassignedSupervisor,
      other: data.other,
    }),
  );

  return {
    summary: {
      totalEvents,
      uniqueTelecallers,
    },
    byTelecaller,
  };
}
};

export interface ReportMetrics {
    totalLeads: number;
    totalUsers: number;
    totalConversionRate: number;
    activeUsers: number;
    newLeadsThisPeriod: number;
    convertedLeads: number;
    pendingLeads: number;
    averageResponseTime: number;
}

export interface UserConversion {
    userId: string;
    userName: string;
    totalLeads: number;
    convertedLeads: number;
    conversionRate: number;
    assignedLeads: number;
    completedCalls: number;
}

export interface LeadSource {
    sourceType: string;
    count: number;
    conversionRate: number;
    trend: 'up' | 'down' | 'stable';
}

export interface DateRange {
    label: string;
    value: string;
    startDate: Date;
    endDate: Date;
}

export interface ReportFilters {
    dateRange: string;
    customStartDate?: string;
    customEndDate?: string;
    userId?: string;
    sourceType?: string;
}

export interface ChartData {
    label: string;
    value: number;
    date?: string;
}

// New comprehensive report types

export type ReportPeriod = 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';

export interface DateFilter {
    dateFrom?: string;
    dateTo?: string;
    period?: ReportPeriod;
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
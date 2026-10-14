export type ReportPeriod = 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';

export interface DateFilter {
  dateFrom?: string;
  dateTo?: string;
  period?: ReportPeriod;
}

export interface FieldVisitRecord {
  id: string;
  leadId: string;
  leadName: string;
  agentId: string;
  agentName: string;
  agentRole: string;
  visitLocation: string | null;
  scheduledAt: string | null;
  visitedAt: string | null;
  latitude: number | null;
  longitude: number | null;
  status: string;
  remarks: string | null;
  imageUrl: string | null;
}

export interface FieldVisitReport {
  summary: {
    totalVisits: number;
    completedVisits: number;
    pendingVisits: number;
    lostVisits: number;
  };
  records: FieldVisitRecord[];
  byAgent: Array<{
    agentId: string;
    agentName: string;
    role: string;
    totalVisits: number;
    completedVisits: number;
    pendingVisits: number;
    lostVisits: number;
  }>;
}

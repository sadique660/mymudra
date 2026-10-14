import { api } from '@/shared/api/api';

export interface DashboardStats {
    totalLeads: number;
    totalUsers: number;
    totalReports: number;
    conversionRate: string;
    trends: {
        leads: string;
        users: string;
        reports: string;
        conversion: string;
    };
}

export interface DashboardActivity {
    id: string;
    type: string;
    message: string;
    timestamp: string;
    link: string;
    count: number;
}

export interface LeadStatusData {
    status: string;
    count: number;
    label: string;
}

export interface LeadSourceData {
    sourceType: string;
    count: number;
}

export interface TopPerformer {
    id: string;
    name: string;
    role: string;
    conversions: number;
}

export interface UpcomingFollowup {
    id: string;
    scheduledAt: string;
    leadName: string;
    leadPhone: string | null;
    note: string | null;
    assignedTo: string | null;
}

export interface RecentVisit {
    id: string;
    visitedAt: string;
    leadName: string;
    location: string;
    agentName: string;
    remarks: string | null;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/dashboard/stats');
    return response.data;
}

export async function fetchDashboardActivity(limit: number = 10): Promise<DashboardActivity[]> {
    const response = await api.get<DashboardActivity[]>(`/dashboard/activity?limit=${limit}`);
    return response.data;
}

export async function fetchLeadStatusDistribution(): Promise<LeadStatusData[]> {
    const response = await api.get<LeadStatusData[]>('/dashboard/lead-status');
    return response.data;
}

export async function fetchLeadSources(): Promise<LeadSourceData[]> {
    const response = await api.get<LeadSourceData[]>('/dashboard/lead-sources');
    return response.data;
}

export async function fetchTopPerformers(limit: number = 5): Promise<TopPerformer[]> {
    const response = await api.get<TopPerformer[]>(`/dashboard/top-performers?limit=${limit}`);
    return response.data;
}

export async function fetchUpcomingFollowups(limit: number = 5): Promise<UpcomingFollowup[]> {
    const response = await api.get<UpcomingFollowup[]>(`/dashboard/upcoming-followups?limit=${limit}`);
    return response.data;
}

export async function fetchRecentVisits(limit: number = 5): Promise<RecentVisit[]> {
    const response = await api.get<RecentVisit[]>(`/dashboard/recent-visits?limit=${limit}`);
    return response.data;
}

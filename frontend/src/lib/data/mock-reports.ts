import { ReportMetrics, UserConversion, LeadSource, ChartData } from '@/lib/types/reports';

export const mockReportMetrics: ReportMetrics = {
    totalLeads: 1247,
    totalUsers: 89,
    totalConversionRate: 23.4,
    activeUsers: 67,
    newLeadsThisPeriod: 156,
    convertedLeads: 292,
    pendingLeads: 455,
    averageResponseTime: 2.3,
};

export const mockUserConversions: UserConversion[] = [
    {
        userId: '1',
        userName: 'John Smith',
        totalLeads: 156,
        convertedLeads: 42,
        conversionRate: 26.9,
        assignedLeads: 45,
        completedCalls: 38,
    },
    {
        userId: '2',
        userName: 'Sarah Johnson',
        totalLeads: 203,
        convertedLeads: 67,
        conversionRate: 33.0,
        assignedLeads: 52,
        completedCalls: 45,
    },
    {
        userId: '3',
        userName: 'Mike Wilson',
        totalLeads: 98,
        convertedLeads: 21,
        conversionRate: 21.4,
        assignedLeads: 25,
        completedCalls: 22,
    },
    {
        userId: '4',
        userName: 'Emily Davis',
        totalLeads: 167,
        convertedLeads: 38,
        conversionRate: 22.8,
        assignedLeads: 41,
        completedCalls: 35,
    },
];

export const mockLeadSources: LeadSource[] = [
    { sourceType: 'MANUAL', count: 456, conversionRate: 28.5, trend: 'up' },
    { sourceType: 'IMPORT', count: 234, conversionRate: 22.1, trend: 'up' },
    { sourceType: 'FIELD_AGENT', count: 189, conversionRate: 35.2, trend: 'stable' },
    { sourceType: 'COMPANY', count: 156, conversionRate: 18.6, trend: 'down' },
    { sourceType: 'ADMIN', count: 212, conversionRate: 24.3, trend: 'up' },
];

export const mockConversionTrend: ChartData[] = [
    { label: 'Jan', value: 22.1 },
    { label: 'Feb', value: 23.5 },
    { label: 'Mar', value: 24.8 },
    { label: 'Apr', value: 26.2 },
    { label: 'May', value: 25.9 },
    { label: 'Jun', value: 27.3 },
    { label: 'Jul', value: 28.1 },
    { label: 'Aug', value: 26.7 },
    { label: 'Sep', value: 25.4 },
    { label: 'Oct', value: 27.8 },
    { label: 'Nov', value: 29.2 },
    { label: 'Dec', value: 23.4 },
];

export const mockLeadTrend: ChartData[] = [
    { label: 'Week 1', value: 145 },
    { label: 'Week 2', value: 167 },
    { label: 'Week 3', value: 189 },
    { label: 'Week 4', value: 156 },
];

export const dateRanges = [
    { label: 'Last 7 days', value: '7d' },
    { label: 'Last 15 days', value: '15d' },
    { label: 'Last 30 days', value: '30d' },
    { label: 'Last 90 days', value: '90d' },
    { label: 'This Month', value: 'month' },
    { label: 'Last Month', value: 'last_month' },
    { label: 'This Quarter', value: 'quarter' },
    { label: 'Custom Range', value: 'custom' },
];
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, UserCheck, BarChart3, TrendingUp, RefreshCw, Eye, Trophy, Calendar, MapPin, Phone } from 'lucide-react';
import { StatsCard } from '@/features/dashboard/StatsCard';
import { formatRelativeTime, formatISTDateDMY } from '@/lib/utils/timezone';
import { 
    fetchDashboardStats, 
    fetchDashboardActivity, 
    fetchLeadStatusDistribution,
    fetchLeadSources,
    fetchTopPerformers,
    fetchUpcomingFollowups,
    fetchRecentVisits,
    DashboardStats, 
    DashboardActivity,
    LeadStatusData,
    LeadSourceData,
    TopPerformer,
    UpcomingFollowup,
    RecentVisit
} from '@/lib/api/dashboard';

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [activities, setActivities] = useState<DashboardActivity[]>([]);
    const [leadStatus, setLeadStatus] = useState<LeadStatusData[]>([]);
    const [leadSources, setLeadSources] = useState<LeadSourceData[]>([]);
    const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);
    const [upcomingFollowups, setUpcomingFollowups] = useState<UpcomingFollowup[]>([]);
    const [recentVisits, setRecentVisits] = useState<RecentVisit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadDashboardData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [
                statsData, 
                activityData, 
                statusData, 
                sourcesData,
                performersData,
                followupsData,
                visitsData
            ] = await Promise.all([
                fetchDashboardStats(),
                fetchDashboardActivity(10),
                fetchLeadStatusDistribution(),
                fetchLeadSources(),
                fetchTopPerformers(5),
                fetchUpcomingFollowups(5),
                fetchRecentVisits(5)
            ]);
            setStats(statsData);
            setActivities(activityData);
            setLeadStatus(statusData);
            setLeadSources(sourcesData);
            setTopPerformers(performersData);
            setUpcomingFollowups(followupsData);
            setRecentVisits(visitsData);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);


    const statsConfig = [
        {
            title: 'Total Leads',
            value: stats?.totalLeads.toString() || '0',
            icon: UserCheck,
            trend: `${stats?.trends.leads || '0%'} from last month`,
        },
        {
            title: 'Total Users',
            value: stats?.totalUsers.toString() || '0',
            icon: Users,
            trend: `${stats?.trends.users || '0%'} from last month`,
        },
        {
            title: 'Total Reports',
            value: stats?.totalReports.toString() || '0',
            icon: BarChart3,
            trend: `${stats?.trends.reports || '0%'} from last month`,
        },
        {
            title: 'Conversion Rate',
            value: stats?.conversionRate || '0%',
            icon: TrendingUp,
            trend: `${stats?.trends.conversion || '0%'} from last month`,
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600 mt-2">Welcome back! Here's what's happening today.</p>
                </div>
                <button
                    onClick={loadDashboardData}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {isLoading && !stats ? (
                <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
                    <span className="ml-3 text-gray-600">Loading dashboard...</span>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {statsConfig.map((stat, index) => (
                            <StatsCard
                                key={index}
                                title={stat.title}
                                value={stat.value}
                                icon={stat.icon}
                                trend={stat.trend}
                            />
                        ))}
                    </div>

                    {/* Main Grid Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                        {/* Recent Activity - Spans 2 columns */}
                        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {activities.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
                                ) : (
                                    activities.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors group cursor-default"
                                        >
                                            <div className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0"></div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                                                    {activity.message}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {formatRelativeTime(activity.timestamp)}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <Link
                                    href="/leads"
                                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                                >
                                    <Eye className="w-6 h-6 text-blue-600 group-hover:scale-110 transition-transform" />
                                    <span className="text-sm font-medium text-gray-900">View Leads</span>
                                </Link>
                                <Link
                                    href="/reports"
                                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                                >
                                    <Eye className="w-6 h-6 text-green-600 group-hover:scale-110 transition-transform" />
                                    <span className="text-sm font-medium text-gray-900">View Reports</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Analytics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                        {/* Lead Status Distribution */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Status Distribution</h3>
                            <div className="space-y-3">
                                {leadStatus.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No status data available</p>
                                ) : (
                                    leadStatus.map((item) => {
                                        const maxCount = Math.max(...leadStatus.map(s => s.count));
                                        const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                                        
                                        return (
                                            <div key={item.status} className="space-y-1">
                                                <div className="flex justify-between text-sm">
                                                    <span className="font-medium text-gray-700">{item.label}</span>
                                                    <span className="text-gray-600">{item.count}</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full transition-all"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {/* Lead Sources */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Lead Sources</h3>
                            <div className="space-y-3">
                                {leadSources.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No source data available</p>
                                ) : (
                                    leadSources.map((item, index) => (
                                        <div key={item.sourceType} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                                                    {index + 1}
                                                </div>
                                                <span className="text-sm font-medium text-gray-900">{item.sourceType}</span>
                                            </div>
                                            <span className="text-sm font-semibold text-gray-700">{item.count}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Top Performers */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-yellow-500" />
                                Top Performers
                            </h3>
                            <div className="space-y-3">
                                {topPerformers.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No conversion data available</p>
                                ) : (
                                    topPerformers.map((performer, index) => (
                                        <div key={performer.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                                                    index === 0 ? 'bg-yellow-100 text-yellow-700' :
                                                    index === 1 ? 'bg-gray-200 text-gray-700' :
                                                    index === 2 ? 'bg-orange-100 text-orange-700' :
                                                    'bg-blue-100 text-blue-700'
                                                }`}>
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{performer.name}</p>
                                                    <p className="text-xs text-gray-500">{performer.role}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-green-600">{performer.conversions}</p>
                                                <p className="text-xs text-gray-500">conversions</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Upcoming Follow-ups */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-blue-600" />
                                Upcoming Follow-ups
                            </h3>
                            <div className="space-y-3">
                                {upcomingFollowups.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No upcoming follow-ups</p>
                                ) : (
                                    upcomingFollowups.map((followup) => (
                                        <div key={followup.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{followup.leadName}</p>
                                                    {followup.leadPhone && (
                                                        <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                                            <Phone className="w-3 h-3" />
                                                            {followup.leadPhone}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {formatISTDateDMY(followup.scheduledAt)}
                                                </span>
                                            </div>
                                            {followup.note && (
                                                <p className="text-xs text-gray-600 mt-2">{followup.note}</p>
                                            )}
                                            {followup.assignedTo && (
                                                <p className="text-xs text-gray-500 mt-1">Assigned to: {followup.assignedTo}</p>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Field Visits */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-green-600" />
                                Recent Field Visits
                            </h3>
                            <div className="space-y-3">
                                {recentVisits.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">No recent visits</p>
                                ) : (
                                    recentVisits.map((visit) => (
                                        <div key={visit.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{visit.leadName}</p>
                                                    <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                                                        <MapPin className="w-3 h-3" />
                                                        {visit.location}
                                                    </p>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {formatISTDateDMY(visit.visitedAt)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500">Agent: {visit.agentName}</p>
                                            {visit.remarks && (
                                                <p className="text-xs text-gray-600 mt-2 italic">"{visit.remarks}"</p>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
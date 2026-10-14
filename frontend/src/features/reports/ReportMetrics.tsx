'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ReportMetrics as ReportMetricsType } from '@/lib/types/reports';
import { Card, CardContent } from '@/shared/ui/card/Card';

interface ReportMetricsProps {
    metrics: ReportMetricsType;
}

export function ReportMetrics({ metrics }: ReportMetricsProps) {
    const metricCards = [
        {
            title: 'Total Leads',
            value: metrics.totalLeads.toLocaleString(),
            description: 'All time leads',
            trend: 'up' as const,
            change: '+12%',
            color: 'blue',
        },
        {
            title: 'Conversion Rate',
            value: `${metrics.totalConversionRate}%`,
            description: 'Overall conversion',
            trend: 'up' as const,
            change: '+2.3%',
            color: 'green',
        },
        {
            title: 'Active Users',
            value: metrics.activeUsers.toString(),
            description: 'Currently active',
            trend: 'stable' as const,
            change: '+5',
            color: 'purple',
        },
        {
            title: 'New Leads',
            value: metrics.newLeadsThisPeriod.toString(),
            description: 'This period',
            trend: 'up' as const,
            change: '+18%',
            color: 'orange',
        },
        {
            title: 'Converted Leads',
            value: metrics.convertedLeads.toString(),
            description: 'Successful conversions',
            trend: 'up' as const,
            change: '+8%',
            color: 'green',
        },
        {
            title: 'Avg Response Time',
            value: `${metrics.averageResponseTime}h`,
            description: 'Average first response',
            trend: 'down' as const,
            change: '-0.7h',
            color: 'red',
        },
    ];

    const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
        switch (trend) {
            case 'up':
                return <TrendingUp className="w-4 h-4 text-green-600" />;
            case 'down':
                return <TrendingDown className="w-4 h-4 text-red-600" />;
            case 'stable':
                return <Minus className="w-4 h-4 text-gray-600" />;
        }
    };

    const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
        switch (trend) {
            case 'up':
                return 'text-green-600';
            case 'down':
                return 'text-red-600';
            case 'stable':
                return 'text-gray-600';
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {metricCards.map((metric, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{metric.value}</p>
                                <div className="flex items-center gap-1 mt-2">
                                    {getTrendIcon(metric.trend)}
                                    <span className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                                        {metric.change}
                                    </span>
                                </div>
                            </div>
                            <div className={`p-3 rounded-lg bg-${metric.color}-50`}>
                                <div className={`w-6 h-6 bg-${metric.color}-500 rounded-full`}></div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">{metric.description}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
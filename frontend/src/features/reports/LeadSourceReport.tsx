'use client';

import { LeadSource } from '@/lib/types/reports';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card/Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface LeadSourceReportProps {
    data: LeadSource[];
}

export function LeadSourceReport({ data }: LeadSourceReportProps) {
    const totalLeads = data.reduce((sum, source) => sum + source.count, 0);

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

    return (
        <Card>
            <CardHeader>
                <CardTitle>Lead Source Performance</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                    Breakdown of leads by source and their conversion rates
                </p>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {data.map((source, index) => {
                        const percentage = ((source.count / totalLeads) * 100).toFixed(1);

                        return (
                            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                        <div>
                                            <h4 className="font-medium text-gray-900">{source.sourceType}</h4>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="text-sm text-gray-600">
                                                    {source.count} leads ({percentage}%)
                                                </span>
                                                <span className="text-sm font-medium text-gray-900">
                                                    {source.conversionRate}% conversion
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    {getTrendIcon(source.trend)}
                                                    <span className="text-xs text-gray-500 capitalize">
                                                        {source.trend}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress bar */}
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-green-600 h-2 rounded-full"
                                        style={{ width: `${source.conversionRate}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Summary */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-900">{totalLeads}</div>
                            <div className="text-sm text-blue-700">Total Leads</div>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-900">
                                {data.reduce((sum, source) => sum + (source.count * source.conversionRate / 100), 0).toFixed(0)}
                            </div>
                            <div className="text-sm text-green-700">Estimated Conversions</div>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <div className="text-2xl font-bold text-purple-900">
                                {(data.reduce((sum, source) => sum + source.conversionRate, 0) / data.length).toFixed(1)}%
                            </div>
                            <div className="text-sm text-purple-700">Average Conversion</div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
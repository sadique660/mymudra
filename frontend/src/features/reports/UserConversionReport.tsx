'use client';

import { UserConversion } from '@/lib/types/reports';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card/Card';
import { Badge } from '@/shared/ui//badge/Badge';

interface UserConversionReportProps {
    data: UserConversion[];
}

export function UserConversionReport({ data }: UserConversionReportProps) {
    const getPerformanceVariant = (rate: number) => {
        if (rate >= 30) return 'success';
        if (rate >= 20) return 'warning';
        return 'error';
    };

    const getPerformanceText = (rate: number) => {
        if (rate >= 30) return 'Excellent';
        if (rate >= 25) return 'Good';
        if (rate >= 20) return 'Average';
        return 'Needs Improvement';
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>User Conversion Performance</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                    Individual performance metrics for team members with assigned leads
                </p>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Assigned Leads
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Completed Calls
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Converted Leads
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Conversion Rate
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Performance
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.map((user) => (
                                <tr key={user.userId} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{user.userName}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {user.assignedLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {user.completedCalls}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {user.convertedLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold">{user.conversionRate}%</span>
                                            <div className="w-16 bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-green-600 h-2 rounded-full"
                                                    style={{ width: `${Math.min(user.conversionRate, 100)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={getPerformanceVariant(user.conversionRate)}>
                                            {getPerformanceText(user.conversionRate)}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                            {data.reduce((sum, user) => sum + user.assignedLeads, 0)}
                        </div>
                        <div className="text-sm text-gray-600">Total Assigned</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                            {data.reduce((sum, user) => sum + user.convertedLeads, 0)}
                        </div>
                        <div className="text-sm text-gray-600">Total Converted</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                            {(
                                data.reduce((sum, user) => sum + user.convertedLeads, 0) /
                                data.reduce((sum, user) => sum + user.assignedLeads, 0) * 100
                            ).toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Team Average</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                            {data.filter(user => user.conversionRate >= 25).length}
                        </div>
                        <div className="text-sm text-gray-600">Top Performers</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
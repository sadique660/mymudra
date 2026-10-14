'use client';

import type { LeadStatusReport } from '@/lib/types/reports';

interface Props {
    data: LeadStatusReport;
}

export function LeadStatusReportView({ data }: Props) {
    return (
        <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Total Leads</h3>
                <div className="text-5xl font-bold text-indigo-600">{data.summary.total}</div>
            </div>

            {/* Status Distribution */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Status Distribution</h3>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {data.statusDistribution.map((status) => (
                            <div key={status.status} className="relative">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-900">{status.status}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-gray-600">{status.count} leads</span>
                                        <span className="text-sm font-semibold text-indigo-600">{status.percentage.toFixed(2)}%</span>
                                    </div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                                        style={{ width: `${status.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Status Grid */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Status Breakdown</h3>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {data.statusDistribution.map((status) => (
                            <div key={status.status} className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-lg border border-indigo-100">
                                <div className="text-xs text-gray-600 mb-2 uppercase tracking-wide">{status.status}</div>
                                <div className="text-3xl font-bold text-gray-900 mb-1">{status.count}</div>
                                <div className="text-sm text-indigo-600 font-medium">{status.percentage.toFixed(1)}%</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

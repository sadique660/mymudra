'use client';

import type { ConversionRateReport } from '@/lib/types/reports';
import { formatISTDateDMY } from '@/lib/utils/timezone';
import { Download } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';

interface Props {
    data: ConversionRateReport;
    onExportVisual?: () => Promise<void>;
}

export function ConversionRateReportView({ data, onExportVisual }: Props) {
    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Total Leads</div>
                    <div className="text-3xl font-bold text-gray-900">{data.summary.totalLeads}</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Converted</div>
                    <div className="text-3xl font-bold text-green-600">{data.summary.convertedLeads}</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Conversion Rate</div>
                    <div className="text-3xl font-bold text-indigo-600">{data.summary.conversionRate.toFixed(2)}%</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Assigned</div>
                    <div className="text-3xl font-bold text-blue-600">{data.summary.assignedLeads}</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Unassigned</div>
                    <div className="text-3xl font-bold text-orange-600">{data.summary.unassignedLeads}</div>
                </div>
            </div>

            {/* By Assignee */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between gap-4">
                        <h3 className="text-lg font-semibold text-gray-900">Conversion by Assignee</h3>
                        <Button
                            variant="default"
                            size="sm"
                            leftIcon={Download}
                            onClick={() => onExportVisual?.()}
                            disabled={!onExportVisual}
                        >
                            Export Detailed XLSX
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total Assigned
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Converted
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Conversion Rate
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.byAssignee.map((assignee) => (
                                <tr key={assignee.userId}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {assignee.userName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {assignee.totalAssigned}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                                        {assignee.converted}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-semibold">
                                        {assignee.conversionRate.toFixed(2)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* By Source */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Conversion by Source</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Source Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Source Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total Leads
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Converted
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Rate
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.bySource.map((source, index) => (
                                <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {source.sourceType}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {source.sourceName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {source.totalLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                                        {source.converted}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-semibold">
                                        {source.conversionRate.toFixed(2)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* By Status */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Leads by Status</h3>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {data.byStatus.map((status) => (
                            <div key={status.status} className="bg-gray-50 p-4 rounded-lg">
                                <div className="text-xs text-gray-600 mb-1">{status.status}</div>
                                <div className="text-2xl font-bold text-gray-900">{status.count}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Timeline */}
            {data.timeline.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">Conversion Timeline</h3>
                    </div>
                    <div className="p-6">
                        <div className="space-y-2">
                            {data.timeline.map((day) => (
                                <div key={day.date} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                    <div className="text-sm text-gray-600">{formatISTDateDMY(day.date)}</div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-sm text-gray-900">Total: {day.total}</span>
                                        <span className="text-sm text-green-600 font-medium">Converted: {day.converted}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

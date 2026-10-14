'use client';

import type { LeadAssignmentReport } from '@/lib/types/reports';

interface Props {
    data: LeadAssignmentReport;
}

export function LeadAssignmentReportView({ data }: Props) {
    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Total Assignments</div>
                    <div className="text-4xl font-bold text-gray-900">{data.summary.totalAssignments}</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Unique Agents</div>
                    <div className="text-4xl font-bold text-indigo-600">{data.summary.uniqueAgents}</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="text-sm text-gray-600 mb-1">Avg Leads Per Agent</div>
                    <div className="text-4xl font-bold text-blue-600">{data.summary.averageLeadsPerAgent}</div>
                </div>
            </div>

            {/* Agent Performance Table */}
            <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Agent Performance</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Agent Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Role
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total Assigned
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Active
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Converted
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Lost
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Conversion Rate
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.byAgent.map((agent) => (
                                <tr key={agent.userId}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {agent.userName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                            {agent.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {agent.totalAssigned}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                                        {agent.activeLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                                        {agent.convertedLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                                        {agent.lostLeads}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-bold">
                                        {agent.conversionRate.toFixed(2)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Agent Performance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.byAgent.slice(0, 6).map((agent) => (
                    <div key={agent.userId} className="bg-white p-6 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-900">{agent.userName}</h4>
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                {agent.role}
                            </span>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Assigned:</span>
                                <span className="font-medium text-gray-900">{agent.totalAssigned}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Active:</span>
                                <span className="font-medium text-blue-600">{agent.activeLeads}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Converted:</span>
                                <span className="font-medium text-green-600">{agent.convertedLeads}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Lost:</span>
                                <span className="font-medium text-red-600">{agent.lostLeads}</span>
                            </div>
                            <div className="pt-2 mt-2 border-t border-gray-200">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-gray-700">Conversion Rate:</span>
                                    <span className="text-lg font-bold text-indigo-600">{agent.conversionRate.toFixed(1)}%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

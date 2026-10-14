'use client';

import type { TelecallerActivityReport } from '@/lib/types/reports';
import type { FieldVisitReport } from '@/lib/types/fieldVisit';
import type { ConvertedLeadsReport } from '@/lib/types/reports';

interface Props {
  telecaller?: TelecallerActivityReport | null;
  fieldVisits?: FieldVisitReport | null;
  converted?: ConvertedLeadsReport | null;
}

interface EmployeeRow {
  userId: string;
  userName: string;
  role: string;
  totalLeadEvents: number;
  convertedFromCalls: number;
  totalFieldVisits: number;
  completedVisits: number;
  convertedLeads: number;
}

export function EmployeePerformanceReportView({ telecaller, fieldVisits, converted }: Props) {
  const rows = buildRows(telecaller, fieldVisits, converted);
  const topPerformers = rows.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Employees</div>
          <div className="text-3xl font-bold text-gray-900">{rows.length}</div>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Lead Activities</div>
          <div className="text-3xl font-bold text-blue-700">
            {rows.reduce((sum, r) => sum + r.totalLeadEvents, 0)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Field Visits</div>
          <div className="text-3xl font-bold text-green-700">
            {rows.reduce((sum, r) => sum + r.totalFieldVisits, 0)}
          </div>
        </div>
      </div>

      {/* Top Performers - Tabular */}
      {topPerformers.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Top Performers</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Lead Activities</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Conversions from Calls</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Field Visits</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Completed Visits</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Converted Leads</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topPerformers.map((row) => (
                  <tr key={row.userId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {row.userName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {row.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.totalLeadEvents}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-700">
                      {row.convertedFromCalls}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.totalFieldVisits}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.completedVisits}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-indigo-700">
                      {row.convertedLeads}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Employee Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Lead Activities</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Conversions from Calls</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Field Visits</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Completed Visits</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Converted Leads</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-gray-500">
                    No performance data available for the selected period.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.userId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {row.userName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {row.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.totalLeadEvents}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-700">
                      {row.convertedFromCalls}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.totalFieldVisits}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {row.completedVisits}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-indigo-700">
                      {row.convertedLeads}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function buildRows(
  telecaller?: TelecallerActivityReport | null,
  fieldVisits?: FieldVisitReport | null,
  converted?: ConvertedLeadsReport | null,
): EmployeeRow[] {
  const map = new Map<string, EmployeeRow>();

  // From telecaller activity (lead events)
  telecaller?.byTelecaller.forEach((row) => {
    const existing = map.get(row.userId) || {
      userId: row.userId,
      userName: row.userName,
      role: row.role,
      totalLeadEvents: 0,
      convertedFromCalls: 0,
      totalFieldVisits: 0,
      completedVisits: 0,
      convertedLeads: 0,
    };
    existing.totalLeadEvents += row.totalEvents;
    existing.convertedFromCalls += row.converted;
    map.set(row.userId, existing);
  });

  // From field visits (by agent)
  fieldVisits?.byAgent.forEach((agent) => {
    const id = agent.agentId;
    const existing = map.get(id) || {
      userId: id,
      userName: agent.agentName,
      role: agent.role,
      totalLeadEvents: 0,
      convertedFromCalls: 0,
      totalFieldVisits: 0,
      completedVisits: 0,
      convertedLeads: 0,
    };
    existing.totalFieldVisits += agent.totalVisits;
    existing.completedVisits += agent.completedVisits;
    map.set(id, existing);
  });

  // From converted leads (group by convertedById)
  converted?.items.forEach((lead) => {
    if (!lead.convertedById) return;
    const id = lead.convertedById;
    const name = lead.convertedByName || 'Unknown';
    const existing = map.get(id) || {
      userId: id,
      userName: name,
      role: 'Agent',
      totalLeadEvents: 0,
      convertedFromCalls: 0,
      totalFieldVisits: 0,
      completedVisits: 0,
      convertedLeads: 0,
    };
    existing.convertedLeads += 1;
    map.set(id, existing);
  });

  // Sort by performance: converted leads desc, then lead activities desc, then name
  return Array.from(map.values()).sort((a, b) => {
    if (b.convertedLeads !== a.convertedLeads) {
      return b.convertedLeads - a.convertedLeads;
    }
    if (b.totalLeadEvents !== a.totalLeadEvents) {
      return b.totalLeadEvents - a.totalLeadEvents;
    }
    return a.userName.localeCompare(b.userName);
  });
}

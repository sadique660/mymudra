'use client';

import type { PostponedLeadsReport } from '@/lib/types/reports';
import { formatISTDateDMY } from '@/lib/utils/timezone';
import { Download } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';

interface Props {
  data: PostponedLeadsReport;
  onExportVisual?: () => Promise<void>;
}

export function PostponedLeadsReportView({ data, onExportVisual }: Props) {
  const items = data.items || [];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Postponed Leads</div>
          <div className="text-3xl font-bold text-gray-900">{data.summary.totalPostponedLeads}</div>
        </div>
      </div>

      {/* Postponed Leads Table */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-gray-900">Postponed Leads</h3>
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status Updated At</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">
                    No postponed leads found for the selected period.
                  </td>
                </tr>
              ) : (
                items.map((row) => {
                  const clientName = [row.firstName, row.lastName]
                    .filter(Boolean)
                    .join(' ') || 'N/A';

                  const location = [row.city, row.state]
                    .filter(Boolean)
                    .join(', ') || '-';

                  return (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {clientName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {row.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>{row.sourceName || '-'}</div>
                        {row.sourceType && (
                          <div className="text-xs text-gray-500 mt-1">{row.sourceType}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {row.statusUpdatedAt
                          ? formatISTDateDMY(row.statusUpdatedAt)
                          : '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

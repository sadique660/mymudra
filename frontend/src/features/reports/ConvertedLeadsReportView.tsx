'use client';

import type { ConvertedLeadsReport } from '@/lib/types/reports';
import { formatISTDateDMY } from '@/lib/utils/timezone';
import { Download } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';

interface Props {
  data: ConvertedLeadsReport;
  onExportVisual?: () => Promise<void>;
}

export function ConvertedLeadsReportView({ data, onExportVisual }: Props) {
  const items = data.items || [];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Converted Leads</div>
          <div className="text-3xl font-bold text-gray-900">{data.summary.totalConvertedLeads}</div>
        </div>
      </div>

      {/* Converted Leads Table */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-gray-900">Converted Leads</h3>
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Converted By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Converted At</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No converted leads found for the selected period.
                  </td>
                </tr>
              ) : (
                items.map((lead) => {
                  const clientName = [lead.firstName, lead.lastName]
                    .filter(Boolean)
                    .join(' ') || 'N/A';

                  const location = [lead.city, lead.state]
                    .filter(Boolean)
                    .join(', ') || '-';

                  const sourceLabel = lead.sourceName || '-';

                  return (
                    <tr key={lead.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {clientName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>{lead.phone || '-'}</div>
                        <div className="text-xs text-gray-500">{lead.email || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>{sourceLabel}</div>
                        {lead.sourceType && (
                          <div className="text-xs text-gray-500 mt-1">{lead.sourceType}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {lead.convertedByName || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatISTDateDMY(lead.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.convertedAt ? formatISTDateDMY(lead.convertedAt) : '-'}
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

"use client";

import { useState, useEffect } from 'react';
import { Download, Calendar, RefreshCw } from 'lucide-react';
import { Button } from '../../shared/ui/button/Button';
import Link from 'next/link';
import { fieldVisitApi } from '../../shared/api/fieldVisit';
import type { DateFilter, ReportPeriod, FieldVisitReport, FieldVisitRecord } from '../../lib/types/fieldVisit';
import { formatISTDateDMY } from '@/lib/utils/timezone';

export function FieldVisitView() {
  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [report, setReport] = useState<FieldVisitReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Build date filter
  const buildFilter = (): DateFilter => {
    const filter: DateFilter = { period };
    if (period === 'custom' && dateFrom && dateTo) {
      filter.dateFrom = dateFrom;
      filter.dateTo = dateTo;
    }
    return filter;
  };

  // Fetch field visit report
  const fetchReport = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const filter = buildFilter();
      const data = await fieldVisitApi.getFieldVisitReport(filter);
      setReport(data);
    } catch (err) {
      setError('Failed to load field visit report. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Export report
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const filter = buildFilter();
      await fieldVisitApi.exportFieldVisitReport(filter);
    } catch (error) {
      console.error('Failed to export field visit report:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Fetch on mount and when filters change
  useEffect(() => {
    fetchReport();
  }, [period, dateFrom, dateTo]);

  const openImageModal = (imageUrl: string) => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000';
    console.log("imageUrl",imageUrl);
    // let fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${baseUrl}${imageUrl}`;
    let fullImageUrl = `https://api.mymudrajharkhand.org${imageUrl}`;
    // Handle legacy paths with duplicate uploads
    if (imageUrl.includes('/uploads/uploads/')) {
      fullImageUrl = `https://api.mymudrajharkhand.org${imageUrl.replace('/uploads/uploads/', '/uploads/')}`;
      
      // Ensure protocol if missing (for localhost cases)
      // if (!fullImageUrl.startsWith('https')) {
      //   fullImageUrl = `https://${fullImageUrl}`;
      // }
    }
    console.log("fullImageUrl",fullImageUrl);

    setSelectedImage(fullImageUrl);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Field Visit Report</h1>
          <p className="text-gray-600 mt-2">
            Track and manage field visits by agents
          </p>
        </div>

        <div className='flex gap-2'>
          <Button
            variant="outline"
            leftIcon={RefreshCw}
            onClick={fetchReport}
            disabled={isLoading}
          >
            Refresh
          </Button>
          <Button
            leftIcon={Download}
            onClick={handleExport}
            disabled={isExporting || isLoading || !report}
          >
            {isExporting ? 'Exporting...' : 'Export XLSX'}
          </Button>
        </div>
      </div>

      {/* Period Filters */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-2" />
          Time Period
        </label>
        <div className="flex flex-wrap gap-2 mb-4">
          {(['daily', 'weekly', '15days', 'monthly'] as ReportPeriod[]).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriod(p)}
              disabled={isLoading}
            >
              {p === '15days' ? '15 Days' : p.charAt(0).toUpperCase() + p.slice(1)}
            </Button>
          ))}
          <Button
            variant={period === 'custom' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriod('custom')}
            disabled={isLoading}
          >
            Custom Range
          </Button>
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-gray-600 mt-3">Loading field visit data...</p>
          </div>
        </div>
      ) : report ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Total Visits</div>
              <div className="text-3xl font-bold text-gray-900">{report.summary.totalVisits}</div>
            </div>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Completed</div>
              <div className="text-3xl font-bold text-green-600">{report.summary.completedVisits}</div>
            </div>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Pending</div>
              <div className="text-3xl font-bold text-yellow-600">{report.summary.pendingVisits}</div>
            </div>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Lost</div>
              <div className="text-3xl font-bold text-red-600">{report.summary.lostVisits}</div>
            </div>
          </div>

          {/* Field Visit Records Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Field Visit Records</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lead
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Visit Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remarks
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Image
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {report.records.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                        No field visit records found for this period.
                      </td>
                    </tr>
                  ) : (
                    report.records.map((record: FieldVisitRecord) => (
                      <tr key={record.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.agentName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                            {record.agentRole}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.leadName}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.visitedAt ? formatISTDateDMY(record.visitedAt) : 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          <div className="mb-1">{record.visitLocation || 'N/A'}</div>
                          {record.latitude && record.longitude && (
                            <Link
                              target="_blank"
                              href={`https://www.google.com/maps?q=${record.latitude},${record.longitude}`}
                              className='border border-blue-400 text-blue-400 font-semibold px-2 py-1 rounded inline-block'
                            >
                              View In Map
                            </Link>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className={`px-2 py-1 text-xs font-medium rounded ${record.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              record.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                record.status === 'LOST' ? 'bg-red-100 text-red-800' :
                                  'bg-gray-100 text-gray-800'
                            }`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{record.remarks || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {record.imageUrl ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openImageModal(record.imageUrl || '')}
                            >
                              View Image
                            </Button>
                          ) : (
                            <span className="text-gray-400">No Image</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* By Agent Statistics */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Field Visits by Agent</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Visits
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Completed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pending
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Lost
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {report.byAgent.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                        No agent summary data available for this period.
                      </td>
                    </tr>
                  ) : (
                    report.byAgent.map((agent: { agentId: string; agentName: string; role: string; totalVisits: number; completedVisits: number; pendingVisits: number; lostVisits: number; }) => (
                      <tr key={agent.agentId}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {agent.agentName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                            {agent.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {agent.totalVisits}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                          {agent.completedVisits}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600 font-medium">
                          {agent.pendingVisits}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                          {agent.lostVisits}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          No field visit data available
        </div>
      )}
      {isModalOpen && selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/80 bg-opacity-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg max-h-[90vh] max-w-[90vw] flex flex-col">
            <div className="flex-1 overflow-auto">
              <img 
                src={selectedImage} 
                alt="Field Visit Image" 
                className="max-h-[80vh] max-w-full mx-auto object-contain"
                crossOrigin="anonymous"
                onError={(e) => {
                  window.open(selectedImage, '_blank');
                  setIsModalOpen(false);
                }}
              />
            </div>
            <Button
              variant="outline"
              className="absolute top-2 right-2 bg-white"
              onClick={() => setIsModalOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { Download, Calendar, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { attendanceApi } from '@/shared/api/attendance';
import type { DateFilter, ReportPeriod, AttendanceReport } from '@/lib/types/attendance';
import Link from 'next/link';
import { formatISTDateDMY } from '@/lib/utils/timezone';

export function AttendanceView() {
    const [period, setPeriod] = useState<ReportPeriod>('monthly');
    const [dateFrom, setDateFrom] = useState<string>('');
    const [dateTo, setDateTo] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [report, setReport] = useState<AttendanceReport | null>(null);

    // Build date filter
    const buildFilter = (): DateFilter => {
        const filter: DateFilter = { period };
        if (period === 'custom' && dateFrom && dateTo) {
            filter.dateFrom = dateFrom;
            filter.dateTo = dateTo;
        }
        return filter;
    };

    // Fetch attendance report
    const fetchReport = async () => {
        setIsLoading(true);
        try {
            const filter = buildFilter();
            const data = await attendanceApi.getAttendanceReport(filter);
            setReport(data);
        } catch (error) {
            console.error('Failed to fetch attendance report:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Export report
    const handleExport = async () => {
        setIsExporting(true);
        try {
            const filter = buildFilter();
            await attendanceApi.exportAttendanceReport(filter);
        } catch (error) {
            console.error('Failed to export attendance report:', error);
        } finally {
            setIsExporting(false);
        }
    };

    // Fetch on mount and when filters change
    useEffect(() => {
        fetchReport();
    }, [period, dateFrom, dateTo]);

    const formatTimeAsStored = (value: string | null) => {
        if (!value) return 'N/A';
        try {
            // Backend may send an ISO timestamp that is already in local time
            // but suffixed with "Z" (UTC). Parsing with Date() would shift by
            // timezone (e.g. +5:30). To display the stored time, prefer the
            // raw HH:mm portion from the string.
            const raw = String(value);
            const match = raw.match(/T(\d{2}):(\d{2})/);
            if (match) {
                const hh = Number(match[1]);
                const mm = match[2];
                const hour12 = ((hh + 11) % 12) + 1;
                const suffix = hh >= 12 ? 'PM' : 'AM';
                return `${String(hour12).padStart(2, '0')}:${mm} ${suffix}`;
            }

            // Fallback: attempt to parse
            const d = new Date(raw);
            if (Number.isNaN(d.getTime())) return 'N/A';
            const hh = d.getHours();
            const mm = String(d.getMinutes()).padStart(2, '0');
            const hour12 = ((hh + 11) % 12) + 1;
            const suffix = hh >= 12 ? 'PM' : 'AM';
            return `${String(hour12).padStart(2, '0')}:${mm} ${suffix}`;
        } catch {
            return 'N/A';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Attendance Reports</h1>
                    <p className="text-gray-600 mt-2">
                        Track employee attendance, work hours, and presence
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
                        <p className="text-gray-600 mt-3">Loading attendance data...</p>
                    </div>
                </div>
            ) : report ? (
                <div className="space-y-6">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="text-sm text-gray-600 mb-1">Total Records</div>
                            <div className="text-3xl font-bold text-gray-900">{report.summary.totalRecords}</div>
                        </div>
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="text-sm text-gray-600 mb-1">Checked In</div>
                            <div className="text-3xl font-bold text-blue-600">{report.summary.checkedIn}</div>
                        </div>
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="text-sm text-gray-600 mb-1">Checked Out</div>
                            <div className="text-3xl font-bold text-green-600">{report.summary.checkedOut}</div>
                        </div>
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="text-sm text-gray-600 mb-1">Absent</div>
                            <div className="text-3xl font-bold text-red-600">{report.summary.absent}</div>
                        </div>
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <div className="text-sm text-gray-600 mb-1">Avg Work Hours</div>
                            <div className="text-3xl font-bold text-indigo-600">{report.summary.averageWorkHours.toFixed(1)}h</div>
                        </div>
                    </div>

                    {/* Attendance Records Table */}
                    <div className="bg-white rounded-lg border border-gray-200">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">Attendance Records</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Employee
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Check In
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Check Out
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Work Hours
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {report.records.map((record) => (
                                        <tr key={record.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {record.userName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                    {record.userRole}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatISTDateDMY(record.date)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {/* <div>{record.checkInLocation}</div> */}
                                                {record.checkInLat && record.checkInLng && (
                                                    <Link
                                                        target="_blank"
                                                        href={`https://www.google.com/maps?q=${record.checkInLat},${record.checkInLng}`}
                                                        className='border border-blue-400 text-blue-400 font-semibold px-2 py-1 rounded'
                                                    >
                                                        View In Map
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {/* <div>{record.checkOutLocation}</div> */}
                                                {record.checkOutLat && record.checkOutLng && (
                                                    <Link
                                                        target="_blank"
                                                        href={`https://www.google.com/maps?q=${record.checkOutLat},${record.checkOutLng}`}
                                                        className='border border-blue-400 text-blue-400 font-semibold px-2 py-1 rounded'
                                                    >
                                                        View In Map
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 py-1 text-xs font-medium rounded ${record.status === 'CHECKED_OUT' ? 'bg-green-100 text-green-800' :
                                                        record.status === 'CHECKED_IN' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-red-100 text-red-800'
                                                    }`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                                                <div className="space-y-1">
                                                    <div>
                                                        {record.workHours ? `${record.workHours.toFixed(1)}h` : 'N/A'}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Check In: {formatTimeAsStored(record.checkInTime)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Check Out: {formatTimeAsStored(record.checkOutTime)}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* By User Statistics */}
                    <div className="bg-white rounded-lg border border-gray-200">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">Attendance by User</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Employee
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Total Days
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Present
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Absent
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Avg Work Hours
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {report.byUser.map((user) => (
                                        <tr key={user.userId}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {user.userName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {user.totalDays}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                                                {user.presentDays}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                                                {user.absentDays}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">
                                                {user.averageWorkHours.toFixed(1)}h
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    No attendance data available
                </div>
            )}
        </div>
    );
}

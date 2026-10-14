'use client';

import { useState, useEffect } from 'react';
import { Download, Users, UserCheck, RefreshCw } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { reportsApi } from '@/shared/api/reports';
import { fieldVisitApi } from '@/shared/api/fieldVisit';
import type {
    DateFilter,
    ReportPeriod,
    ConversionRateReport,
    TelecallerActivityReport,
    ConvertedLeadsReport,
    DisbursalReport,
    PostponedLeadsReport,
} from '@/lib/types/reports';
import { ConversionRateReportView } from './ConversionRateReportView';
import { TelecallerReportView } from './TelecallerReportView';
import { ConvertedLeadsReportView } from './ConvertedLeadsReportView';
import { DisbursalReportView } from './DisbursalReportView';
import { PostponedLeadsReportView } from './PostponedLeadsReportView';
import { FieldVisitReportView } from './FieldVisitReportView';
import { EmployeePerformanceReportView } from './EmployeePerformanceReportView';
import type { FieldVisitReport } from '@/lib/types/fieldVisit';
import { fetchActivePartnerBanks, type PartnerBank } from '@/lib/api/partnerBanks';

type ReportTab = 'leads' | 'converted' | 'postponed' | 'telecaller' | 'disbursal' | 'fieldVisit' | 'performance';

export function ReportsView() {
    const [activeTab, setActiveTab] = useState<ReportTab>('leads');
    const [period, setPeriod] = useState<ReportPeriod>('monthly');
    const [dateFrom, setDateFrom] = useState<string>('');
    const [dateTo, setDateTo] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // Report data states
    const [conversionReport, setConversionReport] = useState<ConversionRateReport | null>(null);
    const [telecallerReport, setTelecallerReport] = useState<TelecallerActivityReport | null>(null);
    const [convertedLeadsReport, setConvertedLeadsReport] = useState<ConvertedLeadsReport | null>(null);
    const [disbursalReport, setDisbursalReport] = useState<DisbursalReport | null>(null);
    const [postponedReport, setPostponedReport] = useState<PostponedLeadsReport | null>(null);
    const [fieldVisitReport, setFieldVisitReport] = useState<FieldVisitReport | null>(null);

    // Partner bank filter (used by disbursal report)
    const [partnerBanks, setPartnerBanks] = useState<PartnerBank[]>([]);
    const [selectedBankId, setSelectedBankId] = useState<string>('');

    // Build date filter
    const buildFilter = (): DateFilter => {
        const filter: DateFilter = { period };
        if (period === 'custom' && dateFrom && dateTo) {
            filter.dateFrom = dateFrom;
            filter.dateTo = dateTo;
        }
        if (selectedBankId) {
            (filter as any).partnerBankId = selectedBankId;
        }
        return filter;
    };

    // Fetch reports based on active tab
    const fetchReports = async () => {
        setIsLoading(true);
        try {
            const filter = buildFilter();

            switch (activeTab) {
                case 'leads': {
                    const convData = await reportsApi.getConversionRateReport(filter);
                    setConversionReport(convData);
                    break;
                }
                case 'converted': {
                    const convLeadsData = await reportsApi.getConvertedLeadsReport(filter);
                    setConvertedLeadsReport(convLeadsData);
                    break;
                }
                case 'postponed': {
                    const postponedData = await reportsApi.getPostponedLeadsReport(filter);
                    setPostponedReport(postponedData);
                    break;
                }
                case 'telecaller': {
                    const teleData = await reportsApi.getTelecallerActivityReport(filter);
                    setTelecallerReport(teleData);
                    break;
                }
                case 'disbursal': {
                    const disbData = await reportsApi.getDisbursalReport(filter);
                    console.log('[reports:disbursal] request filter', {
                        period: filter.period,
                        dateFrom: filter.dateFrom,
                        dateTo: filter.dateTo,
                        partnerBankId: (filter as any).partnerBankId || null,
                    });
                    console.log('[reports:disbursal] response summary', disbData?.summary);
                    const probeLoseNo = '170497714';
                    const probeRow = (disbData?.items || []).find((row) => String(row.loseNo || '') === probeLoseNo);
                    console.log('[reports:disbursal] probe row', probeLoseNo, probeRow || null);
                    setDisbursalReport(disbData);
                    break;
                }
                case 'fieldVisit': {
                    const fvData = await fieldVisitApi.getFieldVisitReport(filter);
                    setFieldVisitReport(fvData);
                    break;
                }
                case 'performance': {
                    const [teleData, fvData, convLeadsData] = await Promise.all([
                        reportsApi.getTelecallerActivityReport(filter),
                        fieldVisitApi.getFieldVisitReport(filter),
                        reportsApi.getConvertedLeadsReport(filter),
                    ]);
                    setTelecallerReport(teleData);
                    setFieldVisitReport(fvData);
                    setConvertedLeadsReport(convLeadsData);
                    break;
                }
            }
        } catch (error) {
            console.error('Failed to fetch report:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Load active partner banks once for disbursal filter
    useEffect(() => {
        const loadBanks = async () => {
            try {
                const banks = await fetchActivePartnerBanks();
                setPartnerBanks(banks);
            } catch (error) {
                console.error('Failed to load partner banks for reports:', error);
            }
        };

        loadBanks();
    }, []);

    // Export current report
    const handleExport = async () => {
        setIsExporting(true);
        try {
            const filter = buildFilter();

            switch (activeTab) {
                case 'leads':
                    await reportsApi.exportConversionRateReport(filter);
                    break;
                case 'converted':
                    await reportsApi.exportConvertedLeadsReport(filter);
                    break;
                case 'postponed':
                    await reportsApi.exportPostponedLeadsReport(filter);
                    break;
                case 'telecaller':
                    await reportsApi.exportTelecallerActivityReport(filter);
                    break;
                case 'disbursal':
                    await reportsApi.exportDisbursalReport(filter);
                    break;
                case 'fieldVisit':
                    await fieldVisitApi.exportFieldVisitReport(filter);
                    break;
                case 'performance':
                    // No dedicated export for performance; skip.
                    break;
            }
        } catch (error) {
            console.error('Failed to export report:', error);
        } finally {
            setIsExporting(false);
        }
    };

    // Fetch on mount and when filters/tab/bank change
    useEffect(() => {
        fetchReports();
    }, [activeTab, period, dateFrom, dateTo, selectedBankId]);

    const tabs = [
        { id: 'leads' as ReportTab, label: 'Leads Report', icon: Users },
        { id: 'converted' as ReportTab, label: 'Converted Leads Report', icon: UserCheck },
        { id: 'postponed' as ReportTab, label: 'Postponed Leads Report', icon: Users },
        { id: 'telecaller' as ReportTab, label: 'Telecaller Activity Report', icon: UserCheck },
        { id: 'disbursal' as ReportTab, label: 'Disbursal Report', icon: UserCheck },
        { id: 'fieldVisit' as ReportTab, label: 'Field Visit Report', icon: Users },
        { id: 'performance' as ReportTab, label: 'Employee Performance Report', icon: UserCheck },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-600 mt-2">
                        Comprehensive insights into your leads, conversions, and team performance
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        leftIcon={RefreshCw}
                        onClick={fetchReports}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Download}
                        onClick={handleExport}
                        disabled={isExporting || isLoading}
                    >
                        {isExporting ? 'Exporting...' : 'Export XLSX'}
                    </Button>
                </div>
            </div>

            {/* Period Filters */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-3">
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

                {/* Partner Bank Filter - Disbursal tab only */}
                {activeTab === 'disbursal' && (
                    <div className="mt-4 max-w-sm">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Filter by Partner Bank
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={selectedBankId}
                            onChange={(e) => setSelectedBankId(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="">All Banks</option>
                            {partnerBanks.map((bank) => (
                                <option key={bank.id} value={bank.id}>
                                    {bank.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex flex-wrap gap-x-8 gap-y-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap
                                    ${activeTab === tab.id
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                                `}
                            >
                                <Icon className="w-5 h-5 mr-2" />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        <p className="text-gray-600 mt-3">Loading report...</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Leads Report (based on conversion-rate data) */}
                    {activeTab === 'leads' && conversionReport && (
                        <ConversionRateReportView
                            data={conversionReport}
                            onExportVisual={() => reportsApi.exportConversionRateReportVisual(buildFilter())}
                        />
                    )}

                    {/* Converted Leads Report */}
                    {activeTab === 'converted' && convertedLeadsReport && (
                        <ConvertedLeadsReportView
                            data={convertedLeadsReport}
                            onExportVisual={() => reportsApi.exportConvertedLeadsReportVisual(buildFilter())}
                        />
                    )}

                    {/* Postponed Leads Report */}
                    {activeTab === 'postponed' && postponedReport && (
                        <PostponedLeadsReportView
                            data={postponedReport}
                            onExportVisual={() => reportsApi.exportPostponedLeadsReportVisual(buildFilter())}
                        />
                    )}

                    {/* Telecaller Activity Report */}
                    {activeTab === 'telecaller' && telecallerReport && (
                        <TelecallerReportView
                            data={telecallerReport}
                            onExportVisual={() => reportsApi.exportTelecallerActivityReportVisual(buildFilter())}
                        />
                    )}

                    {/* Disbursal Report */}
                    {activeTab === 'disbursal' && disbursalReport && (
                        <DisbursalReportView
                            data={disbursalReport}
                            onExportVisual={() => reportsApi.exportDisbursalReportVisual(buildFilter())}
                        />
                    )}

                    {/* Field Visit Report */}
                    {activeTab === 'fieldVisit' && fieldVisitReport && (
                        <FieldVisitReportView data={fieldVisitReport} />
                    )}

                    {/* Employee Performance Report */}
                    {activeTab === 'performance' && (
                        <EmployeePerformanceReportView
                            telecaller={telecallerReport}
                            fieldVisits={fieldVisitReport}
                            converted={convertedLeadsReport}
                        />
                    )}
                </div>
            )}
        </div>
    );
}
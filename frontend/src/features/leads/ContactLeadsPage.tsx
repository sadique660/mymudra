'use client';

import { useState, useEffect, useCallback } from 'react';
import { Globe, Search, Download, ChevronLeft, ChevronRight, Loader2, AlertCircle, Users } from 'lucide-react';
import ExcelJS from 'exceljs';
import {
    fetchContactFormLeads,
    exportAllContactFormLeads,
    type ContactFormLead,
    type ContactFormLeadsResponse,
} from '@/lib/api/leads';

const PAGE_LIMIT = 20;

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function ContactLeadsPage() {
    const [data, setData] = useState<ContactFormLeadsResponse | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadLeads = useCallback(async (page: number, searchQuery: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetchContactFormLeads({
                page,
                limit: PAGE_LIMIT,
                search: searchQuery || undefined,
            });
            setData(result);
        } catch (err: any) {
            setError(err?.response?.data?.message || err?.message || 'Failed to load contact form leads');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLeads(currentPage, search);
    }, [currentPage, search, loadLeads]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
        setSearch(searchInput);
    };

    const handleSearchClear = () => {
        setSearchInput('');
        setSearch('');
        setCurrentPage(1);
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const allLeads = await exportAllContactFormLeads();

            const workbook = new ExcelJS.Workbook();
            workbook.creator = 'Multico Financial Services Admin';
            workbook.created = new Date();

            const worksheet = workbook.addWorksheet('Contact Form Leads');

            // Columns matching lead upload template â€” no timestamp
            worksheet.columns = [
                { header: 'firstName', key: 'firstName', width: 18 },
                { header: 'lastName', key: 'lastName', width: 18 },
                { header: 'email', key: 'email', width: 28 },
                { header: 'phone', key: 'phone', width: 15 },
                { header: 'address', key: 'address', width: 38 },
                { header: 'city', key: 'city', width: 15 },
                { header: 'state', key: 'state', width: 15 },
                { header: 'pincode', key: 'pincode', width: 12 },
                { header: 'sourceType', key: 'sourceType', width: 14 },
            ];

            // Style header row
            const headerRow = worksheet.getRow(1);
            headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            headerRow.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF1E40AF' },
            };
            headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
            headerRow.height = 20;

            // Add data rows â€” 9 columns, no timestamp
            allLeads.forEach((lead) => {
                worksheet.addRow({
                    firstName: lead.firstName || '',
                    lastName: lead.lastName || '',
                    email: lead.email || '',
                    phone: lead.phone || '',
                    address: lead.address || '',
                    city: lead.city || '',
                    state: lead.state || '',
                    pincode: lead.pincode || '',
                    sourceType: 'WEBSITE',
                });
            });

            // Freeze header row
            worksheet.views = [{ state: 'frozen', ySplit: 1 }];

            // Apply alternating row colours
            for (let r = 2; r <= allLeads.length + 1; r++) {
                const row = worksheet.getRow(r);
                row.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: r % 2 === 0 ? 'FFF0F9FF' : 'FFFFFFFF' },
                };
            }

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            const dateStr = new Date().toISOString().slice(0, 10);
            link.download = `contact_form_leads_${dateStr}.xlsx`;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (err: any) {
            alert(err?.message || 'Export failed. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const totalPages = data?.totalPages ?? 1;
    const total = data?.total ?? 0;
    const leads = data?.items ?? [];

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <Globe className="w-6 h-6 text-blue-700" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Contact Form Leads</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Leads submitted through the public contact-us form
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleExport}
                    disabled={isExporting || total === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {isExporting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Download className="w-4 h-4" />
                    )}
                    {isExporting ? 'Exportingâ€¦' : `Export All as XLSX (${total})`}
                </button>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Submissions</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{total.toLocaleString()}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Current Page</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{currentPage} <span className="text-base font-normal text-gray-400">/ {totalPages}</span></p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Per Page</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{PAGE_LIMIT}</p>
                </div>
            </div>

            {/* Search bar */}
            <form onSubmit={handleSearchSubmit} className="flex gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, phone or emailâ€¦"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                </div>
                <button
                    type="submit"
                    className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Search
                </button>
                {(search || searchInput) && (
                    <button
                        type="button"
                        onClick={handleSearchClear}
                        className="px-4 py-2.5 border border-gray-300 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Clear
                    </button>
                )}
            </form>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                    <div>
                        <p className="text-sm font-medium text-red-800">Failed to load leads</p>
                        <p className="text-sm text-red-600 mt-1">{error}</p>
                    </div>
                    <button
                        onClick={() => loadLeads(currentPage, search)}
                        className="ml-auto text-sm text-red-600 underline hover:text-red-800"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-10">#</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Address</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">City</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">State</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Pincode</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Submitted</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-16 text-center">
                                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
                                        <p className="text-sm text-gray-400 mt-3">Loading leadsâ€¦</p>
                                    </td>
                                </tr>
                            ) : leads.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-16 text-center">
                                        <Users className="w-10 h-10 text-gray-300 mx-auto" />
                                        <p className="text-sm text-gray-400 mt-3">
                                            {search ? 'No leads match your search.' : 'No contact form submissions yet.'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                leads.map((lead, idx) => {
                                    const rowNum = (currentPage - 1) * PAGE_LIMIT + idx + 1;
                                    return (
                                        <tr
                                            key={lead.id}
                                            className="border-b border-gray-100 hover:bg-blue-50/40 transition-colors"
                                        >
                                            <td className="px-4 py-3 text-gray-400 tabular-nums">{rowNum}</td>
                                            <td className="px-4 py-3">
                                                <span className="font-medium text-gray-900">
                                                    {lead.firstName} {lead.lastName || ''}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">
                                                {lead.email ? (
                                                    <a href={`mailto:${lead.email}`} className="hover:text-blue-600 hover:underline">
                                                        {lead.email}
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-300">â€”</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <a href={`tel:${lead.phone}`} className="text-blue-700 font-medium hover:underline">
                                                    {lead.phone}
                                                </a>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 max-w-[220px] truncate" title={lead.address}>{lead.address}</td>
                                            <td className="px-4 py-3 text-gray-700">{lead.city}</td>
                                            <td className="px-4 py-3 text-gray-600">{lead.state || <span className="text-gray-300">â€”</span>}</td>
                                            <td className="px-4 py-3 text-gray-600">{lead.pincode || <span className="text-gray-300">â€”</span>}</td>
                                            <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                                                {formatDate(lead.createdAt)}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination footer */}
                {!isLoading && totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
                        <p className="text-sm text-gray-500">
                            Showing <span className="font-medium text-gray-700">{(currentPage - 1) * PAGE_LIMIT + 1}</span>â€“
                            <span className="font-medium text-gray-700">{Math.min(currentPage * PAGE_LIMIT, total)}</span>{' '}
                            of <span className="font-medium text-gray-700">{total}</span> results
                        </p>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-1.5 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            {/* Page number pills */}
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                                .reduce<(number | 'ellipsis')[]>((acc, p, i, arr) => {
                                    if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('ellipsis');
                                    acc.push(p);
                                    return acc;
                                }, [])
                                .map((p, i) =>
                                    p === 'ellipsis' ? (
                                        <span key={`ellipsis-${i}`} className="px-1 text-gray-400 text-sm">â€¦</span>
                                    ) : (
                                        <button
                                            key={p}
                                            onClick={() => setCurrentPage(p as number)}
                                            className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${p === currentPage
                                                ? 'bg-blue-600 text-white'
                                                : 'border border-gray-300 text-gray-600 hover:bg-gray-100'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    )
                                )}

                            <button
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-1.5 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Export info note */}
            <p className="text-xs text-gray-400 text-center">
                Export includes all {total.toLocaleString()} submissions in a format compatible with the Lead Upload template.
                Duplicate leads are automatically skipped on upload.
            </p>
        </div>
    );
}

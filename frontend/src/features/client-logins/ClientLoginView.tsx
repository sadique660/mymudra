'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, FileText, Plus, RefreshCw, Search } from "lucide-react";
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { ConvertedLeadsTab } from './ConvertedLeadsTab';
import { ClientLoginsTab } from './ClientLoginsTab';
import { api } from '@/shared/api/api';
import { ClientLogin, ConvertedLead } from '@/lib/types/clientLogin';

interface ApiResponse<T> {
  items?: T[];
  pagination?: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
}

interface ApiError {
  response?: {
    data?: any;
  };
}

export function ClientLoginView() {
    const [viewMode, setViewMode] = useState<'converted' | 'logins' | 'rejected' | 'clientRejected'>('converted');
    const [convertedLeads, setConvertedLeads] = useState<ConvertedLead[]>([]);
    const [clientLogins, setClientLogins] = useState<ClientLogin[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Pagination and search state for Converted Leads
    const [leadsPage, setLeadsPage] = useState(1);
    const [leadsSearch, setLeadsSearch] = useState('');
    const [leadsPagination, setLeadsPagination] = useState<ApiResponse<ConvertedLead>['pagination']>();
    
    // Pagination and search state for Client Logins
    const [loginsPage, setLoginsPage] = useState(1);
    const [loginsSearch, setLoginsSearch] = useState('');
    const [loginsPagination, setLoginsPagination] = useState<ApiResponse<ClientLogin>['pagination']>();
    
    const pageSize = 20;

    const loadConvertedLeads = async (page: number = leadsPage, search: string = leadsSearch) => {
        setIsLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            params.append('page', page.toString());
            params.append('pageSize', pageSize.toString());
            if (search) params.append('search', search);
            
            const convertedRes = await api.get<ApiResponse<ConvertedLead>>(
                `/client-logins/converted-leads?${params.toString()}`
            );
            
            setConvertedLeads(convertedRes.data.items || []);
            setLeadsPagination(convertedRes.data.pagination);
        } catch (err: unknown) {
            const error = err as Error & ApiError;
            console.error('API Error:', error);
            const status = (error as any)?.response?.status;
            if (status === 429) {
                setError('Too many requests while loading converted leads. Please wait a few seconds and try again.');
            } else {
                setError('Failed to load converted leads. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const loadClientLogins = async (
        page: number = loginsPage,
        search: string = loginsSearch,
        status?: 'REJECTED' | 'CLIENT_REJECTED'
    ) => {
        setIsLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            params.append('page', page.toString());
            params.append('pageSize', pageSize.toString());
            if (search) params.append('search', search);
            if (status) params.append('status', status);

            const loginsRes = await api.get<ApiResponse<ClientLogin>>(`/client-logins?${params.toString()}`);
            
            const clientLogins = (loginsRes.data?.items || 
                                (Array.isArray(loginsRes.data) ? loginsRes.data : [])) as ClientLogin[];
            
            setClientLogins(clientLogins);
            setLoginsPagination(loginsRes.data.pagination);
        } catch (err: unknown) {
            const error = err as Error & ApiError;
            console.error('API Error:', error);
            const status = (error as any)?.response?.status;
            if (status === 429) {
                setError('Too many requests while loading client logins. Please wait a few seconds and try again.');
            } else {
                setError('Failed to load client logins. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const loadData = async () => {
        if (viewMode === 'converted') {
            await loadConvertedLeads();
        } else if (viewMode === 'logins') {
            await loadClientLogins();
        } else if (viewMode === 'rejected') {
            // Bank rejected view - fetch only REJECTED status from backend
            await loadClientLogins(undefined, undefined, 'REJECTED');
        } else if (viewMode === 'clientRejected') {
            // Client rejected view - fetch only CLIENT_REJECTED status from backend
            await loadClientLogins(undefined, undefined, 'CLIENT_REJECTED');
        }
    };

    // Initial load and page changes (not tied directly to search text)
    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [viewMode, leadsPage, loginsPage]);

    // Debounced search for converted leads (1000ms)
    useEffect(() => {
        if (viewMode !== 'converted') return;
        const handler = setTimeout(() => {
            // Always search from first page when query changes
            loadConvertedLeads(1, leadsSearch);
        }, 1000);
        return () => clearTimeout(handler);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [viewMode, leadsSearch]);

    // Debounced search for client logins (1000ms) - applies to both normal and rejected views
    useEffect(() => {
        if (viewMode !== 'logins' && viewMode !== 'rejected' && viewMode !== 'clientRejected') return;
        const handler = setTimeout(() => {
            if (viewMode === 'rejected') {
                loadClientLogins(1, loginsSearch, 'REJECTED');
            } else if (viewMode === 'clientRejected') {
                loadClientLogins(1, loginsSearch, 'CLIENT_REJECTED');
            } else {
                loadClientLogins(1, loginsSearch);
            }
        }, 1000);
        return () => clearTimeout(handler);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [viewMode, loginsSearch]);

    const handleLeadsSearchChange = (value: string) => {
        setLeadsSearch(value);
        setLeadsPage(1); // Reset to first page on search
    };

    const handleLoginsSearchChange = (value: string) => {
        setLoginsSearch(value);
        setLoginsPage(1); // Reset to first page on search
    };

    const handleViewModeChange = (mode: 'converted' | 'logins' | 'rejected' | 'clientRejected') => {
        setViewMode(mode);
        setError(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Client Login Management</h1>
                    <p className="text-gray-600 mt-2">
                        Onboard clients from converted leads and manage their loan details
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        leftIcon={RefreshCw}
                        onClick={loadData}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                </div>
            </div>

            {/* View Mode Toggle */}
            <div className="bg-white rounded-lg border border-gray-200 p-1 inline-flex">
                <Button
                    variant={viewMode === 'converted' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={CheckCircle2}
                    onClick={() => handleViewModeChange('converted')}
                    className="px-4"
                >
                    Converted Leads ({leadsPagination?.totalCount || convertedLeads.length})
                </Button>
                <Button
                    variant={viewMode === 'logins' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={FileText}
                    onClick={() => handleViewModeChange('logins')}
                    className="px-4"
                >
                    Client Logins ({
                        loginsPagination?.totalCount ||
                        clientLogins.filter(l => l.status !== 'REJECTED' && l.status !== 'CLIENT_REJECTED').length
                    })
                </Button>
                <Button
                    variant={viewMode === 'rejected' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={FileText}
                    onClick={() => handleViewModeChange('rejected')}
                    className="px-4"
                >
                    Bank Rejected Client Logins
                </Button>
                <Button
                    variant={viewMode === 'clientRejected' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={FileText}
                    onClick={() => handleViewModeChange('clientRejected')}
                    className="px-4"
                >
                    Client Rejected Logins
                </Button>
            </div>

            {/* Search Bar */}
            <div className="flex gap-4 items-center">
                {viewMode === 'converted' ? (
                    <div className="flex-1 max-w-lg flex items-center gap-3">
                        <Input
                            placeholder="Search by name, phone, or email..."
                            value={leadsSearch}
                            onChange={(e) => handleLeadsSearchChange(e.target.value)}
                            leftIcon={Search}
                        />
                        {isLoading && leadsSearch.trim() && (
                            <span className="text-xs text-gray-500">Searching...</span>
                        )}
                    </div>
                ) : (
                    <div className="flex-1 max-w-lg flex items-center gap-3">
                        <Input
                            placeholder={
                                viewMode === 'rejected'
                                    ? 'Search bank rejected by client name, bank, or lose no...'
                                    : viewMode === 'clientRejected'
                                    ? 'Search client rejected by client name, bank, or lose no...'
                                    : 'Search by client name, bank, or lose no...'
                            }
                            value={loginsSearch}
                            onChange={(e) => handleLoginsSearchChange(e.target.value)}
                            leftIcon={Search}
                        />
                        {isLoading && loginsSearch.trim() && (
                            <span className="text-xs text-gray-500">Searching...</span>
                        )}
                    </div>
                )}
            </div>

            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Loading State */}
            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
                    <span className="ml-3 text-gray-600">Loading data...</span>
                </div>
            ) : (
                <>
                    {viewMode === 'converted' && (
                        <>
                            <ConvertedLeadsTab
                                leads={convertedLeads}
                                onRefresh={loadData}
                            />
                            {leadsPagination && leadsPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-600">
                                        Showing {((leadsPagination.page - 1) * leadsPagination.pageSize) + 1} to {Math.min(leadsPagination.page * leadsPagination.pageSize, leadsPagination.totalCount)} of {leadsPagination.totalCount} leads
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLeadsPage(p => Math.max(1, p - 1))}
                                            disabled={leadsPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(5, leadsPagination.totalPages) }, (_, i) => {
                                                const pageNum = i + 1;
                                                return (
                                                    <Button
                                                        key={pageNum}
                                                        variant={leadsPage === pageNum ? 'default' : 'outline'}
                                                        size="sm"
                                                        onClick={() => setLeadsPage(pageNum)}
                                                    >
                                                        {pageNum}
                                                    </Button>
                                                );
                                            })}
                                            {leadsPagination.totalPages > 5 && (
                                                <span className="px-2 text-gray-400">...</span>
                                            )}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLeadsPage(p => Math.min(leadsPagination.totalPages, p + 1))}
                                            disabled={leadsPage === leadsPagination.totalPages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {viewMode === 'clientRejected' && (
                        <>
                            <ClientLoginsTab
                                clientLogins={clientLogins}
                                onRefresh={loadData}
                                mode="clientRejected"
                            />
                            {loginsPagination && loginsPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-600">
                                        Showing {((loginsPagination.page - 1) * loginsPagination.pageSize) + 1} to{' '}
                                        {Math.min(
                                            loginsPagination.page * loginsPagination.pageSize,
                                            loginsPagination.totalCount,
                                        )}{' '}
                                        of {loginsPagination.totalCount} client rejected logins
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLoginsPage((p) => Math.max(1, p - 1))}
                                            disabled={loginsPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1">
                                            {Array.from(
                                                { length: Math.min(5, loginsPagination.totalPages) },
                                                (_, i) => {
                                                    const pageNum = i + 1;
                                                    return (
                                                        <Button
                                                            key={pageNum}
                                                            variant={loginsPage === pageNum ? 'default' : 'outline'}
                                                            size="sm"
                                                            onClick={() => setLoginsPage(pageNum)}
                                                        >
                                                            {pageNum}
                                                        </Button>
                                                    );
                                                },
                                            )}
                                            {loginsPagination.totalPages > 5 && (
                                                <span className="px-2 text-gray-400">...</span>
                                            )}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setLoginsPage((p) =>
                                                    Math.min(loginsPagination.totalPages, p + 1),
                                                )
                                            }
                                            disabled={loginsPage === loginsPagination.totalPages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {viewMode === 'logins' && (
                        <>
                            <ClientLoginsTab
                                clientLogins={clientLogins.filter(
                                    (login) => login.status !== 'REJECTED' && login.status !== 'CLIENT_REJECTED',
                                )}
                                onRefresh={loadData}
                            />
                            {loginsPagination && loginsPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-600">
                                        Showing {((loginsPagination.page - 1) * loginsPagination.pageSize) + 1} to {Math.min(loginsPagination.page * loginsPagination.pageSize, loginsPagination.totalCount)} of {loginsPagination.totalCount} logins
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLoginsPage(p => Math.max(1, p - 1))}
                                            disabled={loginsPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(5, loginsPagination.totalPages) }, (_, i) => {
                                                const pageNum = i + 1;
                                                return (
                                                    <Button
                                                        key={pageNum}
                                                        variant={loginsPage === pageNum ? 'default' : 'outline'}
                                                        size="sm"
                                                        onClick={() => setLoginsPage(pageNum)}
                                                    >
                                                        {pageNum}
                                                    </Button>
                                                );
                                            })}
                                            {loginsPagination.totalPages > 5 && (
                                                <span className="px-2 text-gray-400">...</span>
                                            )}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLoginsPage(p => Math.min(loginsPagination.totalPages, p + 1))}
                                            disabled={loginsPage === loginsPagination.totalPages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {viewMode === 'rejected' && (
                        <>
                            <ClientLoginsTab
                                clientLogins={clientLogins}
                                onRefresh={loadData}
                                mode="rejected"
                            />
                            {loginsPagination && loginsPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between mt-6">
                                    <div className="text-sm text-gray-600">
                                        Showing {((loginsPagination.page - 1) * loginsPagination.pageSize) + 1} to {Math.min(loginsPagination.page * loginsPagination.pageSize, loginsPagination.totalCount)} of {loginsPagination.totalCount} rejected logins
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLoginsPage(p => Math.max(1, p - 1))}
                                            disabled={loginsPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(5, loginsPagination.totalPages) }, (_, i) => {
                                                const pageNum = i + 1;
                                                return (
                                                    <Button
                                                        key={pageNum}
                                                        variant={loginsPage === pageNum ? 'default' : 'outline'}
                                                        size="sm"
                                                        onClick={() => setLoginsPage(pageNum)}
                                                    >
                                                        {pageNum}
                                                    </Button>
                                                );
                                            })}
                                            {loginsPagination.totalPages > 5 && (
                                                <span className="px-2 text-gray-400">...</span>
                                            )}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setLoginsPage(p => Math.min(loginsPagination.totalPages, p + 1))}
                                            disabled={loginsPage === loginsPagination.totalPages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { Lead, LeadFilters as LeadFiltersType, LeadStatus } from '@/lib/types/leads';
import { Input } from '@/shared/ui/input/Input';
import { Button } from '@/shared/ui/button/Button';

interface LeadFiltersProps {
    leads: Lead[];
    onFilterChange: (filteredLeads: Lead[]) => void;
    showOwnerRoleFilter?: boolean;
}

export function LeadFilters({ leads, onFilterChange, showOwnerRoleFilter = false }: LeadFiltersProps) {
    const [filters, setFilters] = useState<LeadFiltersType>({
        search: '',
        status: null,
        ownerRole: null,
        sourceType: null,
    });

    const [showAdvanced, setShowAdvanced] = useState(false);

    useEffect(() => {
        const filtered = leads.filter(lead => {
            // Search filter - search across name, email, phone
            if (filters.search) {
                const searchLower = filters.search.toLowerCase();
                const fullName = `${lead.firstName || ''} ${lead.lastName || ''}`.toLowerCase();
                const email = (lead.email || '').toLowerCase();
                const phone = (lead.phone || '').toLowerCase();
                
                if (!fullName.includes(searchLower) && 
                    !email.includes(searchLower) && 
                    !phone.includes(searchLower)) {
                    return false;
                }
            }

            // Status filter
            if (filters.status !== null && lead.status !== filters.status) return false;

            // Source filter
            if (filters.sourceType !== null && lead.sourceType !== filters.sourceType) return false;

            // Owner role filter
            if (showOwnerRoleFilter && filters.ownerRole) {
                if (!lead.currentOwner?.role?.name || lead.currentOwner.role.name !== filters.ownerRole) {
                    return false;
                }
            }

            return true;
        });

        onFilterChange(filtered);
    }, [filters, leads, onFilterChange, showOwnerRoleFilter]);

    const clearFilters = () => {
        setFilters({
            search: '',
            status: null,
            ownerRole: null,
            sourceType: null,
        });
    };

    const hasActiveFilters = Object.values(filters).some(
        value => value !== null && value !== ''
    );

    // Get unique sources from leads
    const uniqueSources = Array.from(new Set(leads.map(l => l.sourceType).filter(Boolean)));

    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
            {/* Basic Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <Input
                        leftIcon={Search}
                        placeholder="Search leads by name..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    />
                </div>

                <Button
                    variant="outline"
                    leftIcon={Filter}
                    onClick={() => setShowAdvanced(!showAdvanced)}
                >
                    Filters {hasActiveFilters && '•'}
                </Button>

                {hasActiveFilters && (
                    <Button variant="ghost" onClick={clearFilters}>
                        Clear
                    </Button>
                )}
            </div>

            {/* Advanced Filters */}
            {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={filters.status || ''}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                status: e.target.value as LeadStatus || null
                            }))}
                        >
                            <option value="">All Statuses</option>
                            <option value="NEW">New</option>
                            <option value="CONTACTED">Contacted</option>
                            <option value="FOLLOW_UP">Follow Up</option>
                            <option value="POSTPONED">Postponed</option>
                            <option value="ASSIGNED_TO_SENIOR">Senior Call</option>
                            <option value="ASSIGNED_TO_FIELD">Field Agent</option>
                            <option value="VISIT_SCHEDULED">Visit Scheduled</option>
                            <option value="VISITED">Visited</option>
                            <option value="CONVERTED">Converted</option>
                            <option value="LOST">Lost</option>
                            <option value="INVALID">Invalid</option>
                        </select>
                    </div>

                    {uniqueSources.length > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Source
                            </label>
                            <select
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={filters.sourceType || ''}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    sourceType: e.target.value || null
                                }))}
                            >
                                <option value="">All Sources</option>
                                {uniqueSources.map(source => (
                                    <option key={source} value={source || ''}>{source}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {showOwnerRoleFilter && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Lead Owner
                            </label>
                            <select
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={filters.ownerRole || ''}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    ownerRole: e.target.value || null
                                }))}
                            >
                                <option value="">All Owners</option>
                                <option value="TELECALLER">Telecaller</option>
                                <option value="SENIOR">Senior</option>
                                <option value="FIELD_AGENT">Field Agent</option>
                            </select>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
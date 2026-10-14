'use client';

import { useState, useEffect } from 'react';
import { Lead } from '@/lib/types/leads';
import { LeadFilters } from '@/features/leads/LeadFilters';
import { LeadsTable } from '@/features/leads/LeadsTable';

interface AssignedLeadsProps {
    leads: Lead[];
}

export function AssignedLeads({ leads }: AssignedLeadsProps) {
    const [filteredLeads, setFilteredLeads] = useState<Lead[]>(leads);

    useEffect(() => {
        setFilteredLeads(leads);
    }, [leads]);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                    {filteredLeads.length} assigned leads
                </div>
            </div>

            {/* Filters */}
            <LeadFilters
                leads={leads}
                onFilterChange={setFilteredLeads}
                showOwnerRoleFilter={true}
            />

            {/* Leads Table */}
            <LeadsTable
                leads={filteredLeads}
                showOwnerInfo={true}
            />
        </div>
    );
}
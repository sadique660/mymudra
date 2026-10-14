'use client';

import { useState, useEffect } from 'react';
import { Users, Hash } from 'lucide-react';
import { Lead } from '@/lib/types/leads';
import { Button } from '@/shared/ui/button/Button';
import { LeadFilters } from '@/features/leads/LeadFilters';
import { LeadsTable } from '@/features/leads/LeadsTable';
import { AssignLeadsModal } from '@/features/leads/AssignLeadsModal';

interface UnassignedLeadsProps {
    leads: Lead[];
    onRefresh?: () => void;
}

export function UnassignedLeads({ leads, onRefresh }: UnassignedLeadsProps) {
    const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [filteredLeads, setFilteredLeads] = useState<Lead[]>(leads);
    const [selectCount, setSelectCount] = useState<string>('');

    useEffect(() => {
        setFilteredLeads(leads);
    }, [leads]);

    const toggleLeadSelection = (leadId: string) => {
        setSelectedLeads(prev =>
            prev.includes(leadId)
                ? prev.filter(id => id !== leadId)
                : [...prev, leadId]
        );
    };

    const selectLeadsByCount = () => {
        const count = parseInt(selectCount);
        if (isNaN(count) || count <= 0) return;
        
        const leadsToSelect = filteredLeads.slice(0, Math.min(count, filteredLeads.length));
        setSelectedLeads(leadsToSelect.map(lead => lead.id));
    };

    const clearSelection = () => {
        setSelectedLeads([]);
        setSelectCount('');
    };

    const handleAssignSuccess = () => {
        setSelectedLeads([]);
        setIsAssignModalOpen(false);
        onRefresh?.();
    };

    const handleAssign = (leadId: string) => {
        setSelectedLeads([leadId]);
        setIsAssignModalOpen(true);
    };

    return (
        <div className="space-y-4">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                    {/* Count-based selection */}
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="number"
                                min="1"
                                max={filteredLeads.length}
                                value={selectCount}
                                onChange={(e) => setSelectCount(e.target.value)}
                                placeholder="Count"
                                className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-28"
                            />
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={selectLeadsByCount}
                            disabled={!selectCount || parseInt(selectCount) <= 0}
                        >
                            Select {selectCount || 'X'} Leads
                        </Button>
                    </div>

                    {selectedLeads.length > 0 && (
                        <>
                            <Button
                                variant="default"
                                leftIcon={Users}
                                onClick={() => setIsAssignModalOpen(true)}
                            >
                                Assign Selected ({selectedLeads.length})
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearSelection}
                            >
                                Clear Selection
                            </Button>
                        </>
                    )}
                </div>

                <div className="text-sm text-gray-600">
                    {filteredLeads.length} unassigned leads
                </div>
            </div>

            {/* Filters */}
            <LeadFilters
                leads={leads}
                onFilterChange={setFilteredLeads}
            />

            {/* Leads Table */}
            <LeadsTable
                leads={filteredLeads}
                selectedLeads={selectedLeads}
                onSelectLead={toggleLeadSelection}
                showCheckbox={true}
                showAssignButton={true}
                onAssign={handleAssign}
            />

            {/* Modals */}
            <AssignLeadsModal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                leadIds={selectedLeads}
                onSuccess={handleAssignSuccess}
            />
        </div>
    );
}
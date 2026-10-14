"use client";

import { useState, useEffect, useMemo } from "react";
import { Clock, Users, Hash } from "lucide-react";
import { Lead } from "@/lib/types/leads";
import { Button } from "@/shared/ui/button/Button";
import { LeadsTable } from "@/features/leads/LeadsTable";
import { AssignLeadsModal } from "@/features/leads/AssignLeadsModal";
import { bulkAssignPostponedLeads, fetchPostponedLeads } from "@/lib/api/leads";
import { formatISTDateDMY } from "@/lib/utils/timezone";

export function PostponedLeads({ onRefresh }: { onRefresh: () => void }) {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectCount, setSelectCount] = useState('');

  const displayedLeads = useMemo(() => {
    const now = new Date();
    return leads
      .filter(lead => !showOverdueOnly || (lead.scheduleAt && new Date(lead.scheduleAt) <= now))
      .sort((a, b) => {
        const aDate = a.scheduleAt ? new Date(a.scheduleAt).getTime() : 0;
        const bDate = b.scheduleAt ? new Date(b.scheduleAt).getTime() : 0;
        return aDate - bDate;
      });
  }, [leads, showOverdueOnly]);

  const overdueCount = useMemo(() => {
    const now = new Date();
    return leads.filter(lead => lead.scheduleAt && new Date(lead.scheduleAt) <= now).length;
  }, [leads]);

  // Calculate disabled leads (future postponed dates)
  const disabledLeads = useMemo(() => {
    const now = new Date();
    return leads
      .filter(lead => lead.scheduleAt && new Date(lead.scheduleAt) > now)
      .map(lead => lead.id);
  }, [leads]);

  const loadLeads = async () => {
    setIsLoading(true);
    try {
      const data = await fetchPostponedLeads({ showOverdueOnly: showOverdueOnly });
      setLeads(data);
    } catch (error) {
      console.error('Failed to load postponed leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [showOverdueOnly]);

  const selectLeadsByCount = () => {
    const count = parseInt(selectCount);
    if (isNaN(count) || count <= 0) return;
    
    const now = new Date();
    const leadsToSelect = displayedLeads
      .filter(lead => !lead.scheduleAt || new Date(lead.scheduleAt) <= now)
      .slice(0, Math.min(count, displayedLeads.length))
      .map(lead => lead.id);
    setSelectedLeads(leadsToSelect);
  };

  const clearSelection = () => {
    setSelectedLeads([]);
    setSelectCount('');
  };

  const handleAssignSuccess = async () => {
    setSelectedLeads([]);
    setIsAssignModalOpen(false);
    onRefresh();
    await loadLeads();
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading postponed leads...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Count-based selection */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                min="1"
                max={displayedLeads.length}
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

        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Postponed Leads ({displayedLeads.length})
          </h2>
          
          {overdueCount > 0 && (
            <Button
              variant={showOverdueOnly ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowOverdueOnly(!showOverdueOnly)}
            >
              {showOverdueOnly ? 'Show All' : `Show Overdue (${overdueCount})`}
            </Button>
          )}
        </div>
      </div>

      <LeadsTable
        leads={displayedLeads}
        selectedLeads={selectedLeads}
        onSelectLead={(id) => setSelectedLeads(prev => 
          prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )}
        showCheckbox={true}
        disabledLeads={disabledLeads}
        additionalColumns={[{
          header: 'Postponed Until',
          cell: (lead) => {
            const now = new Date();
            const scheduleDate = lead.scheduleAt ? new Date(lead.scheduleAt) : null;
            const isOverdue = scheduleDate && scheduleDate <= now;
            
            return (
              <div className={`text-sm ${
                isOverdue
                  ? 'text-red-600 font-medium' 
                  : 'text-amber-600'
              }`}>
                {lead.scheduleAt ? formatISTDateDMY(lead.scheduleAt) : 'N/A'}
                {scheduleDate && scheduleDate > now && (
                  <span className="ml-2 text-xs text-gray-500">(Future)</span>
                )}
              </div>
            );
          }
        }]}
      />

      <AssignLeadsModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        leadIds={selectedLeads}
        onSuccess={handleAssignSuccess}
        onAssign={bulkAssignPostponedLeads}
      />
    </div>
  );
}
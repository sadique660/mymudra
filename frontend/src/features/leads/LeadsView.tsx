'use client';

import { useState, useEffect } from 'react';
import { CircleAlert, CircleCheck, Plus, RefreshCw, Clock } from "lucide-react"
import { UnassignedLeads } from '@/features/leads/UnassignedLeads';
import { AssignedLeads } from '@/features/leads/AssignedLeads';
import { PostponedLeads } from '@/features/leads/PostponedLeads';
import { Button } from '@/shared/ui/button/Button';
import { UploadLeadsModal } from './UploadLeadsModal';
import { fetchUnassignedLeads, fetchAssignedLeads, fetchPostponedLeads } from '@/lib/api/leads';
import { Lead } from '@/lib/types/leads';

export function LeadsView() {
    const [viewMode, setViewMode] = useState('unassigned');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [unassignedLeads, setUnassignedLeads] = useState<Lead[]>([]);
    const [assignedLeads, setAssignedLeads] = useState<Lead[]>([]);
    const [postponedLeads, setPostponedLeads] = useState<Lead[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadLeads = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [unassigned, assigned, postponed] = await Promise.all([
                fetchUnassignedLeads(),
                fetchAssignedLeads(),
                fetchPostponedLeads()
            ]);
            setUnassignedLeads(unassigned);
            setAssignedLeads(assigned);
            setPostponedLeads(postponed);
        } catch (err) {
            console.error('Failed to fetch leads:', err);
            setError(
                err instanceof Error 
                    ? err.message 
                    : 'Failed to load leads. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadLeads();
    }, []);

    const handleUploadSuccess = () => {
        setIsUploadModalOpen(false);
        loadLeads();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Leads Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage and assign leads to your team members
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        leftIcon={RefreshCw}
                        onClick={loadLeads}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsUploadModalOpen(true)}
                    >
                        Add Leads
                    </Button>
                </div>
            </div>

            {/* View Mode Toggle */}
            <div className="bg-white rounded-lg border border-gray-200 p-1 inline-flex">
                <Button
                    variant={viewMode === 'unassigned' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={CircleAlert}
                    onClick={() => setViewMode('unassigned')}
                    className="px-4"
                >
                    Unassigned ({unassignedLeads.length})
                </Button>
                <Button
                    variant={viewMode === 'assigned' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={CircleCheck}
                    onClick={() => setViewMode('assigned')}
                    className="px-4"
                >
                    Assigned ({assignedLeads.length})
                </Button>
                <Button
                    variant={viewMode === 'postponed' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={Clock}
                    onClick={() => setViewMode('postponed')}
                    className="px-4"
                >
                    Postponed ({postponedLeads.length})
                </Button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
                    <span className="ml-3 text-gray-600">Loading leads...</span>
                </div>
            ) : (
                <>
                    {viewMode === 'unassigned' && (
                        <UnassignedLeads leads={unassignedLeads} onRefresh={loadLeads} />
                    )}

                    {viewMode === 'assigned' && (
                        <AssignedLeads leads={assignedLeads} />
                    )}

                    {viewMode === 'postponed' && (
                        <PostponedLeads onRefresh={loadLeads} />
                    )}
                </>
            )}

            <UploadLeadsModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onSuccess={handleUploadSuccess}
            />
        </div>
    );
}
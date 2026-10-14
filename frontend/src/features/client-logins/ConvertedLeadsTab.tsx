'use client';

import { useState } from 'react';
import { Plus, CheckCircle, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { CreateClientLoginModal } from './CreateClientLoginModal';
import type { ConvertedLead } from '@/lib/types/clientLogin';
import { deleteLead } from '@/lib/api/leads';
import { api } from '@/shared/api/api';

interface ConvertedLeadsTabProps {
    leads: ConvertedLead[];
    onRefresh: () => void;
}

export function ConvertedLeadsTab({ leads, onRefresh }: ConvertedLeadsTabProps) {
    const [selectedLead, setSelectedLead] = useState<ConvertedLead | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);
    const showDeleteButton = process.env.NEXT_PUBLIC_HARD_DELETE_LEADS === 'true';

    const handleCreateClientLogin = (lead: ConvertedLead) => {
        setSelectedLead(lead);
        setIsCreateModalOpen(true);
    };

    const handleModalClose = () => {
        setIsCreateModalOpen(false);
        setSelectedLead(null);
    };

    const handleSuccess = () => {
        handleModalClose();
        onRefresh();
    };

    const handleDeleteLead = async (lead: ConvertedLead) => {
        const hasClientLogin = !!(lead.clientLogins && lead.clientLogins.length > 0);
        if (hasClientLogin) {
            if (typeof window !== 'undefined') {
                window.alert('Cannot delete this lead because a client login already exists for it.');
            }
            return;
        }

        if (typeof window !== 'undefined') {
            const fullName = [lead.firstName, lead.lastName].filter(Boolean).join(' ') || 'this lead';
            const ok = window.confirm(`Delete ${fullName}? This cannot be undone.`);
            if (!ok) return;
        }

        setDeletingLeadId(lead.id);
        try {
            const useHardDelete = process.env.NEXT_PUBLIC_HARD_DELETE_LEADS === 'true';
            if (useHardDelete) {
                await api.delete(`/leads/${lead.id}/hard`);
            } else {
                await deleteLead(lead.id);
            }
            onRefresh();
        } catch (err: any) {
            const msg =
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                'Failed to delete lead.';
            if (typeof window !== 'undefined') {
                window.alert(msg);
            }
        } finally {
            setDeletingLeadId(null);
        }
    };

    if (leads.length === 0) {
        console.log('No leads passed to component');
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center">
                <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">No converted leads found</p>
                <p className="text-gray-400 text-sm mt-2">Convert leads to see them here</p>
            </div>
        );
    }

    // Sort leads so that those without client logins appear first (pending create login),
    // followed by those with at least one client login already created.
    const sortedLeads = [...leads].sort((a, b) => {
        const aHasLogin = !!(a.clientLogins && a.clientLogins.length > 0);
        const bHasLogin = !!(b.clientLogins && b.clientLogins.length > 0);
        if (aHasLogin === bHasLogin) return 0;
        return aHasLogin ? 1 : -1; // pending (no login) first
    });

    return (
        <>
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Client Name
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contact
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Location
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Loan Type
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Converted By
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Source
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {sortedLeads.map((lead) => {
                                const hasClientLogin = (lead.clientLogins && lead.clientLogins.length > 0) || false;
                                return (
                                    <tr key={lead.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {[lead.firstName, lead.lastName].filter(Boolean).join(' ') || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{lead.phone || '-'}</div>
                                            <div className="text-sm text-gray-500">{lead.email || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {[lead.city, lead.state].filter(Boolean).join(', ') || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {lead.note || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {lead.convertedBy?.name || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {lead.sourceName || '-'}
                                            </div>
                                            {lead.sourceType && (
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {lead.sourceType}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {hasClientLogin ? (
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Login Created
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                    Pending
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                {!hasClientLogin && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            leftIcon={Plus}
                                                            onClick={() => handleCreateClientLogin(lead)}
                                                        >
                                                            Create Login
                                                        </Button>
                                                        {showDeleteButton && (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                leftIcon={Trash2}
                                                                disabled={deletingLeadId === lead.id}
                                                                isLoading={deletingLeadId === lead.id}
                                                                onClick={() => handleDeleteLead(lead)}
                                                            >
                                                                Delete
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedLead && (
                <CreateClientLoginModal
                    isOpen={isCreateModalOpen}
                    onClose={handleModalClose}
                    lead={selectedLead}
                    onSuccess={handleSuccess}
                />
            )}
        </>
    );
}

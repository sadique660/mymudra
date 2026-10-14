'use client';

import React, { useState } from 'react';
import { Edit2, MessageSquare, FileText, ChevronDown, ChevronRight, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '@/shared/ui/button/Button';
import { EditClientLoginModal } from './EditClientLoginModal';
import { RemarksModal } from './RemarksModal';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import { CreateClientLoginModal } from './CreateClientLoginModal';
import type { ClientLogin, ClientLoginDocument } from '@/lib/types/clientLogin';
import type { ConvertedLead } from '@/lib/types/clientLogin';
import { api } from '@/shared/api/api';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface ClientLoginsTabProps {
    clientLogins: ClientLogin[];
    onRefresh: () => void;
    mode?: 'normal' | 'rejected' | 'clientRejected';
}

export function ClientLoginsTab({ clientLogins, onRefresh, mode = 'normal' }: ClientLoginsTabProps) {
    const [selectedClientLogin, setSelectedClientLogin] = useState<ClientLogin | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isRemarksModalOpen, setIsRemarksModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [recreateLead, setRecreateLead] = useState<ConvertedLead | null>(null);
    const [isRecreateModalOpen, setIsRecreateModalOpen] = useState(false);

    const [documents, setDocuments] = useState<Record<string, ClientLoginDocument[]>>({});
    const [documentsLoadingId, setDocumentsLoadingId] = useState<string | null>(null);
    const [documentsError, setDocumentsError] = useState<string | null>(null);

    const backendOrigin = process.env.NEXT_PUBLIC_API_URL
        ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
        : '';

    const loadDocuments = async (clientLoginId: string) => {
        if (documents[clientLoginId]) return;
        try {
            setDocumentsLoadingId(clientLoginId);
            setDocumentsError(null);
            const res = await api.get<{ items: ClientLoginDocument[] }>(
                `/client-logins/${clientLoginId}/documents`,
            );
            setDocuments(prev => ({ ...prev, [clientLoginId]: res.data.items || [] }));
        } catch (err) {
            console.error('Failed to load client login documents', err);
            setDocumentsError('Failed to load documents');
        } finally {
            setDocumentsLoadingId(null);
        }
    };

    const toggleRow = (id: string) => {
        setExpandedRow(prev => {
            const next = prev === id ? null : id;
            if (next) {
                void loadDocuments(next);
            }
            return next;
        });
    };

    const handleEdit = (clientLogin: ClientLogin) => {
        setSelectedClientLogin(clientLogin);
        setIsEditModalOpen(true);
    };

    const handleAddRemarks = (clientLogin: ClientLogin) => {
        setSelectedClientLogin(clientLogin);
        setIsRemarksModalOpen(true);
    };

    const handleDelete = (clientLogin: ClientLogin) => {
        setSelectedClientLogin(clientLogin);
        setIsDeleteModalOpen(true);
    };

    const handleRecreate = async (clientLogin: ClientLogin) => {
        try {
            // First delete the existing client login
            await api.delete(`/client-logins/${clientLogin.id}`);

            if (!clientLogin.lead) return;

            const lead = clientLogin.lead;

            const convertedLead: ConvertedLead = {
                id: lead.id,
                firstName: lead.firstName || '',
                lastName: lead.lastName || '',
                phone: lead.phone || '',
                email: lead.email || null,
                status: 'CONVERTED',
                address: lead.address || null,
                city: lead.city || null,
                state: lead.state || null,
                sourceName: null,
                sourceType: null,
                note: null,
                createdAt: '',
                updatedAt: '',
                convertedById: clientLogin.convertedById || '',
                convertedBy: clientLogin.convertedByName
                    ? {
                        id: clientLogin.convertedById || '',
                        name: clientLogin.convertedByName,
                        email: '',
                    }
                    : undefined,
                clientLogins: [],
            };

            setRecreateLead(convertedLead);
            setIsRecreateModalOpen(true);
        } catch (error) {
            console.error('Failed to re-create client login:', error);
        }
    };

    const handleModalClose = () => {
        setIsEditModalOpen(false);
        setIsRemarksModalOpen(false);
        setIsDeleteModalOpen(false);
        setSelectedClientLogin(null);
    };

    const handleSuccess = () => {
        handleModalClose();
        onRefresh();
    };

    const formatCurrency = (amount?: number) => {
        if (!amount) return '-';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };


    // Sort client logins so PENDING appear first, then APPROVED/DISBURSED, then rejected types.
    const statusPriority: Record<string, number> = {
        PENDING: 0,
        APPROVED: 1,
        DISBURSED: 1,
        REJECTED: 2,
        CLIENT_REJECTED: 3,
    };

    const sortedClientLogins = [...clientLogins].sort((a, b) => {
        const aPriority = statusPriority[a.status] ?? 99;
        const bPriority = statusPriority[b.status] ?? 99;
        if (aPriority !== bPriority) return aPriority - bPriority;
        // If same status, keep newest first by createdAt if available, else leave order
        const aCreated: any = (a as any).createdAt;
        const bCreated: any = (b as any).createdAt;
        if (aCreated && bCreated) {
            return new Date(bCreated).getTime() - new Date(aCreated).getTime();
        }
        return 0;
    });

    if (sortedClientLogins.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">No client logins found</p>
                <p className="text-gray-400 text-sm mt-2">Create client logins from converted leads</p>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-4 py-3 w-12"></th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Client Name
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Bank Name
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Lose No.
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Login Amount
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Disb Amount
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Login Date
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {mode === 'rejected'
                                        ? 'Bank Reject Remark'
                                        : mode === 'clientRejected'
                                        ? 'Client Reject Remark'
                                        : 'Status'}
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {sortedClientLogins.map((clientLogin) => (
                                <React.Fragment key={clientLogin.id}>
                                    <tr className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => toggleRow(clientLogin.id)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                {expandedRow === clientLogin.id ? (
                                                    <ChevronDown className="w-4 h-4" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4" />
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {clientLogin.clientName}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {clientLogin.lead?.phone || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {clientLogin.bankLocation || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {clientLogin.loseNo || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {clientLogin.loginAmount ? formatCurrency(clientLogin.loginAmount) : '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {clientLogin.disbAmount ? formatCurrency(clientLogin.disbAmount) : '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {clientLogin.loginDate ? formatISTDateDMY(clientLogin.loginDate) : '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {mode === 'rejected' || mode === 'clientRejected' ? (
                                                <div className="text-sm text-gray-900 max-w-xs truncate">
                                                    {clientLogin.rejectRemark || 'No reject remark'}
                                                </div>
                                            ) : (
                                                <span
                                                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        clientLogin.status === 'APPROVED'
                                                            ? 'bg-green-100 text-green-800'
                                                            : clientLogin.status === 'REJECTED' || clientLogin.status === 'CLIENT_REJECTED'
                                                                ? 'bg-red-100 text-red-800'
                                                                : clientLogin.status === 'DISBURSED'
                                                                    ? 'bg-blue-100 text-blue-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                    }`}
                                                >
                                                    {clientLogin.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                {mode !== 'rejected' && mode !== 'clientRejected' && (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEdit(clientLogin)}
                                                            title="Edit"
                                                        >
                                                            <Edit2 className="w-4 h-4 text-blue-600" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleAddRemarks(clientLogin)}
                                                            title="Add Remarks"
                                                        >
                                                            <MessageSquare className="w-4 h-4 text-purple-600" />
                                                        </Button>
                                                        {clientLogin.status !== 'DISBURSED' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleDelete(clientLogin)}
                                                                title="Delete"
                                                                className="text-red-600 hover:text-red-800"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                                {(mode === 'rejected' || mode === 'clientRejected') &&
                                                    (clientLogin.status === 'REJECTED' || clientLogin.status === 'CLIENT_REJECTED') && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleRecreate(clientLogin)}
                                                        title="Re-create client login"
                                                    >
                                                        <RotateCcw className="w-4 h-4 text-blue-600" />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>

                                    {/* Expanded Row Details */}
                                    {expandedRow === clientLogin.id && (
                                        <tr>
                                            <td colSpan={8} className="px-4 py-6 bg-gray-50">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    {/* Loan Details */}
                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                                                            Loan Details
                                                        </h4>
                                                        <div className="space-y-2">
                                                            <div>
                                                                <span className="text-xs text-gray-500">Lead ID:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.leadId || '-'}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">Lose No.:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.loseNo || '-'}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">ROI:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.roi ? `${clientLogin.roi}%` : '-'}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">Tenure:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.tenure ? `${clientLogin.tenure} months` : '-'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Disbursement & Insurance */}
                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                                                            Disbursement & Insurance
                                                        </h4>
                                                        <div className="space-y-2">
                                                            <div>
                                                                <span className="text-xs text-gray-500">Disbursed Date:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.disbursedDate ? formatISTDateDMY(clientLogin.disbursedDate) : '-'}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">SM Name:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.sm?.name || '-'}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">Insurance Amount:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.insuranceAmount ? formatCurrency(clientLogin.insuranceAmount) : '-'}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">Insurance Name:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.insuranceName || '-'}</div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* EMI & Status Details */}
                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                                                            EMI & Status
                                                        </h4>
                                                        <div className="space-y-2">
                                                            <div>
                                                                <span className="text-xs text-gray-500">EMI Start Date:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.emiStartDate ? formatISTDateDMY(clientLogin.emiStartDate) : '-'}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">EMI End Date:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {clientLogin.emiEndDate ? formatISTDateDMY(clientLogin.emiEndDate) : '-'}
                                                                </div>
                                                            </div>
                                                            {clientLogin.rejectRemark && (
                                                                <div>
                                                                    <span className="text-xs text-gray-500">Reject Remark:</span>
                                                                    <div className="text-sm text-gray-900">{clientLogin.rejectRemark}</div>
                                                                </div>
                                                            )}
                                                            {clientLogin.remarks && (
                                                                <div>
                                                                    <span className="text-xs text-gray-500">Admin Remarks:</span>
                                                                    <div className="text-sm text-gray-900 mt-1 p-2 bg-blue-50 rounded border border-blue-200">
                                                                        {clientLogin.remarks}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div>
                                                                <span className="text-xs text-gray-500">Created By:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.createdByName || '-'}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-xs text-gray-500">Converted By:</span>
                                                                <div className="text-sm text-gray-900">{clientLogin.convertedByName || '-'}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {/* Documents */}
                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                                                            Documents
                                                        </h4>
                                                        {documentsLoadingId === clientLogin.id && (
                                                            <p className="text-xs text-gray-500">Loading documents...</p>
                                                        )}
                                                        {documentsError && documentsLoadingId === null && !documents[clientLogin.id] && (
                                                            <p className="text-xs text-red-600">{documentsError}</p>
                                                        )}
                                                        {documents[clientLogin.id] && documents[clientLogin.id].length > 0 ? (
                                                            <ul className="mt-1 space-y-1 text-sm text-gray-900">
                                                                {documents[clientLogin.id].map((doc) => (
                                                                    <li key={doc.id} className="flex items-center justify-between gap-2">
                                                                        <div className="flex items-center gap-2">
                                                                            <FileText className="w-3 h-3 text-gray-400" />
                                                                            <span className="truncate max-w-[220px]" title={doc.title}>
                                                                                {doc.title}
                                                                            </span>
                                                                        </div>
                                                                        {backendOrigin && (
                                                                            <a
                                                                                href={`${backendOrigin}/uploads/${doc.filePath}`}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="text-xs text-indigo-600 hover:text-indigo-800 underline"
                                                                            >
                                                                                View / Download
                                                                            </a>
                                                                        )}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : documentsLoadingId !== clientLogin.id ? (
                                                            <p className="text-xs text-gray-500">No documents uploaded yet.</p>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                {/* Lead Details if available */}
                                                {clientLogin.lead && (
                                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
                                                            Lead Information
                                                        </h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                                            <div>
                                                                <span className="text-xs text-gray-500">Lead Name:</span>
                                                                <div className="text-sm text-gray-900">
                                                                    {[clientLogin.lead.firstName, clientLogin.lead.lastName].filter(Boolean).join(' ') || '-'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedClientLogin && (
                <>
                    <EditClientLoginModal
                        isOpen={isEditModalOpen}
                        onClose={handleModalClose}
                        clientLogin={selectedClientLogin}
                        onSuccess={handleSuccess}
                    />
                    <RemarksModal
                        isOpen={isRemarksModalOpen}
                        onClose={handleModalClose}
                        clientLogin={selectedClientLogin}
                        onSuccess={handleSuccess}
                    />
                    <DeleteConfirmationModal
                        isOpen={isDeleteModalOpen}
                        onClose={handleModalClose}
                        clientLogin={selectedClientLogin}
                        onSuccess={handleSuccess}
                    />
                </>
            )}

            {recreateLead && (
                <CreateClientLoginModal
                    isOpen={isRecreateModalOpen}
                    onClose={() => {
                        setIsRecreateModalOpen(false);
                        setRecreateLead(null);
                    }}
                    lead={recreateLead}
                    onSuccess={() => {
                        setIsRecreateModalOpen(false);
                        setRecreateLead(null);
                        onRefresh();
                    }}
                />
            )}
        </>
    );
}

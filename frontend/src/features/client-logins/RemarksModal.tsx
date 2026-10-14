'use client';

import { useState } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { api } from '@/shared/api/api';
import type { ClientLogin } from '@/lib/types/clientLogin';

interface RemarksModalProps {
    isOpen: boolean;
    onClose: () => void;
    clientLogin: ClientLogin;
    onSuccess: () => void;
}

export function RemarksModal({ isOpen, onClose, clientLogin, onSuccess }: RemarksModalProps) {
    const [remarks, setRemarks] = useState(clientLogin.remarks || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!remarks.trim()) {
            setError('Remarks cannot be empty');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await api.patch(`/client-logins/${clientLogin.id}/remarks`, { remarks });
            onSuccess();
        } catch (err: any) {
            console.error('Failed to add remarks:', err);
            setError(err.response?.data?.error || 'Failed to add remarks');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add/Update Remarks"
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Client Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Client Details</h4>
                    <div className="space-y-1 text-sm">
                        <div>
                            <span className="text-gray-600">Name: </span>
                            <span className="font-medium text-gray-900">{clientLogin.clientName}</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Bank Location: </span>
                            <span className="text-gray-900">{clientLogin.bankLocation || '-'}</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Status: </span>
                            <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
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
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Remarks Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Admin Remarks *
                    </label>
                    <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={6}
                        placeholder="Enter your remarks here..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                        required
                    />
                    <p className="mt-1 text-sm text-gray-500">
                        These remarks are visible to all users with access to this client login.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={onClose} type="button" disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !remarks.trim()}
                    >
                        {isSubmitting ? 'Saving...' : 'Save Remarks'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

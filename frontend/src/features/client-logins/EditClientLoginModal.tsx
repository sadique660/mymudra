'use client';

import { useState } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { api } from '@/shared/api/api';
import { clientLoginsApi } from '@/shared/api/clientLogins';
import type { ClientLogin, UpdateClientLoginInput } from '@/lib/types/clientLogin';

interface EditClientLoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    clientLogin: ClientLogin;
    onSuccess: () => void;
}

export function EditClientLoginModal({ isOpen, onClose, clientLogin, onSuccess }: EditClientLoginModalProps) {
    const formatDateForDisplay = (isoDate?: string | null): string => {
        if (!isoDate) return 'Not set';
        return new Date(isoDate).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Fields that can be edited during update
    const [formData, setFormData] = useState<UpdateClientLoginInput>({
        loseNo: clientLogin.loseNo ?? undefined,
        loginDate: clientLogin.loginDate ?? undefined,
        loginAmount: clientLogin.loginAmount ?? undefined,
        disbAmount: clientLogin.disbAmount ?? undefined,
        roi: clientLogin.roi ?? undefined,
        tenure: clientLogin.tenure ?? undefined,
        disbursedDate: clientLogin.disbursedDate ?? undefined,
        insuranceAmount: clientLogin.insuranceAmount ?? undefined,
        insuranceName: clientLogin.insuranceName ?? undefined,
        emiStartDate: clientLogin.emiStartDate ?? undefined,
        emiEndDate: clientLogin.emiEndDate ?? undefined,
        status: (clientLogin.status as 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED' | 'CLIENT_REJECTED') || 'PENDING',
        rejectRemark: clientLogin.rejectRemark || undefined,
        remarks: clientLogin.remarks || undefined,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    type NewDocumentRow = { id: number; title: string; file: File | null };
    const [documentRows, setDocumentRows] = useState<NewDocumentRow[]>([
        { id: 0, title: '', file: null },
    ]);
    const [isUploadingDocs, setIsUploadingDocs] = useState(false);

    const handleChange = (field: keyof UpdateClientLoginInput, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleDocumentTitleChange = (rowId: number, value: string) => {
        setDocumentRows(prev => prev.map(row => row.id === rowId ? { ...row, title: value } : row));
    };

    const handleDocumentFileChange = (rowId: number, file: File | null) => {
        setDocumentRows(prev => prev.map(row => row.id === rowId ? { ...row, file } : row));
    };

    const addDocumentRow = () => {
        setDocumentRows(prev => {
            const nextId = prev.length ? Math.max(...prev.map(r => r.id)) + 1 : 0;
            return [...prev, { id: nextId, title: '', file: null }];
        });
    };

    const removeDocumentRow = (rowId: number) => {
        setDocumentRows(prev => {
            if (prev.length === 1) return prev; // keep at least one row
            return prev.filter(row => row.id !== rowId);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        // Validate reject remark if status is REJECTED
        if (formData.status === 'REJECTED' && !formData.rejectRemark?.trim()) {
            setError('Reject remark is required when status is REJECTED');
            setIsSubmitting(false);
            return;
        }

        try {
            const payload: UpdateClientLoginInput = {
                // Only send loseNo when it has a value; backend rejects null
                ...(formData.loseNo ? { loseNo: formData.loseNo } : {}),
                loginDate: formData.loginDate ?? null,
                loginAmount: formData.loginAmount ?? null,
                disbAmount: formData.disbAmount ?? null,
                roi: formData.roi ?? null,
                tenure: formData.tenure ?? null,
                disbursedDate: formData.disbursedDate ?? null,
                insuranceAmount: formData.insuranceAmount ?? null,
                insuranceName: formData.insuranceName ?? null,
                emiStartDate: formData.emiStartDate ?? null,
                emiEndDate: formData.emiEndDate ?? null,
                status: formData.status ?? 'PENDING',
                rejectRemark: formData.rejectRemark ?? null,
                remarks: formData.remarks ?? null,
            };

            await api.put(`/client-logins/${clientLogin.id}`, payload);

            const docsToUpload = documentRows
                .filter(row => row.file)
                .map(row => ({
                    title: row.title.trim() || row.file!.name,
                    file: row.file as File,
                }));

            if (docsToUpload.length > 0) {
                setIsUploadingDocs(true);
                try {
                    await clientLoginsApi.uploadDocuments(clientLogin.id, docsToUpload);
                } catch (uploadError) {
                    console.error('Failed to upload client login documents', uploadError);
                    // Keep main update success; surface as console error only
                } finally {
                    setIsUploadingDocs(false);
                }
            }

            onSuccess();
        } catch (err: any) {
            console.error('Failed to update client login:', err);
            setError(err.response?.data?.error || 'Failed to update client login');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Client Login"
            size="xl"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Read-Only Client Details */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Client Details (Read-Only)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                Client Name
                            </label>
                            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                                {clientLogin.clientName}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                Loan Type
                            </label>
                            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                                {clientLogin.loanType?.name || 'Not set'}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                Partner Bank
                            </label>
                            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                                {clientLogin.partnerBank?.name || clientLogin.bankLocation || 'Not set'}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                Sales Manager
                            </label>
                            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-700">
                                {clientLogin.sm?.name || clientLogin.smName || 'Not set'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Document Upload */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Client Documents</h3>
                    <p className="text-xs text-gray-500 mb-3">
                        Upload supporting documents (PDF / Word / images). These will appear in the client login details view.
                    </p>
                    <div className="space-y-3">
                        {documentRows.map((row, index) => (
                            <div
                                key={row.id}
                                className="grid grid-cols-1 md:grid-cols-[2fr,3fr] gap-3 items-end bg-gray-50 border border-dashed border-gray-200 rounded-md p-3"
                            >
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Document Title
                                    </label>
                                    <Input
                                        type="text"
                                        value={row.title}
                                        onChange={(e) => handleDocumentTitleChange(row.id, e.target.value)}
                                        placeholder="e.g. Aadhaar Card, Bank Statement"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        File (PDF / DOCX / Image)
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="file"
                                            accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/*"
                                            onChange={(e) =>
                                                handleDocumentFileChange(
                                                    row.id,
                                                    e.target.files && e.target.files.length > 0 ? e.target.files[0] : null,
                                                )
                                            }
                                            className="flex-1 block w-full text-xs text-gray-700 border border-gray-300 rounded-md cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 file:text-xs file:px-2 file:py-1 file:border-0 file:bg-indigo-50 file:text-indigo-700"
                                        />
                                        {index === 0 ? (
                                            <Button
                                                type="button"
                                                variant="default"
                                                onClick={addDocumentRow}
                                                size="sm"
                                            >
                                                Add
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="default"
                                                onClick={() => removeDocumentRow(row.id)}
                                                size="sm"
                                            >
                                                Remove
                                            </Button>
                                        )}
                                    </div>
                                    {row.file && (
                                        <p className="mt-1 text-[11px] text-gray-500 truncate">Selected: {row.file.name}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isUploadingDocs && (
                            <p className="text-xs text-gray-500">Uploading documents...</p>
                        )}
                    </div>
                </div>

                {/* Loan Details - Editable on update */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Loan Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Lose No.
                            </label>
                            <Input
                                type="text"
                                value={formData.loseNo || ''}
                                onChange={(e) => handleChange('loseNo', e.target.value || null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Login Date
                            </label>
                            <Input
                                type="date"
                                value={formData.loginDate ? new Date(formData.loginDate).toISOString().slice(0, 10) : ''}
                                onChange={(e) => handleChange('loginDate', e.target.value || null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Login Amount
                            </label>
                            <Input
                                type="number"
                                value={formData.loginAmount ?? ''}
                                onChange={(e) => handleChange('loginAmount', e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Disbursement Amount
                            </label>
                            <Input
                                type="number"
                                value={formData.disbAmount ?? ''}
                                onChange={(e) => handleChange('disbAmount', e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tenure (Months)
                            </label>
                            <Input
                                type="number"
                                value={formData.tenure ?? ''}
                                onChange={(e) => handleChange('tenure', e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Disbursed Date
                            </label>
                            <Input
                                type="date"
                                value={formData.disbursedDate ? new Date(formData.disbursedDate).toISOString().slice(0, 10) : ''}
                                onChange={(e) => handleChange('disbursedDate', e.target.value || null)}
                            />
                        </div>
                    </div>
                </div>

                {/* Insurance Details - Editable on update */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Insurance Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Insurance Amount
                            </label>
                            <Input
                                type="number"
                                value={formData.insuranceAmount ?? ''}
                                onChange={(e) => handleChange('insuranceAmount', e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Name of Insurance
                            </label>
                            <Input
                                type="text"
                                value={formData.insuranceName || ''}
                                onChange={(e) => handleChange('insuranceName', e.target.value || null)}
                            />
                        </div>
                    </div>
                </div>

                {/* EMI Details - Editable on update */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">EMI Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                EMI Start Date
                            </label>
                            <Input
                                type="date"
                                value={formData.emiStartDate ? new Date(formData.emiStartDate).toISOString().slice(0, 10) : ''}
                                onChange={(e) => handleChange('emiStartDate', e.target.value || null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                EMI End Date
                            </label>
                            <Input
                                type="date"
                                value={formData.emiEndDate ? new Date(formData.emiEndDate).toISOString().slice(0, 10) : ''}
                                onChange={(e) => handleChange('emiEndDate', e.target.value || null)}
                            />
                        </div>
                    </div>
                </div>

                {/* EDITABLE SECTION */}
                <div className="border-t-2 border-indigo-200 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* ROI - Editable */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                ROI (%) *
                            </label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.roi ?? ''}
                                onChange={(e) => handleChange('roi', e.target.value ? Number(e.target.value) : undefined)}
                                placeholder="Enter ROI"
                            />
                        </div>

                        {/* Status - Editable */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status *
                            </label>
                            <select
                                value={formData.status ?? 'PENDING'}
                                onChange={(e) =>
                                    handleChange(
                                        'status',
                                        e.target.value as
                                            'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED' | 'CLIENT_REJECTED',
                                    )
                                }
                                className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                            >
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="REJECTED">Rejected (Bank)</option>
                                <option value="CLIENT_REJECTED">Client Rejected</option>
                                <option value="DISBURSED">Disbursed</option>
                            </select>
                        </div>
                    </div>

                    {/* Reject Remark - Conditionally Editable */}
                    {(formData.status === 'REJECTED' || formData.status === 'CLIENT_REJECTED') && (
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Reject Remark *
                            </label>
                            <textarea
                                value={formData.rejectRemark || ''}
                                onChange={(e) => handleChange('rejectRemark', e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Enter reason for rejection"
                            />
                        </div>
                    )}

                    {/* Remarks - Final Remark - Editable by admin and supervisor */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Final Remarks
                        </label>
                        <textarea
                            value={formData.remarks || ''}
                            onChange={(e) => handleChange('remarks', e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter final remarks or notes"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-6 border-t">
                    <Button variant="outline" onClick={onClose} type="button" disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Updating...' : 'Update Client Login'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

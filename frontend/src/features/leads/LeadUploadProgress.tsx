'use client';

import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { CheckCircle, XCircle, AlertCircle, Download, Loader2, X } from 'lucide-react';
import ExcelJS from 'exceljs';

interface UploadError {
    row: number;
    data: any;
    error: string;
}

interface DuplicateLead {
    row: number;
    data: any;
    error: string;
    existingLeadId: string;
}

interface LeadUploadProgressProps {
    isOpen: boolean;
    onClose: () => void;
    total: number;
    processed: number;
    successful: number;
    failed: number;
    duplicates: number;
    errors: UploadError[];
    duplicateLeads: DuplicateLead[];
    isProcessing: boolean;
    isComplete: boolean;
    onCancel: () => void;
}

export function LeadUploadProgress({
    isOpen,
    onClose,
    total,
    processed,
    successful,
    failed,
    duplicates,
    errors,
    duplicateLeads,
    isProcessing,
    isComplete,
    onCancel
}: LeadUploadProgressProps) {
    const progress = total > 0 ? (processed / total) * 100 : 0;
    const hasErrors = errors.length > 0;
    const hasDuplicates = duplicateLeads.length > 0;

    const downloadFailedLeads = async () => {
        if (errors.length === 0) return;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Failed Leads');

        // Define columns
        worksheet.columns = [
            { header: 'Row Number', key: 'row', width: 12 },
            { header: 'firstName', key: 'firstName', width: 15 },
            { header: 'lastName', key: 'lastName', width: 15 },
            { header: 'email', key: 'email', width: 25 },
            { header: 'phone', key: 'phone', width: 15 },
            { header: 'secondaryPhone', key: 'secondaryPhone', width: 15 },
            { header: 'address', key: 'address', width: 35 },
            { header: 'city', key: 'city', width: 15 },
            { header: 'state', key: 'state', width: 15 },
            { header: 'pincode', key: 'pincode', width: 10 },
            { header: 'sourceType', key: 'sourceType', width: 20 },
            { header: 'Error Reason', key: 'error', width: 40 }
        ];

        // Style header
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFEF4444' }
        };

        // Add failed records
        errors.forEach(err => {
            worksheet.addRow({
                row: err.row,
                firstName: err.data.firstName || '',
                lastName: err.data.lastName || '',
                email: err.data.email || '',
                phone: err.data.phone || '',
                secondaryPhone: err.data.secondaryPhone || '',
                address: err.data.address || '',
                city: err.data.city || '',
                state: err.data.state || '',
                pincode: err.data.pincode || '',
                sourceType: err.data.sourceType || '',
                error: err.error
            });
        });

        // Generate and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `failed_leads_${new Date().getTime()}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

    const downloadDuplicateLeads = async () => {
        if (duplicateLeads.length === 0) return;

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Duplicate Leads');

        // Define columns
        worksheet.columns = [
            { header: 'Row Number', key: 'row', width: 12 },
            { header: 'firstName', key: 'firstName', width: 15 },
            { header: 'lastName', key: 'lastName', width: 15 },
            { header: 'email', key: 'email', width: 25 },
            { header: 'phone', key: 'phone', width: 15 },
            { header: 'secondaryPhone', key: 'secondaryPhone', width: 15 },
            { header: 'address', key: 'address', width: 35 },
            { header: 'city', key: 'city', width: 15 },
            { header: 'state', key: 'state', width: 15 },
            { header: 'pincode', key: 'pincode', width: 10 },
            { header: 'sourceType', key: 'sourceType', width: 20 },
            { header: 'Duplicate Reason', key: 'error', width: 50 }
        ];

        // Style header
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFBBF24' }
        };

        // Add duplicate records
        duplicateLeads.forEach(dup => {
            worksheet.addRow({
                row: dup.row,
                firstName: dup.data.firstName || '',
                lastName: dup.data.lastName || '',
                email: dup.data.email || '',
                phone: dup.data.phone || '',
                secondaryPhone: dup.data.secondaryPhone || '',
                address: dup.data.address || '',
                city: dup.data.city || '',
                state: dup.data.state || '',
                pincode: dup.data.pincode || '',
                sourceType: dup.data.sourceType || '',
                error: dup.error
            });
        });

        // Generate and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `duplicate_leads_${new Date().getTime()}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={isComplete ? onClose : () => {}}
            title="Uploading Leads"
            size="lg"
        >
            <div className="space-y-6">
                {/* Progress Bar */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">
                            {isProcessing ? 'Processing...' : isComplete ? 'Complete' : 'Ready'}
                        </span>
                        <span className="text-sm text-gray-600">
                            {processed} / {total} leads
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                            className={`h-3 rounded-full transition-all duration-300 ${
                                isComplete
                                    ? hasErrors
                                        ? 'bg-yellow-500'
                                        : 'bg-green-500'
                                    : 'bg-blue-500'
                            }`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-3">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <Loader2 className="w-4 h-4 text-gray-400" />
                            <span className="text-xs text-gray-600">Total</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">{total}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-xs text-green-600">Success</span>
                        </div>
                        <p className="text-2xl font-bold text-green-700">{successful}</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span className="text-xs text-red-600">Failed</span>
                        </div>
                        <p className="text-2xl font-bold text-red-700">{failed}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <AlertCircle className="w-4 h-4 text-yellow-600" />
                            <span className="text-xs text-yellow-600">Duplicate</span>
                        </div>
                        <p className="text-2xl font-bold text-yellow-700">{duplicates}</p>
                    </div>
                </div>

                {/* Processing Message */}
                {isProcessing && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <Loader2 className="w-5 h-5 text-blue-600 animate-spin mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-blue-900">
                                    Processing leads...
                                </p>
                                <p className="text-xs text-blue-700 mt-1">
                                    Please wait while we add your leads to the database. This may take a few moments.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error Summary */}
                {isComplete && hasErrors && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-900">
                                    {failed} lead{failed > 1 ? 's' : ''} failed to upload
                                </p>
                                <p className="text-xs text-red-700 mt-1">
                                    Download the failed leads file to review and fix the errors, then re-upload them.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Duplicate Summary */}
                {isComplete && hasDuplicates && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-yellow-900">
                                    {duplicates} duplicate lead{duplicates > 1 ? 's' : ''} skipped
                                </p>
                                <p className="text-xs text-yellow-700 mt-1">
                                    These leads already exist in the database with the same first name, last name, and phone number.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {isComplete && !hasErrors && !hasDuplicates && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-green-900">
                                    All leads uploaded successfully!
                                </p>
                                <p className="text-xs text-green-700 mt-1">
                                    {successful} lead{successful > 1 ? 's have' : ' has'} been added to the database.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error and Duplicate Lists */}
                {(errors.length > 0 || duplicateLeads.length > 0) && (
                    <div className="space-y-4">
                        {/* Error List (Scrollable) */}
                        {errors.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-900 mb-2">
                                    Failed Leads ({errors.length})
                                </h4>
                                <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
                                    {errors.slice(0, 10).map((error, index) => (
                                        <div
                                            key={index}
                                            className="px-4 py-3 border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="flex items-start gap-2">
                                                <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-gray-900">
                                                        Row {error.row}: {error.data.firstName} {error.data.lastName}
                                                    </p>
                                                    <p className="text-xs text-red-600 mt-1">{error.error}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {errors.length > 10 && (
                                        <div className="px-4 py-2 bg-gray-50 text-center">
                                            <p className="text-xs text-gray-600">
                                                And {errors.length - 10} more errors...
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Duplicate List (Scrollable) */}
                        {duplicateLeads.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium text-gray-900 mb-2">
                                    Duplicate Leads ({duplicateLeads.length})
                                </h4>
                                <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
                                    {duplicateLeads.slice(0, 10).map((dup, index) => (
                                        <div
                                            key={index}
                                            className="px-4 py-3 border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="flex items-start gap-2">
                                                <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-gray-900">
                                                        Row {dup.row}: {dup.data.firstName} {dup.data.lastName}
                                                    </p>
                                                    <p className="text-xs text-yellow-600 mt-1">{dup.error}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {duplicateLeads.length > 10 && (
                                        <div className="px-4 py-2 bg-gray-50 text-center">
                                            <p className="text-xs text-gray-600">
                                                And {duplicateLeads.length - 10} more duplicates...
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    {isProcessing ? (
                        <>
                            <Button variant="ghost" onClick={onCancel} leftIcon={X}>
                                Cancel Upload
                            </Button>
                            <span className="text-xs text-gray-500">
                                {Math.round(progress)}% complete
                            </span>
                        </>
                    ) : isComplete ? (
                        <>
                            <div className="flex gap-2">
                                {hasErrors && (
                                    <Button
                                        variant="outline"
                                        onClick={downloadFailedLeads}
                                        leftIcon={Download}
                                    >
                                        Download Failed Leads
                                    </Button>
                                )}
                                {hasDuplicates && (
                                    <Button
                                        variant="outline"
                                        onClick={downloadDuplicateLeads}
                                        leftIcon={Download}
                                    >
                                        Download Duplicates
                                    </Button>
                                )}
                            </div>
                            <Button onClick={onClose}>
                                Close
                            </Button>
                        </>
                    ) : null}
                </div>
            </div>
        </Modal>
    );
}

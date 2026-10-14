'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, Download, AlertCircle } from 'lucide-react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import ExcelJS from 'exceljs';
import { bulkUploadLeads, BulkUploadResult } from '@/lib/api/leads';
import { LeadUploadProgress } from './LeadUploadProgress';

interface UploadLeadsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function UploadLeadsModal({ isOpen, onClose, onSuccess }: UploadLeadsModalProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isValidating, setIsValidating] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    
    // Progress modal state
    const [showProgress, setShowProgress] = useState(false);
    const [uploadState, setUploadState] = useState({
        total: 0,
        processed: 0,
        successful: 0,
        failed: 0,
        duplicates: 0,
        errors: [] as Array<{ row: number; data: any; error: string }>,
        duplicateLeads: [] as Array<{ row: number; data: any; error: string; existingLeadId: string }>,
        isProcessing: false,
        isComplete: false
    });
    
    const cancelRef = useRef(false);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
            setSelectedFile(file);
        } else {
            alert('Please select a valid Excel file (.xlsx)');
        }
    };

    const parseExcelFile = async (file: File): Promise<any[]> => {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(arrayBuffer);
        
        const worksheet = workbook.worksheets[0];
        if (!worksheet) {
            throw new Error('No worksheet found in the file');
        }

        const leads: any[] = [];
        const headers: string[] = [];
        
        // Get headers from first row
        worksheet.getRow(1).eachCell((cell, colNumber) => {
            headers[colNumber - 1] = String(cell.value).trim();
        });

        // Validate required headers
        if (!headers.includes('firstName')) {
            throw new Error('Missing required column: firstName');
        }
        if (!headers.includes('phone')) {
            throw new Error('Missing required column: phone');
        }

        // Parse data rows (skip header row)
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header
            
            const lead: any = {};
            row.eachCell((cell, colNumber) => {
                const header = headers[colNumber - 1];
                if (header) {
                    let value = cell.value;
                    
                    // Handle hyperlinks and rich text objects from Excel
                    if (value && typeof value === 'object') {
                        // If it's a hyperlink, get the text
                        if ('text' in value) {
                            value = value.text;
                        }
                        // If it's rich text, get the text content
                        else if ('richText' in value && Array.isArray(value.richText)) {
                            value = value.richText.map((rt: any) => rt.text).join('');
                        }
                        // Otherwise convert to string
                        else {
                            value = String(value);
                        }
                    }
                    
                    lead[header] = value !== null && value !== undefined ? String(value).trim() : '';
                }
            });
            
            // Only add if has firstName or phone
            if (lead.firstName || lead.phone) {
                leads.push(lead);
            }
        });

        return leads;
    };

    const validateLead = (lead: any, row: number): string | null => {
        // Trim all string fields
        Object.keys(lead).forEach(key => {
            if (typeof lead[key] === 'string') {
                lead[key] = lead[key].trim();
            }
        });

        // Check required fields (aligned with backend schema)
        if (!lead.firstName || lead.firstName.length === 0) {
            return 'First name is required';
        }
        if (!lead.phone || lead.phone.length === 0) {
            return 'Phone number is required';
        }
        if (lead.phone && !/^\d{10}$/.test(lead.phone.replace(/\s/g, ''))) {
            return 'Phone number must be 10 digits';
        }
        if (!lead.address || lead.address.length === 0) {
            return 'Address is required';
        }
        if (!lead.city || lead.city.length === 0) {
            return 'City is required';
        }
        // Only validate email if it's not empty
        if (lead.email && lead.email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
            return `Invalid email format: ${lead.email}`;
        }
        return null;
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        setIsValidating(true);
        setValidationError(null);
        cancelRef.current = false;

        try {
            // Parse Excel file
            const leads = await parseExcelFile(selectedFile);
            
            if (leads.length === 0) {
                throw new Error('No valid leads found in the file');
            }

            // Initialize progress
            setUploadState({
                total: leads.length,
                processed: 0,
                successful: 0,
                failed: 0,
                duplicates: 0,
                errors: [],
                duplicateLeads: [],
                isProcessing: true,
                isComplete: false
            });
            
            setShowProgress(true);
            onClose(); // Close upload modal
            setIsValidating(false);

            // Validate all leads first (client-side validation)
            const validationErrors: Array<{ row: number; data: any; error: string }> = [];
            leads.forEach((lead, index) => {
                const error = validateLead(lead, index + 2); // +2 for header and 0-index
                if (error) {
                    validationErrors.push({
                        row: index + 2,
                        data: lead,
                        error
                    });
                }
            });

            // Add validation errors to state immediately
            if (validationErrors.length > 0) {
                setUploadState(prev => ({
                    ...prev,
                    processed: validationErrors.length,
                    failed: validationErrors.length,
                    errors: validationErrors
                }));
            }

            // If all leads have validation errors, stop
            if (validationErrors.length === leads.length) {
                setUploadState(prev => ({
                    ...prev,
                    isProcessing: false,
                    isComplete: true
                }));
                return;
            }

            // Upload in batches of 50 (only valid leads)
            const batchSize = 50;
            const validLeads = leads.filter((_, index) => 
                !validationErrors.some(err => err.row === index + 2)
            );

            for (let i = 0; i < validLeads.length; i += batchSize) {
                if (cancelRef.current) {
                    break;
                }

                const batch = validLeads.slice(i, i + batchSize);
                
                try {
                    const result: BulkUploadResult = await bulkUploadLeads(batch);
                    
                    setUploadState(prev => ({
                        ...prev,
                        processed: Math.min(prev.processed + batch.length, prev.total),
                        successful: prev.successful + result.successful,
                        failed: prev.failed + result.failed,
                        duplicates: prev.duplicates + result.duplicates,
                        errors: [...prev.errors, ...result.errors],
                        duplicateLeads: [...prev.duplicateLeads, ...result.duplicateLeads]
                    }));
                } catch (err: any) {
                    // Batch failed entirely
                    const batchErrors = batch.map((lead, index) => ({
                        row: i + index + 2,
                        data: lead,
                        error: err.message || 'Upload failed'
                    }));
                    
                    setUploadState(prev => ({
                        ...prev,
                        processed: Math.min(prev.processed + batch.length, prev.total),
                        failed: prev.failed + batch.length,
                        errors: [...prev.errors, ...batchErrors]
                    }));
                }

                // Small delay between batches
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            // Mark as complete
            setUploadState(prev => ({
                ...prev,
                isProcessing: false,
                isComplete: true
            }));

            // Trigger success callback if any leads were uploaded
            if (!cancelRef.current) {
                setTimeout(() => {
                    onSuccess();
                }, 500);
            }

        } catch (err: any) {
            setValidationError(err.message || 'Failed to parse Excel file');
            setIsValidating(false);
        }
    };

    const handleCancelUpload = () => {
        cancelRef.current = true;
        setUploadState(prev => ({
            ...prev,
            isProcessing: false,
            isComplete: true
        }));
    };

    const handleProgressClose = () => {
        setShowProgress(false);
        setSelectedFile(null);
        setUploadState({
            total: 0,
            processed: 0,
            successful: 0,
            failed: 0,
            duplicates: 0,
            errors: [],
            duplicateLeads: [],
            isProcessing: false,
            isComplete: false
        });
    };

    const downloadTemplate = async () => {
        // Create XLSX template based on Lead schema using ExcelJS
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Leads Template');

        // Define columns with headers and widths
        worksheet.columns = [
            { header: 'firstName', key: 'firstName', width: 15 },
            { header: 'lastName', key: 'lastName', width: 15 },
            { header: 'email', key: 'email', width: 25 },
            { header: 'phone', key: 'phone', width: 15 },
            { header: 'secondaryPhone', key: 'secondaryPhone', width: 15 },
            { header: 'address', key: 'address', width: 35 },
            { header: 'city', key: 'city', width: 15 },
            { header: 'state', key: 'state', width: 15 },
            { header: 'pincode', key: 'pincode', width: 10 },
            { header: 'sourceType', key: 'sourceType', width: 20 }
        ];

        // Style the header row
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE9ECEF' }
        };

        // Generate and download the file
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { 
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'leads_upload_template.xlsx';
        link.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <>
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Upload Leads from Excel"
            size="lg"
        >
            <div className="space-y-6">
                {/* Template Download */}
                <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-medium text-blue-900">Download Template</h4>
                            <p className="text-sm text-blue-700 mt-1">
                                Use our template to ensure your Excel file has the correct format.
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            leftIcon={Download}
                            onClick={downloadTemplate}
                            size="sm"
                        >
                            Download Template
                        </Button>
                    </div>
                </div>

                {/* File Upload */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        accept=".xlsx, .xls"
                        onChange={handleFileSelect}
                    />

                    {!selectedFile ? (
                        <label htmlFor="file-upload" className="cursor-pointer">
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-sm text-gray-600">
                                <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Excel files only (.xlsx, .xls)
                            </p>
                        </label>
                    ) : (
                        <div className="flex items-center justify-center gap-3">
                            <FileText className="w-8 h-8 text-green-600" />
                            <div className="text-left">
                                <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                                <p className="text-xs text-gray-500">
                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedFile(null)}
                            >
                                Change
                            </Button>
                        </div>
                    )}
                </div>

                {/* Required Format Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Required Format</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                        <li>• File must be in Excel format (.xlsx)</li>
                        <li>• First row should contain column headers (firstName, lastName, email, etc.)</li>
                        <li>• Required columns for upload: <span className="font-medium">firstName, phone, address, city</span></li>
                        <li>• Other columns (lastName, state, pincode, email, secondaryPhone, sourceType) are optional</li>
                        <li>• sourceType values: MANUAL, IMPORT, FIELD_AGENT, ADMIN, COMPANY, etc.</li>
                        <li>• Phone numbers should be 10 digits without country code</li>
                        <li>• Email addresses are optional but must be valid if provided</li>
                    </ul>
                </div>

                {/* Validation Error */}
                {validationError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-red-900">Validation Error</p>
                                <p className="text-sm text-red-700 mt-1">{validationError}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpload}
                        disabled={!selectedFile || isValidating}
                        leftIcon={Upload}
                    >
                        {isValidating ? 'Validating...' : 'Upload Leads'}
                    </Button>
                </div>
            </div>
        </Modal>
        
        {/* Progress Modal */}
        <LeadUploadProgress
            isOpen={showProgress}
            onClose={handleProgressClose}
            total={uploadState.total}
            processed={uploadState.processed}
            successful={uploadState.successful}
            failed={uploadState.failed}
            duplicates={uploadState.duplicates}
            errors={uploadState.errors}
            duplicateLeads={uploadState.duplicateLeads}
            isProcessing={uploadState.isProcessing}
            isComplete={uploadState.isComplete}
            onCancel={handleCancelUpload}
        />
    </>
    );
}
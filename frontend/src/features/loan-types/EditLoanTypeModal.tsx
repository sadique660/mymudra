'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import type { LoanType, UpdateLoanTypeInput } from '@/lib/types/loanTypes';

interface EditLoanTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    loanType: LoanType | null;
    onUpdateLoanType: (id: string, data: UpdateLoanTypeInput) => Promise<void>;
}

export function EditLoanTypeModal({ isOpen, onClose, loanType, onUpdateLoanType }: EditLoanTypeModalProps) {
    const [formData, setFormData] = useState<UpdateLoanTypeInput>({
        name: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (loanType) {
            setFormData({
                name: loanType.name,
                description: loanType.description || '',
            });
            setError(null); // Reset error when loan type changes
        }
    }, [loanType]);

    // Reset error when modal closes
    useEffect(() => {
        if (!isOpen) {
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!loanType) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await onUpdateLoanType(loanType.id, formData);
            onClose();
        } catch (error: any) {
            console.error('Failed to update loan type:', error);
            setError(error.response?.data?.error || error.message || 'Failed to update loan type');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: keyof UpdateLoanTypeInput, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Loan Type"
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Display */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}

                {/* Basic Information */}
                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Loan Type Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name || ''}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="e.g., Home Loan, Personal Loan, Business Loan"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Enter a unique name for this loan type
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Description
                        </label>
                        <textarea
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 resize-none"
                            value={formData.description || ''}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder="Optional description for this loan type"
                            rows={3}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Provide additional details about this loan type (optional)
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name?.trim()}
                    >
                        {isSubmitting ? 'Updating Loan Type...' : 'Update Loan Type'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

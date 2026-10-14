'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import type { CreatePartnerBankInput } from '@/lib/types/partnerBanks';

interface AddPartnerBankModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddPartnerBank: (data: CreatePartnerBankInput) => Promise<void>;
}

export function AddPartnerBankModal({ isOpen, onClose, onAddPartnerBank }: AddPartnerBankModalProps) {
    const [formData, setFormData] = useState<CreatePartnerBankInput>({
        name: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset error when modal closes/opens
    useEffect(() => {
        if (!isOpen) {
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            await onAddPartnerBank(formData);
            setFormData({
                name: '',
                description: '',
            });
            onClose();
        } catch (error: any) {
            console.error('Failed to add partner bank:', error);
            setError(error.response?.data?.error || error.message || 'Failed to add partner bank');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: keyof CreatePartnerBankInput, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add New Partner Bank"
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
                            Partner Bank Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="e.g., HDFC Bank, ICICI Bank, SBI"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Enter a unique name for this partner bank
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
                            placeholder="Optional description for this partner bank"
                            rows={3}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Provide additional details about this partner bank (optional)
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
                        disabled={isSubmitting || !formData.name.trim()}
                    >
                        {isSubmitting ? 'Creating Partner Bank...' : 'Create Partner Bank'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

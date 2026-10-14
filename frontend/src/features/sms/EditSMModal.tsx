'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import type { SM, UpdateSMInput } from '@/lib/types/sms';

interface EditSMModalProps {
    isOpen: boolean;
    onClose: () => void;
    sm: SM | null;
    onUpdateSM: (id: string, data: UpdateSMInput) => Promise<void>;
}

export function EditSMModal({ isOpen, onClose, sm, onUpdateSM }: EditSMModalProps) {
    const [formData, setFormData] = useState<UpdateSMInput>({
        name: '',
        email: '',
        phone: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (sm) {
            setFormData({
                name: sm.name,
                email: sm.email || '',
                phone: sm.phone || '',
            });
            setError(null); // Reset error when sales manager changes
        }
    }, [sm]);

    // Reset error when modal closes
    useEffect(() => {
        if (!isOpen) {
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!sm) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await onUpdateSM(sm.id, formData);
            onClose();
        } catch (error: any) {
            console.error('Failed to update sales manager:', error);
            setError(error.response?.data?.error || error.message || 'Failed to update sales manager');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: keyof UpdateSMInput, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Sales Manager"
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
                            Sales Manager Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name || ''}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="e.g., John Doe, Jane Smith"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Enter a unique name for this sales manager
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <Input
                            type="email"
                            value={formData.email || ''}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="e.g., john.doe@example.com"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Optional email address for this sales manager
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone
                        </label>
                        <Input
                            type="tel"
                            value={formData.phone || ''}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="e.g., +91 9876543210"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Optional phone number for this sales manager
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
                        {isSubmitting ? 'Updating Sales Manager...' : 'Update Sales Manager'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

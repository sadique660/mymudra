'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import type { Location, UpdateLocationInput } from '@/lib/types/locations';

interface EditLocationModalProps {
    isOpen: boolean;
    onClose: () => void;
    location: Location | null;
    onUpdateLocation: (id: string, data: UpdateLocationInput) => Promise<void>;
}

export function EditLocationModal({ isOpen, onClose, location, onUpdateLocation }: EditLocationModalProps) {
    const [formData, setFormData] = useState<UpdateLocationInput>({
        name: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        latitude: undefined,
        longitude: undefined,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (location) {
            setFormData({
                name: location.name,
                address: location.address || '',
                city: location.city || '',
                state: location.state || '',
                pincode: location.pincode || '',
                country: location.country || 'India',
                latitude: location.latitude,
                longitude: location.longitude,
            });
            setError(null); // Reset error when location changes
        }
    }, [location]);

    // Reset error when modal closes
    useEffect(() => {
        if (!isOpen) {
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await onUpdateLocation(location.id, formData);
            onClose();
        } catch (error: any) {
            console.error('Failed to update location:', error);
            setError(error.response?.data?.error || error.message || 'Failed to update location');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: keyof UpdateLocationInput, value: string | number | undefined) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Location"
            size="lg"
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
                            Location Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name || ''}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="e.g., Mumbai Office, Delhi Branch"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Address
                        </label>
                        <Input
                            type="text"
                            value={formData.address || ''}
                            onChange={(e) => handleChange('address', e.target.value)}
                            placeholder="Enter complete address"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                City
                            </label>
                            <Input
                                type="text"
                                value={formData.city || ''}
                                onChange={(e) => handleChange('city', e.target.value)}
                                placeholder="Enter city"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                State
                            </label>
                            <Input
                                type="text"
                                value={formData.state || ''}
                                onChange={(e) => handleChange('state', e.target.value)}
                                placeholder="Enter state"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Pincode
                            </label>
                            <Input
                                type="text"
                                value={formData.pincode || ''}
                                onChange={(e) => handleChange('pincode', e.target.value)}
                                placeholder="Enter pincode"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Country
                            </label>
                            <Input
                                type="text"
                                value={formData.country || 'India'}
                                onChange={(e) => handleChange('country', e.target.value)}
                                placeholder="Enter country"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Latitude (Optional)
                            </label>
                            <Input
                                type="number"
                                step="any"
                                value={formData.latitude ?? ''}
                                onChange={(e) => handleChange('latitude', e.target.value ? parseFloat(e.target.value) : undefined)}
                                placeholder="e.g., 19.0760"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Longitude (Optional)
                            </label>
                            <Input
                                type="number"
                                step="any"
                                value={formData.longitude ?? ''}
                                onChange={(e) => handleChange('longitude', e.target.value ? parseFloat(e.target.value) : undefined)}
                                placeholder="e.g., 72.8777"
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name}
                    >
                        {isSubmitting ? 'Updating Location...' : 'Update Location'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

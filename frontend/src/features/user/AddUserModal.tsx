'use client';

import { useState, useEffect } from 'react';
import { User } from '@/lib/types/users';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { api } from '@/shared/api/api';
import type { Location } from '@/lib/types/locations';

interface AddUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddUser: (userData: { name: string; email: string; mobile: string; dateOfBirth: string; workLocationId: string; }) => void;
}

export function AddUserModal({ isOpen, onClose, onAddUser }: AddUserModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        dateOfBirth: '',
        workLocationId: '',
    });
    const [locations, setLocations] = useState<Location[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && locations.length === 0) {
            loadLocations();
        }
    }, [isOpen]);

    const loadLocations = async () => {
        try {
            setIsLoadingLocations(true);
            setLocationError(null);
            const response = await api.get<{ items: Location[] }>('/locations?isActive=true');
            // Filter active locations on client side as backup
            const activeLocations = (response.data.items || []).filter(location => location.isActive);
            setLocations(activeLocations);
        } catch (error: any) {
            console.error('Failed to load locations:', error);
            setLocationError('Failed to load locations. You can still create user without location.');
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            onAddUser({
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                dateOfBirth: formData.dateOfBirth,
                workLocationId: formData.workLocationId,
            });

            setFormData({ name: '', email: '', mobile: '', dateOfBirth: '', workLocationId: '' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Add New User"
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Full Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="Enter full name"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email Address *
                        </label>
                        <Input
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="Enter email address"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mobile Number *
                            </label>
                            <Input
                                type="tel"
                                value={formData.mobile}
                                onChange={(e) => handleChange('mobile', e.target.value)}
                                placeholder="Enter mobile number"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date of Birth *
                            </label>
                            <Input
                                type="date"
                                value={formData.dateOfBirth}
                                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Work Location *
                        </label>
                        {locationError && (
                            <div className="mb-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
                                {locationError}
                            </div>
                        )}
                        <select
                            value={formData.workLocationId}
                            onChange={(e) => handleChange('workLocationId', e.target.value)}
                            disabled={isLoadingLocations}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                            <option value="">
                                {isLoadingLocations ? 'Loading locations...' : 'Select a location'}
                            </option>
                            {locations.map(location => (
                                <option key={location.id} value={location.id}>
                                    {location.name} {location.city ? `- ${location.city}` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name || !formData.email || !formData.mobile || !formData.dateOfBirth || !formData.workLocationId}
                    >
                        {isSubmitting ? 'Creating User...' : 'Create User'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
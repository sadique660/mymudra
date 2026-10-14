'use client';

import { useState, useEffect } from 'react';
import { User } from '@/lib/types/users';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { api } from '@/shared/api/api';
import type { Location } from '@/lib/types/locations';

interface EditUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    onUpdateUser: (userId: string, userData: Partial<User>) => void;
}

export function EditUserModal({ isOpen, onClose, user, onUpdateUser }: EditUserModalProps) {
    // Convert ISO date to YYYY-MM-DD format for HTML date input
    const formatDateForInput = (isoDate: string) => {
        if (!isoDate) return '';
        return isoDate.split('T')[0];
    };

    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        dateOfBirth: formatDateForInput(user.dateOfBirth),
        workLocationId: (user as any).workLocationId || '',
    });
    const [locations, setLocations] = useState<Location[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadLocations();
        }
    }, [isOpen]);

    const loadLocations = async () => {
        try {
            setIsLoadingLocations(true);
            setLocationError(null);
            const response = await api.get<{ items: Location[] }>('/locations?isActive=true');
            setLocations(response.data.items || []);
        } catch (error: any) {
            console.error('Failed to load locations:', error);
            setLocationError('Failed to load locations. You can still update user without changing location.');
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // TODO: Add API call here to update user
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            onUpdateUser(user.id, formData);
        } catch (error) {
            console.error('Failed to update user:', error);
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
            title={`Update User - ${user.name}`}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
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

                    {/* Role and Status removed from update per requirements */}
                </div>

                {/* Permissions not editable here; use Assign Role */}

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name || !formData.email || !formData.mobile || !formData.dateOfBirth || !formData.workLocationId}
                    >
                        {isSubmitting ? 'Updating...' : 'Update User'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
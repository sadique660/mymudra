'use client';

import { useState, useEffect } from 'react';
import { User, Role } from '@/lib/types/users';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Checkbox } from '@/shared/ui/checkbox/Checkbox';
import { api } from '@/shared/api/api';

interface AssignRoleModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    onRoleAssigned: (userId: string, roles: string[]) => void;
}

export function AssignRoleModal({ isOpen, onClose, user, onRoleAssigned }: AssignRoleModalProps) {
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch roles from backend when modal opens
    useEffect(() => {
        if (isOpen) {
            fetchRoles();
        }
    }, [isOpen]);

    const fetchRoles = async () => {
        setIsLoading(true);
        try {
            const response = await api.get<{ items: Role[] }>('/users/roles');
            setRoles(response.data.items || []);
            // Initialize with user's current role if available
            if (user.role) {
                setSelectedRoles([user.role.toUpperCase()]);
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRoleToggle = (roleName: string) => {
        setSelectedRoles(prev => 
            prev.includes(roleName)
                ? prev.filter(r => r !== roleName)
                : [...prev, roleName]
        );
    };

    const handleSubmit = async () => {
        if (selectedRoles.length === 0) {
            alert('Please select at least one role');
            return;
        }

        setIsSubmitting(true);
        try {
            onRoleAssigned(user.id, selectedRoles);
            onClose();
        } catch (error) {
            console.error('Failed to assign roles:', error);
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Assign Roles to ${user.name}`}
            size="md"
        >
            <div className="space-y-6">
                {isLoading ? (
                    <div className="text-center py-8">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <p className="mt-2 text-sm text-gray-500">Loading roles...</p>
                    </div>
                ) : (
                    <>
                        {/* Role Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Select Roles (Multiple Selection Allowed)
                            </label>
                            <p className="text-sm text-gray-500 mb-4">
                                You can assign multiple roles to this user. Permissions are managed through the Roles page.
                            </p>
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {roles.map(role => (
                                    <label
                                        key={role.id}
                                        className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-all hover:border-blue-300 ${
                                            selectedRoles.includes(role.name)
                                                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                                                : 'border-gray-200'
                                        }`}
                                    >
                                        <Checkbox
                                            checked={selectedRoles.includes(role.name)}
                                            onChange={() => handleRoleToggle(role.name)}
                                        />
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{role.name}</div>
                                            {role.description && (
                                                <div className="text-sm text-gray-500 mt-1">
                                                    {role.description}
                                                </div>
                                            )}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-2">Summary</h4>
                            <div className="text-sm text-gray-600 space-y-1">
                                <div>
                                    Selected Roles: <strong>{selectedRoles.length}</strong>
                                </div>
                                {selectedRoles.length > 0 && (
                                    <div className="mt-2">
                                        <span className="text-xs text-gray-500">Roles: </span>
                                        {selectedRoles.map((role, idx) => (
                                            <span key={role} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-1 mb-1">
                                                {role}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-4">
                            <Button variant="outline" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting || selectedRoles.length === 0}
                            >
                                {isSubmitting ? 'Assigning...' : 'Assign Roles'}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
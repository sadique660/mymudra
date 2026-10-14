'use client';

import { useState, useEffect } from 'react';
import { Role } from '@/lib/types/rbac';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDate } from '@/lib/utils/timezone';
import { Input } from '@/shared/ui/input/Input';

interface RoleFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    role?: Role | null;
    onSave: (role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export function RoleFormModal({ isOpen, onClose, role, onSave }: RoleFormModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (role) {
            setFormData({
                name: role.name,
                description: role.description,
            });
        } else {
            setFormData({
                name: '',
                description: '',
            });
        }
    }, [role]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // TODO: Add API call here
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            onSave({
                ...formData,
                permissions: role?.permissions || [],
                isSystem: false,
                userCount: role?.userCount || 0,
            });
        } catch (error) {
            console.error('Failed to save role:', error);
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
            title={role ? `Edit Role - ${role.name}` : 'Create New Role'}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Role Name *
                    </label>
                    <Input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g., Sales Manager, Support Agent"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                    </label>
                    <textarea
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px] resize-none"
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Describe what this role can do and who should have it..."
                        required
                    />
                </div>

                {role && (
                    <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Role Information</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                            <div>ID: <code className="bg-gray-100 px-1 rounded">{role.id}</code></div>
                            <div>Users with this role: <strong>{role.userCount}</strong></div>
                            <div>Permissions assigned: <strong>{role.permissions.length}</strong></div>
                            <div>Created: {formatISTDate(role.createdAt)}</div>
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name || !formData.description}
                    >
                        {isSubmitting ? 'Saving...' : (role ? 'Update Role' : 'Create Role')}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
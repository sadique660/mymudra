'use client';

import { useState } from 'react';
import { Permission } from '@/lib/types/rbac';
import { api } from '@/shared/api/api';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';

interface PermissionFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (permission: Omit<Permission, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export function PermissionFormModal({ isOpen, onClose, onSave }: PermissionFormModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        module: 'frontend',
        action: 'read' as 'read' | 'write' | 'delete' | 'manage',
        resource: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await api.post('/admin/permissions', formData);
            onSave(formData);
            // Reset form
            setFormData({
                name: '',
                description: '',
                category: '',
                module: 'frontend',
                action: 'read',
                resource: '',
            });
        } catch (error) {
            console.error('Failed to create permission:', error);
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

    const modules = ['frontend', 'mobile', 'api'];
    const actions = ['read', 'write', 'delete', 'manage'];
    const categories = ['Dashboard', 'Leads', 'Users', 'Reports', 'RBAC', 'Mobile', 'API'];

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Permission"
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name *
                        </label>
                        <Input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            placeholder="e.g., View Leads, Manage Users"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Category *
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.category}
                            onChange={(e) => handleChange('category', e.target.value)}
                            required
                        >
                            <option value="">Select Category</option>
                            {categories.map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description *
                    </label>
                    <textarea
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px] resize-none"
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Describe what this permission allows..."
                        required
                    />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Module *
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.module}
                            onChange={(e) => handleChange('module', e.target.value)}
                            required
                        >
                            {modules.map(module => (
                                <option key={module} value={module}>{module}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Action *
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.action}
                            onChange={(e) => handleChange('action', e.target.value as any)}
                            required
                        >
                            {actions.map(action => (
                                <option key={action} value={action}>{action}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Resource *
                        </label>
                        <Input
                            type="text"
                            value={formData.resource}
                            onChange={(e) => handleChange('resource', e.target.value)}
                            placeholder="e.g., leads, users, reports"
                            required
                        />
                    </div>
                </div>

                {/* Preview */}
                <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Permission Preview</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                        <div>ID: <code className="bg-gray-100 px-1 rounded">
                            {formData.resource}:{formData.action}
                        </code></div>
                        <div>Full Permission: <code className="bg-gray-100 px-1 rounded">
                            {formData.module}:{formData.resource}:{formData.action}
                        </code></div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.name || !formData.description ||
                            !formData.category || !formData.resource}
                    >
                        {isSubmitting ? 'Creating...' : 'Create Permission'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
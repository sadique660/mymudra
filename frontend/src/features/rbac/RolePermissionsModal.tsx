'use client';

import { useState, useEffect } from 'react';
import { Role, Permission } from '@/lib/types/rbac';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Checkbox } from '@/shared/ui/checkbox/Checkbox';
import { Badge } from '@/shared/ui/badge/Badge';

interface RolePermissionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    role: Role;
    permissions: Permission[];
    onSave: (roleId: string, permissionIds: string[]) => void;
}

export function RolePermissionsModal({
    isOpen,
    onClose,
    role,
    permissions,
    onSave
}: RolePermissionsModalProps) {
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedModule, setSelectedModule] = useState<string>('all');

    useEffect(() => {
        if (isOpen && role) {
            // Reset to role's current permissions when modal opens
            setSelectedPermissions(role.permissions || []);
            setSearchTerm('');
            setSelectedModule('all');
        }
    }, [isOpen, role]);

    // Group permissions by category
    const permissionsByCategory = permissions.reduce((acc, permission) => {
        if (!acc[permission.category]) {
            acc[permission.category] = [];
        }
        acc[permission.category].push(permission);
        return acc;
    }, {} as Record<string, Permission[]>);

    // Filter permissions based on search and module
    const filteredCategories = Object.entries(permissionsByCategory).reduce((acc, [category, categoryPermissions]) => {
        const filtered = categoryPermissions.filter(permission =>
            permission.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (selectedModule === 'all' || permission.module === selectedModule)
        );

        if (filtered.length > 0) {
            acc[category] = filtered;
        }

        return acc;
    }, {} as Record<string, Permission[]>);

    const handlePermissionToggle = (permissionId: string) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleSelectAllInCategory = (category: string, select: boolean) => {
        const categoryPermissions = permissionsByCategory[category]?.map(p => p.id) || [];

        if (select) {
            setSelectedPermissions(prev => [
                ...new Set([...prev, ...categoryPermissions])
            ]);
        } else {
            setSelectedPermissions(prev =>
                prev.filter(id => !categoryPermissions.includes(id))
            );
        }
    };

    const isCategorySelected = (category: string) => {
        const categoryPermissions = permissionsByCategory[category]?.map(p => p.id) || [];
        return categoryPermissions.every(permission =>
            selectedPermissions.includes(permission)
        );
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);

        try {
            // Call parent handler which now persists to backend
            onSave(role.id, selectedPermissions);
            onClose();
        } catch (error) {
            console.error('Failed to update role permissions:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getModuleBadges = () => {
        const modules = new Set(permissions.map(p => p.module));
        return Array.from(modules);
    };

    const getActionVariant = (action: string) => {
        const variants: { [key: string]: 'default' | 'primary' | 'success' | 'warning' | 'error' } = {
            read: 'primary',
            write: 'success',
            delete: 'error',
            manage: 'warning',
        };
        return variants[action] || 'default';
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Manage Permissions - ${role.name}`}
            size="xl"
        >
            <div className="space-y-6">
                {/* Summary */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-medium text-blue-900">Role Permissions Summary</h4>
                            <p className="text-sm text-blue-700 mt-1">
                                {selectedPermissions.length} of {permissions.length} permissions selected
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-medium text-blue-900">Modules</div>
                            <div className="flex gap-1 mt-1">
                                {getModuleBadges().map(module => (
                                    <Badge key={module} variant="primary" className="text-xs capitalize">
                                        {module}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Search Permissions
                        </label>
                        <input
                            type="text"
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Search by permission name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Filter by Module
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={selectedModule}
                            onChange={(e) => setSelectedModule(e.target.value)}
                        >
                            <option value="all">All Modules</option>
                            {getModuleBadges().map(module => (
                                <option key={module} value={module}>{module}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Permissions List */}
                <div className="max-h-96 overflow-y-auto border rounded-lg divide-y">
                    {Object.entries(filteredCategories).map(([category, categoryPermissions]) => (
                        <div key={category} className="bg-gray-50">
                            <div className="flex items-center justify-between p-4 border-b">
                                <h4 className="font-medium text-gray-900">{category}</h4>
                                <button
                                    type="button"
                                    onClick={() => handleSelectAllInCategory(category, !isCategorySelected(category))}
                                    className="text-sm text-blue-600 hover:text-blue-800"
                                >
                                    {isCategorySelected(category) ? 'Deselect All' : 'Select All'}
                                </button>
                            </div>

                            <div className="p-4 space-y-3">
                                {categoryPermissions.map(permission => (
                                    <label
                                        key={permission.id}
                                        className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                                    >
                                        <Checkbox
                                            checked={selectedPermissions.includes(permission.id)}
                                            onChange={() => handlePermissionToggle(permission.id)}
                                            className="mt-0.5"
                                        />

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-medium text-gray-900">{permission.name}</span>
                                                <Badge variant={getActionVariant(permission.action)} className="text-xs capitalize">
                                                    {permission.action}
                                                </Badge>
                                                <Badge variant="default" className="text-xs capitalize">
                                                    {permission.module}
                                                </Badge>
                                            </div>

                                            <p className="text-sm text-gray-600 mb-2">{permission.description}</p>

                                            <div className="text-xs text-gray-500">
                                                Resource: <code className="bg-gray-100 px-1 rounded">{permission.resource}</code>
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t">
                    <div className="text-sm text-gray-600">
                        {selectedPermissions.length} permissions selected
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Saving...' : 'Save Permissions'}
                        </Button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
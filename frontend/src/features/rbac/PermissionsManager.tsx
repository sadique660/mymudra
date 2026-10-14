'use client';

import { useState } from 'react';
import { Plus, Search, Filter, Edit, Trash2 } from 'lucide-react';
import { Permission } from '@/lib/types/rbac';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDateDMY } from '@/lib/utils/timezone';
import { Input } from '@/shared/ui/input/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card/Card';
import { Badge } from '@/shared/ui/badge/Badge';
import { PermissionFormModal } from '@/features/rbac/PermissionFormModal';

interface PermissionsManagerProps {
    permissions: Permission[];
    onPermissionCreate: (permission: Omit<Permission, 'id' | 'createdAt' | 'updatedAt'>) => void;
    // COMMENTED OUT - Uncomment when needed
    // onPermissionUpdate?: (permission: Permission) => void;
    // onPermissionDelete?: (permissionId: string) => void;
}

export function PermissionsManager({ 
    permissions, 
    onPermissionCreate,
    // COMMENTED OUT - Uncomment when needed
    // onPermissionUpdate,
    // onPermissionDelete 
}: PermissionsManagerProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedModule, setSelectedModule] = useState<string>('all');
    // COMMENTED OUT - Uncomment when needed
    // const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
    // const [deletingPermission, setDeletingPermission] = useState<Permission | null>(null);

    // Get unique categories and modules for filters
    const categories = Array.from(new Set(permissions.map(p => p.category)));
    const modules = Array.from(new Set(permissions.map(p => p.module)));

    // Filter permissions
    const filteredPermissions = permissions.filter(permission => {
        const matchesSearch =
            permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            permission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            permission.resource.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || permission.category === selectedCategory;
        const matchesModule = selectedModule === 'all' || permission.module === selectedModule;

        return matchesSearch && matchesCategory && matchesModule;
    });

    // Group permissions by category
    const permissionsByCategory = filteredPermissions.reduce((acc, permission) => {
        if (!acc[permission.category]) {
            acc[permission.category] = [];
        }
        acc[permission.category].push(permission);
        return acc;
    }, {} as Record<string, Permission[]>);

    const getActionVariant = (action: string) => {
        const variants: { [key: string]: 'default' | 'primary' | 'success' | 'warning' | 'error' } = {
            read: 'primary',
            write: 'success',
            delete: 'error',
            manage: 'warning',
        };
        return variants[action] || 'default';
    };

    const getModuleVariant = (module: string) => {
        const variants: { [key: string]: 'default' | 'primary' | 'success' | 'warning' } = {
            frontend: 'primary',
            mobile: 'success',
            api: 'warning',
        };
        return variants[module] || 'default';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Permissions Library</h2>
                    <p className="text-gray-600 mt-1">
                        System-wide permissions that can be assigned to roles across all platforms
                    </p>
                </div>

                <Button
                    leftIcon={Plus}
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    Add Permission
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="md:col-span-2">
                            <Input
                                leftIcon={Search}
                                placeholder="Search permissions by name, description, or resource..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div>
                            <select
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="all">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <select
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={selectedModule}
                                onChange={(e) => setSelectedModule(e.target.value)}
                            >
                                <option value="all">All Modules</option>
                                {modules.map(module => (
                                    <option key={module} value={module}>{module}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Permissions by Category */}
            <div className="space-y-6">
                {Object.entries(permissionsByCategory).map(([category, categoryPermissions]) => (
                    <Card key={category}>
                        <CardHeader>
                            <CardTitle className="text-lg">{category}</CardTitle>
                            <p className="text-sm text-gray-600">
                                {categoryPermissions.length} permission(s) in this category
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {categoryPermissions.map((permission) => (
                                    <div
                                        key={permission.id}
                                        className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <h4 className="font-medium text-gray-900">{permission.name}</h4>
                                            <Badge variant={getActionVariant(permission.action)} className="text-xs capitalize">
                                                {permission.action}
                                            </Badge>
                                        </div>

                                        <p className="text-sm text-gray-600 mb-3">{permission.description}</p>

                                        {/* COMMENTED OUT - Uncomment when needed */}
                                        {/* <div className="flex items-center gap-2 mb-3">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setEditingPermission(permission)}
                                            >
                                                <Edit className="w-3 h-3" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setDeletingPermission(permission)}
                                                className="text-red-600 border-red-200 hover:bg-red-50"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div> */}

                                        <div className="flex items-center justify-between text-xs text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <Badge variant={getModuleVariant(permission.module)} className="text-xs">
                                                    {permission.module}
                                                </Badge>
                                                <span>{permission.resource}</span>
                                            </div>
                                            <span>
                                                {formatISTDateDMY(permission.updatedAt)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {filteredPermissions.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-500">No permissions found</div>
                        <div className="text-sm text-gray-400 mt-1">
                            Try adjusting your search or filters
                        </div>
                    </div>
                )}
            </div>

            {/* Create Permission Modal */}
            <PermissionFormModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSave={onPermissionCreate}
            />
        </div>
    );
}
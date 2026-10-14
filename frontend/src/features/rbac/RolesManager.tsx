'use client';

import { useState } from 'react';
import { Plus, Users, Edit, Trash2, Key } from 'lucide-react';
import { Role, Permission } from '@/lib/types/rbac';
import { Button } from '@/shared/ui/button/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card/Card';
import { Badge } from '@/shared/ui/badge/Badge';
import { RoleFormModal } from '@/features/rbac/RoleFormModal';
import { RolePermissionsModal } from '@/features/rbac/RolePermissionsModal';
import { DeleteRoleModal } from '@/features/rbac/DeleteRoleModal';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface RolesManagerProps {
    roles: Role[];
    permissions: Permission[];
    onRoleUpdate: (role: Role) => void;
    onRoleCreate: (role: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => void;
    onRoleDelete: (roleId: string) => void;
    onRolePermissionsUpdate: (roleId: string, permissionIds: string[]) => Promise<void>;
}

export function RolesManager({
    roles,
    permissions,
    onRoleUpdate,
    onRoleCreate,
    onRoleDelete,
    onRolePermissionsUpdate
}: RolesManagerProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [managingPermissions, setManagingPermissions] = useState<Role | null>(null);
    const [deletingRole, setDeletingRole] = useState<Role | null>(null);

    const handleEdit = (role: Role) => {
        setEditingRole(role);
    };

    const handleManagePermissions = (role: Role) => {
        setManagingPermissions(role);
    };

    const handleDelete = (role: Role) => {
        setDeletingRole(role);
    };

    const handleSaveRole = (roleData: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
        if (editingRole) {
            onRoleUpdate({
                ...editingRole,
                ...roleData,
                updatedAt: new Date().toISOString(),
            });
        } else {
            onRoleCreate(roleData);
        }
        setEditingRole(null);
        setIsCreateModalOpen(false);
    };

    const handleSavePermissions = async (roleId: string, permissionIds: string[]) => {
        try {
            await onRolePermissionsUpdate(roleId, permissionIds);
            setManagingPermissions(null);
        } catch (error) {
            console.error('Failed to save permissions:', error);
            // Keep modal open on error so user can retry
        }
    };

    const getModuleBadges = (role: Role) => {
        const modules = new Set<string>();
        (role.permissions || []).forEach(permissionId => {
            const permission = permissions.find(p => p.id === permissionId);
            if (permission) {
                modules.add(permission.module);
            }
        });
        return Array.from(modules);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Roles Management</h2>
                    <p className="text-gray-600 mt-1">
                        Create and manage roles with specific permissions for different user types
                    </p>
                </div>

                <Button
                    leftIcon={Plus}
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    Create Role
                </Button>
            </div>

            {/* Roles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roles.map((role) => (
                    <Card key={role.id} className="hover:shadow-lg transition-shadow duration-200">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        {role.name}
                                        {role.isSystem && (
                                            <Badge variant="primary" className="text-xs">
                                                System
                                            </Badge>
                                        )}
                                    </CardTitle>
                                    <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {/* Role Stats */}
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-1 text-gray-600">
                                    <Users className="w-4 h-4" />
                                    <span>{role.userCount} users</span>
                                </div>
                                {/* <div className="flex items-center gap-1 text-gray-600">
                                    <Key className="w-4 h-4" />
                                    <span>{(role.permissions || []).length} permissions</span>
                                </div> */}
                            </div>

                            {/* Module Badges */}
                            <div className="flex flex-wrap gap-1">
                                {getModuleBadges(role).map(module => (
                                    <Badge key={module} variant="default" className="text-xs capitalize">
                                        {module}
                                    </Badge>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 pt-2">
                                {/* <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1"
                                    onClick={() => handleManagePermissions(role)}
                                >
                                    Permissions
                                </Button> */}

                                {!role.isSystem && (
                                    <div className='flex justify-between gap-4'>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEdit(role)}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDelete(role)}
                                            className="text-red-600 border-red-200 hover:bg-red-50"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Last Updated */}
                            <div className="text-xs text-gray-500 border-t pt-2">
                                Updated {formatISTDateDMY(role.updatedAt)}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Modals */}
            <RoleFormModal
                isOpen={isCreateModalOpen || !!editingRole}
                onClose={() => {
                    setIsCreateModalOpen(false);
                    setEditingRole(null);
                }}
                role={editingRole}
                onSave={handleSaveRole}
            />

            {managingPermissions && (
                <RolePermissionsModal
                    isOpen={!!managingPermissions}
                    onClose={() => setManagingPermissions(null)}
                    role={managingPermissions}
                    permissions={permissions}
                    onSave={handleSavePermissions}
                />
            )}

            {deletingRole && (
                <DeleteRoleModal
                    isOpen={!!deletingRole}
                    onClose={() => setDeletingRole(null)}
                    role={deletingRole}
                    onDelete={(roleId: string) => {
                        onRoleDelete(roleId);
                        setDeletingRole(null);
                    }}
                />
            )}
        </div>
    );
}
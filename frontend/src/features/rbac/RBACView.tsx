'use client';

import { useEffect, useState } from 'react';
import { Shield, Users, Key } from 'lucide-react';
import { Role, Permission } from '@/lib/types/rbac';
import { Button } from '@/shared/ui/button/Button';
import { RolesManager } from '@/features/rbac/RolesManager';
import { PermissionsManager } from '@/features/rbac/PermissionsManager';
import { api } from '@/shared/api/api';

type ViewMode = 'roles' | 'permissions';

export function RBACView() {
    const [viewMode, setViewMode] = useState<ViewMode>('roles');
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);

    const loadRolesAndPermissions = async () => {
        // Fetch roles first so UI can render even if permissions fail
        const rolesRes = await api.get<any[]>('/admin/roles');
        const serverRoles = rolesRes.data || [];

        // Fetch permissions for each role
        const rolesWithPermissions = await Promise.all(serverRoles.map(async (r: any) => {
            try {
                const permsRes = await api.get<any[]>(`/admin/roles/${r.id}/permissions`);
                const rolePermissions = permsRes.data || [];
                // Map RolePermission records to Permission IDs
                // Backend returns { id, resource, action, permissionId }
                const permissionIds = rolePermissions
                    .map((p: any) => p.permissionId)
                    .filter((id: string | null) => id !== null && id !== undefined);

                console.log(`[RBAC] Loaded ${permissionIds.length} permissions for role ${r.name}`);

                return {
                    id: r.id,
                    name: r.name,
                    description: r.description || '',
                    permissions: permissionIds,
                    isSystem: String(r.name).toUpperCase() === 'ADMIN',
                    userCount: r._count?.users ?? 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };
            } catch (e) {
                console.warn(`[RBAC] Failed to load permissions for role ${r.name}`, e);
                return {
                    id: r.id,
                    name: r.name,
                    description: r.description || '',
                    permissions: [],
                    isSystem: String(r.name).toUpperCase() === 'ADMIN',
                    userCount: r._count?.users ?? 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };
            }
        }));

        setRoles(rolesWithPermissions);

        try {
            const permsRes = await api.get<Permission[]>('/admin/permissions');
            setPermissions(permsRes.data || []);
        } catch (e) {
            // permissions table might be missing; do not block roles view
            console.warn('[RBAC] Failed to load permissions', e);
            setPermissions([]);
        }
    };

    useEffect(() => {
        loadRolesAndPermissions().catch(console.error);
    }, []);

    const handleRoleUpdate = async (updatedRole: Role) => {
        try {
            await api.put(`/admin/roles/${updatedRole.id}`, {
                name: updatedRole.name,
                description: updatedRole.description
            });
            setRoles(prev => prev.map(role =>
                role.id === updatedRole.id ? updatedRole : role
            ));
        } catch (error) {
            console.error('Failed to update role:', error);
        }
    };

    const handleRoleCreate = async (newRole: Omit<Role, 'id' | 'createdAt' | 'updatedAt'>) => {
        const res = await api.post<Role>('/admin/roles', newRole);
        setRoles(prev => [...prev, res.data]);
    };

    const handleRoleDelete = async (roleId: string) => {
        await api.delete(`/admin/roles/${roleId}`);
        setRoles(prev => prev.filter(role => role.id !== roleId));
    };

    const handleRolePermissionsUpdate = async (roleId: string, permissionIds: string[]) => {
        try {
            console.log(`[RBAC] Saving ${permissionIds.length} permissions for role`);

            // Map permission IDs to permission objects with resource and action
            const permissionsToSave = permissionIds
                .map(id => permissions.find(p => p.id === id))
                .filter(p => p) // Filter out any nulls
                .map(p => ({
                    resource: p!.resource,
                    action: p!.action,
                    permissionId: p!.id
                }));

            // console.log('[RBAC] Permissions to save:', permissionsToSave);

            await api.post(`/admin/roles/${roleId}/permissions`, {
                permissions: permissionsToSave
            });

            // console.log('[RBAC] Permissions saved successfully, reloading...');

            // Reload roles to get fresh data from backend
            await loadRolesAndPermissions();
        } catch (error) {
            console.error('Failed to update role permissions:', error);
            throw error;
        }
    };

    const handlePermissionCreate = async (newPermission: Omit<Permission, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await api.post<Permission>('/admin/permissions', newPermission);
            setPermissions(prev => [...prev, res.data]);
        } catch (error) {
            console.error('Failed to create permission:', error);
        }
    };

    // COMMENTED OUT - Uncomment when needed
    // const handlePermissionUpdate = async (updatedPermission: Permission) => {
    //     try {
    //         await api.put(`/admin/permissions/${updatedPermission.id}`, {
    //             name: updatedPermission.name,
    //             description: updatedPermission.description,
    //             category: updatedPermission.category,
    //             module: updatedPermission.module,
    //             action: updatedPermission.action,
    //             resource: updatedPermission.resource
    //         });
    //         setPermissions(prev => prev.map(perm =>
    //             perm.id === updatedPermission.id ? updatedPermission : perm
    //         ));
    //     } catch (error) {
    //         console.error('Failed to update permission:', error);
    //     }
    // };

    // COMMENTED OUT - Uncomment when needed
    // const handlePermissionDelete = async (permissionId: string) => {
    //     try {
    //         await api.delete(`/admin/permissions/${permissionId}`);
    //         setPermissions(prev => prev.filter(perm => perm.id !== permissionId));
    //     } catch (error) {
    //         console.error('Failed to delete permission:', error);
    //     }
    // };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Role-Based Access Control</h1>
                    <p className="text-gray-600 mt-2">
                        Manage roles, permissions, and access control across web and mobile platforms
                    </p>
                </div>
            </div>

            {/* View Mode Toggle */}
            <div className="bg-white rounded-lg border border-gray-200 p-1 inline-flex">
                <Button
                    variant={viewMode === 'roles' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={Users}
                    onClick={() => setViewMode('roles')}
                    className="px-4"
                >
                    Roles Management
                </Button>
                {/* <Button
                    variant={viewMode === 'permissions' ? 'default' : 'ghost'}
                    size="sm"
                    leftIcon={Key}
                    onClick={() => setViewMode('permissions')}
                    className="px-4"
                >
                    Permissions Library
                </Button> */}
            </div>

            {/* Content */}
            {viewMode === 'roles' && (
                <RolesManager
                    roles={roles}
                    permissions={permissions}
                    onRoleUpdate={handleRoleUpdate}
                    onRoleCreate={handleRoleCreate}
                    onRoleDelete={handleRoleDelete}
                    onRolePermissionsUpdate={handleRolePermissionsUpdate}
                />
            )}

            {viewMode === 'permissions' && (
                <PermissionsManager
                    permissions={permissions}
                    onPermissionCreate={handlePermissionCreate}
                // COMMENTED OUT - Uncomment when needed
                // onPermissionUpdate={handlePermissionUpdate}
                // onPermissionDelete={handlePermissionDelete}
                />
            )}

            {/* System Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                        <h4 className="font-medium text-blue-900">RBAC System Information</h4>
                        <p className="text-sm text-blue-700 mt-1">
                            This system supports multiple roles per user and cross-platform permissions (Web, Mobile, API).
                            Users get the union of permissions from all assigned roles.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
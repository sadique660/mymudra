import { Permission, Role } from '@/lib/types/rbac';

export const hasPermission = (
    userPermissions: string[],
    allPermissions: Permission[],
    check: { resource: string; action: string; module?: string }
): boolean => {
    const requiredPermission = allPermissions.find(p =>
        p.resource === check.resource &&
        p.action === check.action &&
        (!check.module || p.module === check.module)
    );

    return requiredPermission ? userPermissions.includes(requiredPermission.id) : false;
};

export const getUserPermissions = (userRoles: Role[], allPermissions: Permission[]): string[] => {
    const permissionSet = new Set<string>();

    userRoles.forEach(role => {
        role.permissions.forEach(permissionId => {
            permissionSet.add(permissionId);
        });
    });

    return Array.from(permissionSet);
};

export const filterAllowedRoutes = (
    allRoutes: any[],
    userPermissions: string[],
    allPermissions: Permission[]
): any[] => {
    return allRoutes.filter(route => {
        if (!route.permission) return true;

        const permissionCheck = typeof route.permission === 'string'
            ? { resource: route.permission, action: 'read' }
            : route.permission;

        return hasPermission(userPermissions, allPermissions, permissionCheck);
    });
};

// Hook for client-side permission checking
export const usePermissions = () => {
    const checkPermission = (check: { resource: string; action: string; module?: string }) => {
        // This would be connected to your auth context
        // For now, return a mock implementation
        return true;
    };

    return { checkPermission };
};
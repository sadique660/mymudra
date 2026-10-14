export interface Permission {
    id: string;
    name: string;
    description: string;
    category: string;
    module: string; // frontend, mobile, api, etc.
    action: 'read' | 'write' | 'delete' | 'manage';
    resource: string;
    createdAt: string;
    updatedAt: string;
}

export interface Role {
    id: string;
    name: string;
    description: string;
    permissions: string[]; // Permission IDs
    isSystem: boolean; // System roles cannot be deleted
    userCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface RolePermission {
    roleId: string;
    permissionId: string;
    granted: boolean;
}

export interface UserRole {
    userId: string;
    roleId: string;
    assignedAt: string;
    assignedBy: string;
}

// For permission checking
export interface PermissionCheck {
    resource: string;
    action: 'read' | 'write' | 'delete' | 'manage';
    module?: string;
}
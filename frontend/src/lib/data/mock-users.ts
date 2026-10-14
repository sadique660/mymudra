import { User, Role, Permission } from '@/lib/types/users';

export const mockUsers: User[] = [
    {
        id: '1',
        slNo: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        mobile: '+91 (555) 123-4567',
        role: 'admin',
        dateOfBirth: '1985-03-15',
        permissions: ['users:read', 'users:write', 'leads:read', 'leads:write'],
        status: 'active',
        createdAt: '2024-01-01',
        lastLogin: '2024-01-15',
    },
    {
        id: '2',
        slNo: 2,
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        mobile: '+1 (555) 987-6543',
        role: 'sales_agent',
        dateOfBirth: '1990-07-22',
        permissions: ['leads:read', 'leads:write'],
        status: 'active',
        createdAt: '2024-01-02',
        lastLogin: '2024-01-14',
    },
    {
        id: '3',
        slNo: 3,
        name: 'Mike Wilson',
        email: 'mike.wilson@example.com',
        mobile: '+1 (555) 456-7890',
        role: 'support_agent',
        dateOfBirth: '1988-11-30',
        permissions: ['leads:read', 'customers:read'],
        status: 'active',
        createdAt: '2024-01-03',
        lastLogin: '2024-01-13',
    },
    {
        id: '4',
        slNo: 4,
        name: 'Emily Davis',
        email: 'emily.davis@example.com',
        mobile: '+1 (555) 234-5678',
        role: 'viewer',
        dateOfBirth: '1992-05-18',
        permissions: ['leads:read'],
        status: 'inactive',
        createdAt: '2024-01-04',
        lastLogin: '2024-01-10',
    },
    // {
    //     id: '4',
    //     slNo: 4,
    //     name: 'Emily Davis',
    //     email: 'emily.davis@example.com',
    //     mobile: '+1 (555) 234-5678',
    //     role: 'viewer',
    //     dateOfBirth: '1990-08-01',
    //     permissions: ['leads:read'],
    //     status: 'inactive',
    //     createdAt: '2024-01-04',
    //     lastLogin: '2024-01-10',
    //     department: 'Marketing',
    // },
];

export const mockRoles: Role[] = [
    {
        id: 'admin',
        name: 'Administrator',
        description: 'Full system access',
        permissions: ['users:read', 'users:write', 'leads:read', 'leads:write', 'reports:read', 'reports:write', 'system:admin'],
    },
    {
        id: 'sales_agent',
        name: 'Sales Agent',
        description: 'Can manage leads and customers',
        permissions: ['leads:read', 'leads:write', 'customers:read', 'customers:write'],
    },
    {
        id: 'support_agent',
        name: 'Support Agent',
        description: 'Can handle customer support',
        permissions: ['leads:read', 'customers:read', 'customers:write', 'tickets:read', 'tickets:write'],
    },
    {
        id: 'viewer',
        name: 'Viewer',
        description: 'Read-only access',
        permissions: ['leads:read', 'customers:read', 'reports:read'],
    },
];

export const mockPermissions: Permission[] = [
    // User permissions
    { id: 'users:read', name: 'View Users', category: 'Users' },
    { id: 'users:write', name: 'Manage Users', category: 'Users' },

    // Lead permissions
    { id: 'leads:read', name: 'View Leads', category: 'Leads' },
    { id: 'leads:write', name: 'Manage Leads', category: 'Leads' },

    // Customer permissions
    { id: 'customers:read', name: 'View Customers', category: 'Customers' },
    { id: 'customers:write', name: 'Manage Customers', category: 'Customers' },

    // Report permissions
    { id: 'reports:read', name: 'View Reports', category: 'Reports' },
    { id: 'reports:write', name: 'Generate Reports', category: 'Reports' },

    // System permissions
    { id: 'system:admin', name: 'System Administration', category: 'System' },

    // Ticket permissions
    { id: 'tickets:read', name: 'View Tickets', category: 'Support' },
    { id: 'tickets:write', name: 'Manage Tickets', category: 'Support' },
];
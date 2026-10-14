export interface User {
    id: string;
    slNo: number;
    name: string;
    email: string;
    mobile: string;
    role: string;
    dateOfBirth: string; // Add this field
    permissions: string[]; // Add this field
    status: 'active' | 'inactive';
    createdAt: string;
    lastLogin?: string;
    department?: string;
    workLocationId?: string;
    workLocation?: {
        id: string;
        name: string;
        city?: string;
    };
    // Add more fields as needed
}

export interface Role {
    id: string;
    name: string;
    permissions: string[];
    description?: string;
}

export interface Permission {
    id: string;
    name: string;
    category: string;
    description?: string;
}

export interface UserFilters {
    search: string;
    role: string | null;
    status: string | null;
}
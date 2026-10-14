// Lead status from Prisma schema
export type LeadStatus = 
    | 'NEW'
    | 'CONTACTED'
    | 'FOLLOW_UP'
    | 'POSTPONED'
    | 'ASSIGNED_TO_SENIOR'
    | 'ASSIGNED_TO_FIELD'
    | 'VISIT_SCHEDULED'
    | 'VISITED'
    | 'CONVERTED'
    | 'LOST'
    | 'INVALID'
    | 'ARCHIVED';

export interface Lead {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    secondaryPhone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    sourceName: string | null;
    sourceId: string | null;
    sourceType: string | null;
    score: number;
    status: LeadStatus;
    statusUpdatedAt: string | null;
    assignedToId: string | null;
    followUpDate: string | null;
    scheduleAt: string | null;
    assignedTo?: {
        id: string;
        name: string | null;
        email: string;
        role: { name: string };
    };
    currentOwner?: {
        id: string;
        name: string | null;
        email: string;
        role?: { name: string };
    };
    createdAt: string;
    updatedAt: string;
    isDeleted: boolean;
}

export interface User {
    id: string;
    name: string | null;
    email: string;
    roleId: string;
    role: {
        id: string;
        name: string;
    };
}

export interface LeadFilters {
    search: string;
    status: LeadStatus | null;
    ownerRole: string | null; // TELECALLER, FIELD_AGENT, SENIOR, etc
    sourceType: string | null;
}
export interface Location {
    id: string;
    name: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        users: number;
    };
}

export interface CreateLocationInput {
    name: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
}

export interface UpdateLocationInput extends Partial<CreateLocationInput> {
    isActive?: boolean;
}

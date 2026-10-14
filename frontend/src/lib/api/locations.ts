import { api } from '@/shared/api/api';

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
    users?: any[];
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

export interface UpdateLocationInput {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    isActive?: boolean;
}

export async function fetchLocations(): Promise<Location[]> {
    const response = await api.get<{ items: Location[] }>('/locations');
    return response.data.items;
}

export async function fetchActiveLocations(): Promise<Location[]> {
    const response = await api.get<{ items: Location[] }>('/locations?isActive=true');
    // Filter active locations on client side as backup
    return (response.data.items || []).filter(location => location.isActive);
}

export async function fetchLocation(id: string): Promise<Location> {
    const response = await api.get<{ location: Location }>(`/locations/${id}`);
    return response.data.location;
}

export async function createLocation(data: CreateLocationInput): Promise<Location> {
    const response = await api.post<{ location: Location }>('/locations', data);
    return response.data.location;
}

export async function updateLocation(id: string, data: UpdateLocationInput): Promise<Location> {
    // Filter out undefined values to prevent them from being sent as null
    const filteredData: Record<string, any> = {};
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredData[key] = value;
        }
    });

    const response = await api.put<{ location: Location }>(`/locations/${id}`, filteredData);
    return response.data.location;
}

export async function deleteLocation(id: string): Promise<void> {
    await api.delete(`/locations/${id}`);
}

export async function toggleLocationActive(id: string): Promise<Location> {
    const response = await api.patch<{ location: Location }>(`/locations/${id}/toggle-active`);
    return response.data.location;
}

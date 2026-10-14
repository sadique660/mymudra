'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import type { Location, CreateLocationInput, UpdateLocationInput } from '@/lib/types/locations';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { LocationsTable } from './LocationsTable';
import { AddLocationModal } from './AddLocationModal';
import { EditLocationModal } from './EditLocationModal';
import { fetchLocations, createLocation, updateLocation, deleteLocation, toggleLocationActive } from '@/lib/api/locations';

export function LocationsView() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadLocations();
    }, []);

    useEffect(() => {
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            setFilteredLocations(
                locations.filter(loc =>
                    loc.name.toLowerCase().includes(query) ||
                    loc.city?.toLowerCase().includes(query) ||
                    loc.state?.toLowerCase().includes(query) ||
                    loc.address?.toLowerCase().includes(query)
                )
            );
        } else {
            setFilteredLocations(locations);
        }
    }, [searchQuery, locations]);

    const loadLocations = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const locationsData = await fetchLocations();
            setLocations(locationsData);
            setFilteredLocations(locationsData);
        } catch (error: any) {
            console.error('Failed to load locations:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to load locations';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddLocation = async (data: CreateLocationInput) => {
        try {
            setError(null);
            const newLocation = await createLocation(data);
            setLocations(prev => [newLocation, ...prev]);
            setFilteredLocations(prev => [newLocation, ...prev]);
            setIsAddModalOpen(false);
        } catch (error: any) {
            console.error('Failed to add location:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to add location';
            setError(errorMessage);
            throw error;
        }
    };

    const handleEditLocation = async (id: string, data: UpdateLocationInput) => {
        try {
            setError(null);
            const updatedLocation = await updateLocation(id, data);
            setLocations(prev => prev.map(loc => loc.id === id ? updatedLocation : loc));
            setFilteredLocations(prev => prev.map(loc => loc.id === id ? updatedLocation : loc));
            setIsEditModalOpen(false);
            setSelectedLocation(null);
        } catch (error: any) {
            console.error('Failed to update location:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to update location';
            setError(errorMessage);
            throw error;
        }
    };

    const handleDeleteLocation = async (id: string) => {
        if (!confirm('Are you sure you want to delete this location? This action cannot be undone.')) {
            return;
        }

        try {
            setError(null);
            await deleteLocation(id);
            setLocations(prev => prev.filter(loc => loc.id !== id));
            setFilteredLocations(prev => prev.filter(loc => loc.id !== id));
        } catch (error: any) {
            console.error('Failed to delete location:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to delete location';
            setError(errorMessage);
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            setError(null);
            const updatedLocation = await toggleLocationActive(id);
            setLocations(prev => prev.map(loc => loc.id === id ? updatedLocation : loc));
            setFilteredLocations(prev => prev.map(loc => loc.id === id ? updatedLocation : loc));
        } catch (error: any) {
            console.error('Failed to toggle location status:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to toggle location status';
            setError(errorMessage);
        }
    };

    const handleEdit = (location: Location) => {
        setSelectedLocation(location);
        setIsEditModalOpen(true);
    };

    return (
        <div className="space-y-6">
            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                    <div className="flex-shrink-0">
                        <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-sm font-medium text-red-800">Error</h3>
                        <div className="mt-1 text-sm text-red-700">{error}</div>
                    </div>
                    <button
                        onClick={() => setError(null)}
                        className="flex-shrink-0 text-red-400 hover:text-red-600"
                    >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Location Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage company work locations where employees are appointed
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
            leftIcon={RefreshCw}
                        onClick={loadLocations}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Location
                    </Button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search locations by name, city, state, or address..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1"
                    />
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Total Locations</div>
                    <div className="text-2xl font-bold text-gray-900 mt-1">{locations.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Active Locations</div>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                        {locations.filter(loc => loc.isActive).length}
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Inactive Locations</div>
                    <div className="text-2xl font-bold text-red-600 mt-1">
                        {locations.filter(loc => !loc.isActive).length}
                    </div>
                </div>
            </div>

            {/* Locations Table */}
            {isLoading ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-500">Loading locations...</p>
                </div>
            ) : (
                <LocationsTable
                    locations={filteredLocations}
                    onEdit={handleEdit}
                    onDelete={handleDeleteLocation}
                    onToggleActive={handleToggleActive}
                />
            )}

            {/* Modals */}
            <AddLocationModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAddLocation={handleAddLocation}
            />

            <EditLocationModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedLocation(null);
                }}
                location={selectedLocation}
                onUpdateLocation={handleEditLocation}
            />
        </div>
    );
}

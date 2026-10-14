'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import type { SM, CreateSMInput, UpdateSMInput } from '@/lib/types/sms';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { SMsTable } from './SMsTable';
import { AddSMModal } from './AddSMModal';
import { EditSMModal } from './EditSMModal';
import { api } from '@/shared/api/api';

export function SMsView() {
    const [sms, setSms] = useState<SM[]>([]);
    const [filteredSms, setFilteredSms] = useState<SM[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedSM, setSelectedSM] = useState<SM | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadSMs();
    }, []);

    useEffect(() => {
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            setFilteredSms(
                sms.filter(sm =>
                    sm.name.toLowerCase().includes(query) ||
                    sm.email?.toLowerCase().includes(query) ||
                    sm.phone?.toLowerCase().includes(query)
                )
            );
        } else {
            setFilteredSms(sms);
        }
    }, [searchQuery, sms]);

    const loadSMs = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await api.get<{ items: SM[] }>('/sms');
            setSms(response.data.items || []);
            setFilteredSms(response.data.items || []);
        } catch (error: any) {
            console.error('Failed to load sales managers:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to load sales managers';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddSM = async (data: CreateSMInput) => {
        try {
            setError(null);
            const response = await api.post<{ sm: SM }>('/sms', data);
            const newSM = response.data.sm;
            const newSms = [newSM, ...sms];
            setSms(newSms);
            // Update filteredSms immediately
            const query = searchQuery.trim();
            if (query) {
                setFilteredSms(newSms.filter(sm =>
                    sm.name.toLowerCase().includes(query) ||
                    sm.email?.toLowerCase().includes(query) ||
                    sm.phone?.toLowerCase().includes(query)
                ));
            } else {
                setFilteredSms(newSms);
            }
        } catch (error: any) {
            console.error('Failed to add sales manager:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to add sales manager';
            setError(errorMessage);
            throw error;
        }
    };

    const handleEditSM = async (id: string, data: UpdateSMInput) => {
        try {
            setError(null);
            const response = await api.put<{ sm: SM }>(`/sms/${id}`, data);
            const updatedSM = response.data.sm;
            setSms(prev => prev.map(sm => sm.id === id ? updatedSM : sm));
        } catch (error: any) {
            console.error('Failed to update sales manager:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to update sales manager';
            setError(errorMessage);
            // Reload on error to sync
            await loadSMs();
            throw error;
        }
    };

    const handleDeleteSM = async (id: string) => {
        if (!confirm('Are you sure you want to delete this sales manager? This action cannot be undone.')) {
            return;
        }

        try {
            setError(null);
            await api.delete(`/sms/${id}`);
            await loadSMs(); // Reload to ensure state is in sync
        } catch (error: any) {
            console.error('Failed to delete sales manager:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to delete sales manager';
            setError(errorMessage);
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            setError(null);
            const response = await api.patch<{ sm: SM }>(`/sms/${id}/toggle-active`);
            const updatedSM = response.data.sm;
            setSms(prev => prev.map(sm => sm.id === id ? updatedSM : sm));
        } catch (error: any) {
            console.error('Failed to toggle sales manager status:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to toggle sales manager status';
            setError(errorMessage);
            // Reload on error to sync
            await loadSMs();
        }
    };

    const handleEdit = (sm: SM) => {
        setSelectedSM(sm);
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
                    <h1 className="text-3xl font-bold text-gray-900">Sales Manager Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage sales managers responsible for loan processing
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        leftIcon={RefreshCw}
                        onClick={loadSMs}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Sales Manager
                    </Button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search sales managers by name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1"
                    />
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Total Sales Managers</div>
                    <div className="text-2xl font-bold text-gray-900 mt-1">{sms.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Active Sales Managers</div>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                        {sms.filter(sm => sm.isActive).length}
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Inactive Sales Managers</div>
                    <div className="text-2xl font-bold text-red-600 mt-1">
                        {sms.filter(sm => !sm.isActive).length}
                    </div>
                </div>
            </div>

            {/* Sales Managers Table */}
            {isLoading ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-500">Loading sales managers...</p>
                </div>
            ) : (
                <SMsTable
                    sms={filteredSms}
                    onEdit={handleEdit}
                    onDelete={handleDeleteSM}
                    onToggleActive={handleToggleActive}
                />
            )}

            {/* Modals */}
            <AddSMModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAddSM={handleAddSM}
            />

            <EditSMModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedSM(null);
                }}
                sm={selectedSM}
                onUpdateSM={handleEditSM}
            />
        </div>
    );
}

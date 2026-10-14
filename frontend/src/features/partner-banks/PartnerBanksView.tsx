'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import type { PartnerBank, CreatePartnerBankInput, UpdatePartnerBankInput } from '@/lib/types/partnerBanks';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { PartnerBanksTable } from './PartnerBanksTable';
import { AddPartnerBankModal } from './AddPartnerBankModal';
import { EditPartnerBankModal } from './EditPartnerBankModal';
import { fetchPartnerBanks, createPartnerBank, updatePartnerBank, deletePartnerBank, togglePartnerBankActive } from '@/lib/api/partnerBanks';

export function PartnerBanksView() {
    const [partnerBanks, setPartnerBanks] = useState<PartnerBank[]>([]);
    const [filteredPartnerBanks, setFilteredPartnerBanks] = useState<PartnerBank[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedPartnerBank, setSelectedPartnerBank] = useState<PartnerBank | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadPartnerBanks();
    }, []);

    useEffect(() => {
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            setFilteredPartnerBanks(
                partnerBanks.filter(partnerBank =>
                    partnerBank.name.toLowerCase().includes(query) ||
                    partnerBank.description?.toLowerCase().includes(query)
                )
            );
        } else {
            setFilteredPartnerBanks(partnerBanks);
        }
    }, [searchQuery, partnerBanks]);

    const loadPartnerBanks = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const partnerBanksData = await fetchPartnerBanks();
            setPartnerBanks(partnerBanksData);
            setFilteredPartnerBanks(partnerBanksData);
        } catch (error: any) {
            console.error('Failed to load partner banks:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to load partner banks';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddPartnerBank = async (data: CreatePartnerBankInput) => {
        try {
            setError(null);
            const newPartnerBank = await createPartnerBank(data);
            setPartnerBanks(prev => [newPartnerBank, ...prev]);
            setFilteredPartnerBanks(prev => [newPartnerBank, ...prev]);
            setIsAddModalOpen(false);
        } catch (error: any) {
            console.error('Failed to add partner bank:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to add partner bank';
            setError(errorMessage);
            throw error;
        }
    };

    const handleEditPartnerBank = async (id: string, data: UpdatePartnerBankInput) => {
        try {
            setError(null);
            const updatedPartnerBank = await updatePartnerBank(id, data);
            setPartnerBanks(prev => prev.map(partnerBank => partnerBank.id === id ? updatedPartnerBank : partnerBank));
            setFilteredPartnerBanks(prev => prev.map(partnerBank => partnerBank.id === id ? updatedPartnerBank : partnerBank));
            setIsEditModalOpen(false);
            setSelectedPartnerBank(null);
        } catch (error: any) {
            console.error('Failed to update partner bank:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to update partner bank';
            setError(errorMessage);
            throw error;
        }
    };

    const handleDeletePartnerBank = async (id: string) => {
        if (!confirm('Are you sure you want to delete this partner bank? This action cannot be undone.')) {
            return;
        }

        try {
            setError(null);
            await deletePartnerBank(id);
            setPartnerBanks(prev => prev.filter(partnerBank => partnerBank.id !== id));
            setFilteredPartnerBanks(prev => prev.filter(partnerBank => partnerBank.id !== id));
        } catch (error: any) {
            console.error('Failed to delete partner bank:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to delete partner bank';
            setError(errorMessage);
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            setError(null);
            const updatedPartnerBank = await togglePartnerBankActive(id);
            setPartnerBanks(prev => prev.map(partnerBank => partnerBank.id === id ? updatedPartnerBank : partnerBank));
            setFilteredPartnerBanks(prev => prev.map(partnerBank => partnerBank.id === id ? updatedPartnerBank : partnerBank));
        } catch (error: any) {
            console.error('Failed to toggle partner bank status:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to toggle partner bank status';
            setError(errorMessage);
        }
    };

    const handleEdit = (partnerBank: PartnerBank) => {
        setSelectedPartnerBank(partnerBank);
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
                    <h1 className="text-3xl font-bold text-gray-900">Partner Bank Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage partner banks available for loan processing
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        leftIcon={RefreshCw}
                        onClick={loadPartnerBanks}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Partner Bank
                    </Button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search partner banks by name or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1"
                    />
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Total Partner Banks</div>
                    <div className="text-2xl font-bold text-gray-900 mt-1">{partnerBanks.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Active Partner Banks</div>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                        {partnerBanks.filter(pb => pb.isActive).length}
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Inactive Partner Banks</div>
                    <div className="text-2xl font-bold text-red-600 mt-1">
                        {partnerBanks.filter(pb => !pb.isActive).length}
                    </div>
                </div>
            </div>

            {/* Partner Banks Table */}
            {isLoading ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-500">Loading partner banks...</p>
                </div>
            ) : (
                <PartnerBanksTable
                    partnerBanks={filteredPartnerBanks}
                    onEdit={handleEdit}
                    onDelete={handleDeletePartnerBank}
                    onToggleActive={handleToggleActive}
                />
            )}

            {/* Modals */}
            <AddPartnerBankModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAddPartnerBank={handleAddPartnerBank}
            />

            <EditPartnerBankModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedPartnerBank(null);
                }}
                partnerBank={selectedPartnerBank}
                onUpdatePartnerBank={handleEditPartnerBank}
            />
        </div>
    );
}

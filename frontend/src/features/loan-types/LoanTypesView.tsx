'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import type { LoanType, CreateLoanTypeInput, UpdateLoanTypeInput } from '@/lib/types/loanTypes';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { LoanTypesTable } from './LoanTypesTable';
import { AddLoanTypeModal } from './AddLoanTypeModal';
import { EditLoanTypeModal } from './EditLoanTypeModal';
import { fetchLoanTypes, createLoanType, updateLoanType, deleteLoanType, toggleLoanTypeActive } from '@/lib/api/loanTypes';

export function LoanTypesView() {
    const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
    const [filteredLoanTypes, setFilteredLoanTypes] = useState<LoanType[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedLoanType, setSelectedLoanType] = useState<LoanType | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadLoanTypes();
    }, []);

    useEffect(() => {
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            setFilteredLoanTypes(
                loanTypes.filter(loanType =>
                    loanType.name.toLowerCase().includes(query) ||
                    loanType.description?.toLowerCase().includes(query)
                )
            );
        } else {
            setFilteredLoanTypes(loanTypes);
        }
    }, [searchQuery, loanTypes]);

    const loadLoanTypes = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const loanTypesData = await fetchLoanTypes();
            setLoanTypes(loanTypesData);
            setFilteredLoanTypes(loanTypesData);
        } catch (error: any) {
            console.error('Failed to load loan types:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to load loan types';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddLoanType = async (data: CreateLoanTypeInput) => {
        try {
            setError(null);
            const newLoanType = await createLoanType(data);
            setLoanTypes(prev => [newLoanType, ...prev]);
            setFilteredLoanTypes(prev => [newLoanType, ...prev]);
            setIsAddModalOpen(false);
        } catch (error: any) {
            console.error('Failed to add loan type:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to add loan type';
            setError(errorMessage);
            throw error;
        }
    };

    const handleEditLoanType = async (id: string, data: UpdateLoanTypeInput) => {
        try {
            setError(null);
            const updatedLoanType = await updateLoanType(id, data);
            setLoanTypes(prev => prev.map(loanType => loanType.id === id ? updatedLoanType : loanType));
            setFilteredLoanTypes(prev => prev.map(loanType => loanType.id === id ? updatedLoanType : loanType));
            setIsEditModalOpen(false);
            setSelectedLoanType(null);
        } catch (error: any) {
            console.error('Failed to update loan type:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to update loan type';
            setError(errorMessage);
            throw error;
        }
    };

    const handleDeleteLoanType = async (id: string) => {
        if (!confirm('Are you sure you want to delete this loan type? This action cannot be undone.')) {
            return;
        }

        try {
            setError(null);
            await deleteLoanType(id);
            setLoanTypes(prev => prev.filter(loanType => loanType.id !== id));
            setFilteredLoanTypes(prev => prev.filter(loanType => loanType.id !== id));
        } catch (error: any) {
            console.error('Failed to delete loan type:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to delete loan type';
            setError(errorMessage);
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            setError(null);
            const updatedLoanType = await toggleLoanTypeActive(id);
            setLoanTypes(prev => prev.map(loanType => loanType.id === id ? updatedLoanType : loanType));
            setFilteredLoanTypes(prev => prev.map(loanType => loanType.id === id ? updatedLoanType : loanType));
        } catch (error: any) {
            console.error('Failed to toggle loan type status:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Failed to toggle loan type status';
            setError(errorMessage);
        }
    };

    const handleEdit = (loanType: LoanType) => {
        setSelectedLoanType(loanType);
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
                    <h1 className="text-3xl font-bold text-gray-900">Loan Type Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage different types of loans available in the system
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
            leftIcon={RefreshCw}
                        onClick={loadLoanTypes}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        Add Loan Type
                    </Button>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search loan types by name or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1"
                    />
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Total Loan Types</div>
                    <div className="text-2xl font-bold text-gray-900 mt-1">{loanTypes.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Active Loan Types</div>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                        {loanTypes.filter(lt => lt.isActive).length}
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">Inactive Loan Types</div>
                    <div className="text-2xl font-bold text-red-600 mt-1">
                        {loanTypes.filter(lt => !lt.isActive).length}
                    </div>
                </div>
            </div>

            {/* Loan Types Table */}
            {isLoading ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                    <p className="text-gray-500">Loading loan types...</p>
                </div>
            ) : (
                <LoanTypesTable
                    loanTypes={filteredLoanTypes}
                    onEdit={handleEdit}
                    onDelete={handleDeleteLoanType}
                    onToggleActive={handleToggleActive}
                />
            )}

            {/* Modals */}
            <AddLoanTypeModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAddLoanType={handleAddLoanType}
            />

            <EditLoanTypeModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedLoanType(null);
                }}
                loanType={selectedLoanType}
                onUpdateLoanType={handleEditLoanType}
            />
        </div>
    );
}

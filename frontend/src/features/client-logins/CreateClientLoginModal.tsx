'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Input } from '@/shared/ui/input/Input';
import { clientLoginsApi } from '@/shared/api/clientLogins';
import type { ConvertedLead } from '@/lib/types/clientLogin';
import { fetchActivePartnerBanks, type PartnerBank } from '@/lib/api/partnerBanks';
import { fetchActiveSMs, type SM } from '@/lib/api/sms';
import { fetchActiveLoanTypes, type LoanType } from '@/lib/api/loanTypes';

interface CreateClientLoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    lead: ConvertedLead;
    onSuccess: () => void;
}

interface CreateClientLoginInput {
    leadId: string;
    clientName: string;
    loanTypeId?: string | null;
    partnerBankId?: string | null;
    smId?: string | null;
    bankLocation?: string | null;
    loseNo?: string | null;
    loginAmount?: number | null;
    smName?: string | null;
}

export function CreateClientLoginModal({ isOpen, onClose, lead, onSuccess }: CreateClientLoginModalProps) {
    const [formData, setFormData] = useState<CreateClientLoginInput>({
        leadId: lead.id,
        clientName: [lead.firstName, lead.lastName].filter(Boolean).join(' '),
        loanTypeId: undefined,
        partnerBankId: undefined,
        smId: undefined,
        bankLocation: undefined,
        loseNo: undefined,
        loginAmount: undefined,
        smName: undefined,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
    const [partnerBanks, setPartnerBanks] = useState<PartnerBank[]>([]);
    const [salesManagers, setSalesManagers] = useState<SM[]>([]);
    const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

    useEffect(() => {
        if (isOpen && loanTypes.length === 0 && partnerBanks.length === 0 && salesManagers.length === 0) {
            loadDropdownData();
        }
    }, [isOpen]);

    const loadDropdownData = async () => {
        try {
            setIsLoadingDropdowns(true);
            const [loanTypesData, banks, sms] = await Promise.all([
                fetchActiveLoanTypes(),
                fetchActivePartnerBanks(),
                fetchActiveSMs()
            ]);
            setLoanTypes(loanTypesData);
            setPartnerBanks(banks);
            setSalesManagers(sms);
        } catch (err) {
            console.error('Failed to load dropdown data:', err);
            // Don't block form submission if dropdowns fail to load
        } finally {
            setIsLoadingDropdowns(false);
        }
    };

    const handleChange = (field: keyof CreateClientLoginInput, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value === null ? undefined : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const payload: CreateClientLoginInput = {
            leadId: lead.id,
            clientName: formData.clientName,
            loanTypeId: formData.loanTypeId || null,
            partnerBankId: formData.partnerBankId || null,
            smId: formData.smId || null,
            bankLocation: formData.bankLocation || null,
            loseNo: formData.loseNo || null,
            loginAmount: formData.loginAmount ? Number(formData.loginAmount) : null,
            smName: formData.smName || null,
        };

        console.log('=== CREATE CLIENT LOGIN - FRONTEND ===');
        console.log('Lead ID:', lead.id);
        console.log('Lead Name:', lead.firstName, lead.lastName);
        console.log('Form Data:', formData);
        console.log('Payload being sent to backend:', JSON.stringify(payload, null, 2));

        try {
            console.log('Calling API...');
            const result = await clientLoginsApi.create(payload);
            console.log('API Success:', result);
            onSuccess();
        } catch (err: unknown) {
            console.error('=== CREATE CLIENT LOGIN - ERROR ===');
            console.error('Full error:', err);
            const error = err as any;
            console.error('Error response:', error.response);
            console.error('Error response data:', error.response?.data);
            console.error('Error message:', error.message);
            setError(error.response?.data?.error || error.message || 'Failed to create client login');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Create Client Login"
            size="xl"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Client Details */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Client Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Client Name *
                            </label>
                            <Input
                                type="text"
                                value={formData.clientName || ''}
                                onChange={(e) => handleChange('clientName', e.target.value || null)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Loan Type
                            </label>
                            <select
                                value={formData.loanTypeId || ''}
                                onChange={(e) => handleChange('loanTypeId', e.target.value || null)}
                                disabled={isLoadingDropdowns}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                                <option value="">
                                    {isLoadingDropdowns ? 'Loading loan types...' : 'Select a loan type'}
                                </option>
                                {loanTypes.map(loanType => (
                                    <option key={loanType.id} value={loanType.id}>
                                        {loanType.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Partner Bank
                            </label>
                            <select
                                value={formData.partnerBankId || ''}
                                onChange={(e) => {
                                    const selectedBankId = e.target.value || null;
                                    const selectedBank = partnerBanks.find(b => b.id === selectedBankId);
                                    handleChange('partnerBankId', selectedBankId);
                                    handleChange('bankLocation', selectedBank?.name || null);
                                }}
                                disabled={isLoadingDropdowns}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                                <option value="">
                                    {isLoadingDropdowns ? 'Loading banks...' : 'Select a partner bank'}
                                </option>
                                {partnerBanks.map(bank => (
                                    <option key={bank.id} value={bank.id}>
                                        {bank.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loan Details (basic fields only at creation) */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Loan Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Lose No.
                            </label>
                            <Input
                                type="text"
                                value={formData.loseNo || ''}
                                onChange={(e) => handleChange('loseNo', e.target.value || null)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Login Amount
                            </label>
                            <Input
                                type="number"
                                value={formData.loginAmount || ''}
                                onChange={(e) => handleChange('loginAmount', e.target.value ? Number(e.target.value) : null)}
                            />
                        </div>
                    </div>
                </div>

                {/* Sales Manager (SM) */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Sales Manager</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Sales Manager
                            </label>
                            <select
                                value={formData.smId || ''}
                                onChange={(e) => {
                                    const selectedSmId = e.target.value || null;
                                    const selectedSm = salesManagers.find(s => s.id === selectedSmId);
                                    handleChange('smId', selectedSmId);
                                    handleChange('smName', selectedSm?.name || null);
                                }}
                                disabled={isLoadingDropdowns}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            >
                                <option value="">
                                    {isLoadingDropdowns ? 'Loading sales managers...' : 'Select a sales manager'}
                                </option>
                                {salesManagers.map(sm => (
                                    <option key={sm.id} value={sm.id}>
                                        {sm.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={onClose} type="button" disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || !formData.clientName}
                    >
                        {isSubmitting ? 'Creating...' : 'Create Client Login'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}

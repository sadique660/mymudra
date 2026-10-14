'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { fetchTelecallers, fetchSeniors, bulkAssignLeads } from '@/lib/api/leads';
import { Users, UserCog, Loader2 } from 'lucide-react';

interface AssignLeadsModalProps {
    isOpen: boolean;
    onClose: () => void;
    leadIds: string[];
    onSuccess: () => void;
    onAssign?: (leadIds: string[], userId: string, assignmentType: 'telecaller' | 'senior') => Promise<void>;
}

interface TeamMember {
    id: string;
    name: string | null;
    email: string;
    roleId: string;
}

export function AssignLeadsModal({ isOpen, onClose, leadIds, onSuccess, onAssign }: AssignLeadsModalProps) {
    const [assignmentType, setAssignmentType] = useState<'telecaller' | 'senior'>('telecaller');
    const [selectedUserId, setSelectedUserId] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);
    const [telecallers, setTelecallers] = useState<TeamMember[]>([]);
    const [seniors, setSeniors] = useState<TeamMember[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            loadTeamMembers();
        }
    }, [isOpen]);

    const loadTeamMembers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [telecallersData, seniorsData] = await Promise.all([
                fetchTelecallers(),
                fetchSeniors()
            ]);
            setTelecallers(telecallersData);
            setSeniors(seniorsData);
        } catch (err) {
            console.error('Failed to fetch team members:', err);
            setError('Failed to load team members. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!selectedUserId) return;

        setIsAssigning(true);
        setError(null);

        try {
            if (onAssign) {
                await onAssign(leadIds, selectedUserId, assignmentType);
            } else {
                await bulkAssignLeads(leadIds, selectedUserId, assignmentType);
            }
            onSuccess();
            onClose();
            // Reset state
            setSelectedUserId('');
            setAssignmentType('telecaller');
        } catch (err: any) {
            console.error('Failed to assign leads:', err);
            setError(err.message || 'Failed to assign leads. Please try again.');
        } finally {
            setIsAssigning(false);
        }
    };

    const currentMembers = assignmentType === 'telecaller' ? telecallers : seniors;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Assign ${leadIds.length} Lead${leadIds.length > 1 ? 's' : ''}`}
            size="md"
        >
            <div className="space-y-4">
                {/* Assignment Type Toggle */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assign To
                    </label>
                    <div className="bg-gray-100 rounded-lg p-1 inline-flex w-full">
                        <button
                            type="button"
                            onClick={() => {
                                setAssignmentType('telecaller');
                                setSelectedUserId('');
                            }}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                assignmentType === 'telecaller'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            <Users className="w-4 h-4" />
                            Telecaller
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setAssignmentType('senior');
                                setSelectedUserId('');
                            }}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                assignmentType === 'senior'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            <UserCog className="w-4 h-4" />
                            Senior
                        </button>
                    </div>
                </div>

                {/* Team Member Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select {assignmentType === 'telecaller' ? 'Telecaller' : 'Senior'}
                    </label>
                    
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                            <span className="ml-2 text-sm text-gray-600">Loading team members...</span>
                        </div>
                    ) : currentMembers.length === 0 ? (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <p className="text-sm text-yellow-800">
                                No {assignmentType === 'telecaller' ? 'telecallers' : 'seniors'} available.
                            </p>
                        </div>
                    ) : (
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                        >
                            <option value="">Select a {assignmentType}...</option>
                            {currentMembers.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.name || member.email}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                        You are assigning <strong>{leadIds.length}</strong> lead{leadIds.length > 1 ? 's' : ''} to a {assignmentType}.
                        {assignmentType === 'telecaller' 
                            ? ' The telecaller will be able to contact and follow up with these leads.'
                            : ' The senior will be able to handle escalated leads and provide guidance.'}
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                        <p className="text-sm text-red-800">{error}</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" onClick={onClose} disabled={isAssigning}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAssign}
                        disabled={!selectedUserId || isAssigning || isLoading}
                    >
                        {isAssigning ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                Assigning...
                            </>
                        ) : (
                            `Assign to ${assignmentType === 'telecaller' ? 'Telecaller' : 'Senior'}`
                        )}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
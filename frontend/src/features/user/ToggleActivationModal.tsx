'use client';

import { useState } from 'react';
import { User } from '@/lib/types/users';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { AlertTriangle, UserCheck } from 'lucide-react';

interface ToggleActivationModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    onToggleActivation: (userId: string) => void;
}

export function ToggleActivationModal({ isOpen, onClose, user, onToggleActivation }: ToggleActivationModalProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const isActive = user.status === 'active';

    const handleToggle = async () => {
        setIsProcessing(true);

        try {
            await onToggleActivation(user.id);
            onClose();
        } catch (error) {
            console.error('Failed to toggle user activation:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isActive ? 'Deactivate User' : 'Activate User'}
            size="sm"
        >
            <div className="text-center">
                <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4 ${
                    isActive ? 'bg-orange-100' : 'bg-green-100'
                }`}>
                    {isActive ? (
                        <AlertTriangle className="h-6 w-6 text-orange-600" />
                    ) : (
                        <UserCheck className="h-6 w-6 text-green-600" />
                    )}
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {isActive ? 'Deactivate' : 'Activate'} {user.name}?
                </h3>

                <p className="text-sm text-gray-500 mb-6">
                    {isActive ? (
                        <>
                            Are you sure you want to deactivate this user? The user will no longer be able to
                            login to the mobile app until reactivated.
                        </>
                    ) : (
                        <>
                            Are you sure you want to activate this user? The user will be able to
                            login to the mobile app.
                        </>
                    )}
                </p>

                <div className={`border rounded-lg p-4 mb-6 text-left ${
                    isActive ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'
                }`}>
                    <h4 className={`text-sm font-medium mb-1 ${
                        isActive ? 'text-orange-800' : 'text-green-800'
                    }`}>User Details</h4>
                    <p className={`text-sm ${isActive ? 'text-orange-700' : 'text-green-700'}`}>
                        <strong>Name:</strong> {user.name}<br />
                        <strong>Email:</strong> {user.email}<br />
                        <strong>Role:</strong> {user.role}<br />
                        <strong>Current Status:</strong> {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </p>
                </div>

                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleToggle}
                        disabled={isProcessing}
                        className={isActive 
                            ? 'bg-orange-600 hover:bg-orange-700 text-white' 
                            : 'bg-green-600 hover:bg-green-700 text-white'
                        }
                    >
                        {isProcessing ? 'Processing...' : (isActive ? 'Deactivate User' : 'Activate User')}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

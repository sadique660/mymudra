'use client';

import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { Trash2 } from 'lucide-react';
import { api } from '@/shared/api/api';
import type { ClientLogin } from '@/lib/types/clientLogin';

interface DeleteConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    clientLogin: ClientLogin;
    onSuccess: () => void;
}

export function DeleteConfirmationModal({ 
    isOpen, 
    onClose, 
    clientLogin, 
    onSuccess 
}: DeleteConfirmationModalProps) {
    const handleDelete = async () => {
        try {
            await api.delete(`/client-logins/${clientLogin.id}`);
            onSuccess();
        } catch (error) {
            console.error('Failed to delete client login:', error);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Confirm Deletion"
            size="sm"
        >
            <div className="space-y-4">
                <p className="text-gray-700">
                    Are you sure you want to delete the client login for <span className="font-semibold">{clientLogin.clientName}</span>? 
                    This action cannot be undone.
                </p>
                
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button 
                        variant="destructive" 
                        onClick={handleDelete}
                        leftIcon={Trash2}
                    >
                        Delete Permanently
                    </Button>
                </div>
            </div>
        </Modal>
    );
}

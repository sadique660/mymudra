'use client';

import { useState } from 'react';
import { User } from '@/lib/types/users';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { AlertTriangle } from 'lucide-react';

interface DeleteUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    user: User;
    onDeleteUser: (userId: string) => void;
}

export function DeleteUserModal({ isOpen, onClose, user, onDeleteUser }: DeleteUserModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);

        // TODO: Add API call here to delete user
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            console.log('Deleting user:', user.id);
            onDeleteUser(user.id);
        } catch (error) {
            console.error('Failed to delete user:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Confirm User Deletion"
            size="sm"
        >
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Delete {user.name}?
                </h3>

                <p className="text-sm text-gray-500 mb-6">
                    Are you sure you want to delete this user? This action cannot be undone.
                    All user data will be permanently removed from the system.
                </p>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                    <h4 className="text-sm font-medium text-red-800 mb-1">User Details</h4>
                    <p className="text-sm text-red-700">
                        <strong>Name:</strong> {user.name}<br />
                        <strong>Email:</strong> {user.email}<br />
                        <strong>Role:</strong> {user.role}
                    </p>
                </div>

                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700 text-white"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete User'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
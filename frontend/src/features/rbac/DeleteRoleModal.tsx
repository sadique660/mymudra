'use client';

import { useState } from 'react';
import { Role } from '@/lib/types/rbac';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { AlertTriangle, Users } from 'lucide-react';

interface DeleteRoleModalProps {
    isOpen: boolean;
    onClose: () => void;
    role: Role;
    onDelete: (roleId: string) => void;
}

export function DeleteRoleModal({ isOpen, onClose, role, onDelete }: DeleteRoleModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);

        // TODO: Add API call here
        await new Promise(resolve => setTimeout(resolve, 1000));

        try {
            onDelete(role.id);
        } catch (error) {
            console.error('Failed to delete role:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Delete Role"
            size="sm"
        >
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Delete {role.name}?
                </h3>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-left">
                    <div className="flex items-center gap-2 text-red-800 mb-2">
                        <Users className="w-4 h-4" />
                        <span className="font-medium">{role.userCount} users have this role</span>
                    </div>
                    <p className="text-sm text-red-700">
                        These users will lose all permissions granted by this role.
                        Make sure to assign them alternative roles before proceeding.
                    </p>
                </div>

                <p className="text-sm text-gray-500 mb-6">
                    This action cannot be undone. The role and its permission assignments will be permanently removed.
                </p>

                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700 text-white"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete Role'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
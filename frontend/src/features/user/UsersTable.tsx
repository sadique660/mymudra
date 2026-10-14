'use client';

import { useState } from 'react';
import { Role, User } from '@/lib/types/users';
import { Badge } from '@/shared/ui/badge/Badge';
import { Button } from '@/shared/ui/button/Button';
import { AssignRoleModal } from './AssignRoleModal';
import { EditUserModal } from '@/features/user/EditUserModal';
import { ToggleActivationModal } from '@/features/user/ToggleActivationModal';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface UsersTableProps {
    users: User[];
    onAssignRole: (user: User) => void;
    onRoleAssigned: (userId: string, roles: string[]) => void;
    onUpdateUser: (userId: string, userData: Partial<User>) => void;
    onToggleActivation: (userId: string) => Promise<void>;
    roles?: Role[];
}

export function UsersTable({
    users,
    onAssignRole,
    onRoleAssigned,
    onUpdateUser,
    onToggleActivation,
    roles
}: UsersTableProps) {
    const [userForRoleAssignment, setUserForRoleAssignment] = useState<User | null>(null);
    const [userForEdit, setUserForEdit] = useState<User | null>(null);
    const [userForToggle, setUserForToggle] = useState<User | null>(null);

    const getRoleBadgeVariant = (role: string) => {
        const roleVariants: { [key: string]: 'default' | 'primary' | 'success' | 'warning' | 'error' } = {
            'ADMIN': 'primary',
            'SUPERVISOR': 'warning',
            'SENIOR': 'success',
            'TELECALLER': 'default',
            'FIELD_AGENT': 'error',
        };
        return roleVariants[role] || 'default';
    };

    const getStatusBadgeVariant = (status: string) => {
        return status === 'active' ? 'success' : 'error';
    };

    const formatRoleName = (role: string) => {
        if (!role) return 'Unassigned';

        return role.split('_').map(word =>
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        ).join(' ');
    };


    const handleRoleAssigned = (userId: string, roles: string[]) => {
        onRoleAssigned(userId, roles);
        setUserForRoleAssignment(null);
    };

    const handleUpdateUser = (userId: string, userData: Partial<User>) => {
        onUpdateUser(userId, userData);
        setUserForEdit(null);
    };

    const handleToggleActivation = async (userId: string) => {
        await onToggleActivation(userId);
        setUserForToggle(null);
    };

    return (
        <>
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    SL No.
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contact
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date of Birth
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Role
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Work Location
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Manage
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {user.slNo}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{user.email}</div>
                                        <div className="text-sm text-gray-500">{user.mobile}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatISTDateDMY(user.dateOfBirth)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={getRoleBadgeVariant(user.role)}>
                                            {formatRoleName(user.role)}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {(user as any).workLocation?.name || '-'}
                                        </div>
                                        {(user as any).workLocation?.city && (
                                            <div className="text-sm text-gray-500">
                                                {(user as any).workLocation.city}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge variant={getStatusBadgeVariant(user.status)}>
                                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setUserForEdit(user)}
                                            >
                                                Update
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setUserForRoleAssignment(user)}
                                            >
                                                Assign Role
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setUserForToggle(user)}
                                                className={user.status === 'active' ? 'text-orange-600 border-orange-200 hover:bg-orange-50' : 'text-green-600 border-green-200 hover:bg-green-50'}
                                            >
                                                {user.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {users.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-500">No users found</div>
                        <div className="text-sm text-gray-400 mt-1">
                            Try adjusting your search or filters
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            {userForRoleAssignment && (
                <AssignRoleModal
                    isOpen={!!userForRoleAssignment}
                    onClose={() => setUserForRoleAssignment(null)}
                    user={userForRoleAssignment}
                    onRoleAssigned={handleRoleAssigned}
                />
            )}

            {userForEdit && (
                <EditUserModal
                    isOpen={!!userForEdit}
                    onClose={() => setUserForEdit(null)}
                    user={userForEdit}
                    onUpdateUser={handleUpdateUser}
                />
            )}

            {userForToggle && (
                <ToggleActivationModal
                    isOpen={!!userForToggle}
                    onClose={() => setUserForToggle(null)}
                    user={userForToggle}
                    onToggleActivation={handleToggleActivation}
                />
            )}
        </>
    );
}
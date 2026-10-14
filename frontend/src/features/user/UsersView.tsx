'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { User, Role } from '@/lib/types/users';
import { Button } from '@/shared/ui/button/Button';
import { UsersTable } from './UsersTable';
import { UserFilters } from './UserFilters';
import { AddUserModal } from './AddUserModal';
import { fetchUsers, createUser, updateUser, changeUserStatus, deleteUser, assignRole } from '@/lib/api/users';
import { fetchRoles } from '@/lib/api/roles';

export function UsersView() {
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [usersData, rolesData] = await Promise.all([
                fetchUsers(),
                fetchRoles(),
            ]);

            const mappedUsers: User[] = usersData.map((u, idx) => ({
                id: u.id,
                slNo: u.slNo || idx + 1,
                name: u.name || '',
                email: u.email,
                mobile: u.mobile || u.phone || '',
                role: u.role || 'TELECALLER',
                dateOfBirth: u.dateOfBirth || u.dob || '',
                permissions: [],
                status: u.status || (u.isActive ? 'active' : 'inactive'),
                createdAt: u.createdAt,
                workLocationId: u.workLocationId || undefined,
                workLocation: u.workLocation,
            }));

            setUsers(mappedUsers);
            setFilteredUsers(mappedUsers);
            setRoles(rolesData);
        } catch (err) {
            setError('Failed to load users. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleAddUser = async (userData: { name: string; email: string; mobile: string; dateOfBirth: string; workLocationId: string; }) => {
        const payload = {
            name: userData.name,
            email: userData.email,
            phone: userData.mobile,
            dob: userData.dateOfBirth,
            workLocationId: userData.workLocationId,
        };
        const newUser = await createUser(payload);
        const user: User = {
            id: newUser.id,
            slNo: users.length + 1,
            name: newUser.name || '',
            email: newUser.email,
            mobile: newUser.phone || '',
            role: newUser.role || 'TELECALLER',
            dateOfBirth: newUser.dob || '',
            permissions: [],
            status: newUser.isActive ? 'active' : 'inactive',
            createdAt: newUser.createdAt,
            workLocationId: newUser.workLocationId || undefined,
            workLocation: newUser.workLocation,
        };
        const updated = [...users, user];
        setUsers(updated);
        setFilteredUsers(updated);
        setIsAddUserModalOpen(false);
    };

    const handleAssignRole = (user: User) => {
        // placeholder for potential side-effects
        console.log('Assign role for user:', user.name);
    };

    const handleRoleAssigned = async (userId: string, roles: string[]) => {
        try {
            // Assign the first selected role (simplified for now)
            if (roles.length > 0) {
                await assignRole(userId, roles[0]);

                // Update local state
                setUsers(prev => prev.map(user => user.id === userId ? { ...user, role: roles[0] } : user));
                setFilteredUsers(prev => prev.map(user => user.id === userId ? { ...user, role: roles[0] } : user));
            }
        } catch (error) {
            console.error('Failed to assign roles:', error);
            // TODO: Show error to user
        }
    };

    const handleUpdateUser = async (userId: string, userData: Partial<User>) => {
        const payload = {
            name: userData.name,
            email: userData.email,
            phone: userData.mobile,
            dob: userData.dateOfBirth,
            workLocationId: userData.workLocationId,
        };
        const updatedUser = await updateUser(userId, payload);
        const user: User = {
            id: updatedUser.id,
            slNo: users.find(u => u.id === userId)?.slNo || 0,
            name: updatedUser.name || '',
            email: updatedUser.email,
            mobile: updatedUser.phone || '',
            role: updatedUser.role || 'TELECALLER',
            dateOfBirth: updatedUser.dob || '',
            permissions: [],
            status: updatedUser.isActive ? 'active' : 'inactive',
            createdAt: updatedUser.createdAt,
            workLocationId: updatedUser.workLocationId || undefined,
            workLocation: updatedUser.workLocation,
        };
        setUsers(prev => prev.map(u => u.id === userId ? user : u));
        setFilteredUsers(prev => prev.map(u => u.id === userId ? user : u));
    };

    const handleToggleUserActivation = async (userId: string) => {
        const user = users.find(u => u.id === userId);
        if (!user) return;

        const newStatus = user.status === 'active' ? false : true;
        await changeUserStatus(userId, newStatus);

        setUsers(prev => prev.map(u =>
            u.id === userId
                ? { ...u, status: newStatus ? 'active' : 'inactive' }
                : u
        ));
        setFilteredUsers(prev => prev.map(u =>
            u.id === userId
                ? { ...u, status: newStatus ? 'active' : 'inactive' }
                : u
        ));
    };

    const handleDeleteUser = async (userId: string) => {
        await deleteUser(userId);
        setUsers(prev => prev.filter(user => user.id !== userId));
        setFilteredUsers(prev => prev.filter(user => user.id !== userId));
    };

    const handleRefresh = () => {
        load();
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Users Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage system users, roles, and permissions
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
            leftIcon={RefreshCw}
                        onClick={handleRefresh}
                        disabled={isLoading}
                    >
                        Refresh
                    </Button>
                    <Button
                        leftIcon={Plus}
                        onClick={() => setIsAddUserModalOpen(true)}
                    >
                        Add User
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <UserFilters
                users={users}
                roles={roles}
                onFilterChange={setFilteredUsers}
            />

            {/* Users Table */}
            <UsersTable
                users={filteredUsers}
                onAssignRole={handleAssignRole}
                onRoleAssigned={handleRoleAssigned}
                onUpdateUser={handleUpdateUser}
                onToggleActivation={handleToggleUserActivation}
            />

            {/* Modals */}
            <AddUserModal
                isOpen={isAddUserModalOpen}
                onClose={() => setIsAddUserModalOpen(false)}
                onAddUser={handleAddUser}
            />
        </div>
    );
}
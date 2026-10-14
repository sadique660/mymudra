'use client';

import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { User, UserFilters as UserFiltersType, Role } from '@/lib/types/users';
import { Input } from '@/shared/ui/input/Input';
import { Button } from '@/shared/ui/button/Button';

interface UserFiltersProps {
    users: User[];
    roles?: Role[];
    onFilterChange: (filteredUsers: User[]) => void;
}

export function UserFilters({ users, roles, onFilterChange }: UserFiltersProps) {
    const [filters, setFilters] = useState<UserFiltersType>({
        search: '',
        role: null,
        status: null,
    });

    const [showAdvanced, setShowAdvanced] = useState(false);

    useEffect(() => {
        const filtered = users.filter(user => {
            // Search filter (name, email, mobile)
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase();
                const matchesSearch =
                    user.name.toLowerCase().includes(searchTerm) ||
                    user.email.toLowerCase().includes(searchTerm) ||
                    user.mobile.toLowerCase().includes(searchTerm);

                if (!matchesSearch) return false;
            }

            // Role filter
            if (filters.role && user.role !== filters.role) return false;

            // Status filter
            if (filters.status && user.status !== filters.status) return false;

            return true;
        });

        onFilterChange(filtered);
    }, [filters, users, onFilterChange]);

    const clearFilters = () => {
        setFilters({
            search: '',
            role: null,
            status: null,
        });
    };

    const hasActiveFilters = Object.values(filters).some(
        value => value !== null && value !== ''
    );

    // Get unique roles and statuses for filter options
    const uniqueRoles = roles && roles.length > 0
        ? roles.map(r => r.name.toLowerCase())
        : Array.from(new Set(users.map(user => user.role)));
    
    // Fixed status options instead of dynamic to prevent filter reset issues
    const statusOptions = ['active', 'inactive'] as const;

    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-4">
            {/* Basic Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <Input
                        leftIcon={Search}
                        placeholder="Search users by name, email, or mobile..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    />
                </div>

                <Button
                    variant="outline"
                    leftIcon={Filter}
                    onClick={() => setShowAdvanced(!showAdvanced)}
                >
                    Filters {hasActiveFilters && '•'}
                </Button>

                {hasActiveFilters && (
                    <Button variant="ghost" onClick={clearFilters}>
                        Clear
                    </Button>
                )}
            </div>

            {/* Advanced Filters */}
            {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                    {/* CONFIGURATION: Add/remove filter options here */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Role
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={filters.role || ''}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                role: e.target.value || null
                            }))}
                        >
                            <option value="">All Roles</option>
                            {uniqueRoles.map(role => (
                                <option key={role} value={role}>
                                    {role.split('_').map(word =>
                                        word.charAt(0).toUpperCase() + word.slice(1)
                                    ).join(' ')}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={filters.status || ''}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                status: e.target.value || null
                            }))}
                        >
                            <option value="">All Statuses</option>
                            {statusOptions.map(status => (
                                <option key={status} value={status}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* CONFIGURATION: Add more filter fields here as needed */}
                    {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.department || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                department: e.target.value || null 
              }))}
            >
              <option value="">All Departments</option>
              <option value="Sales">Sales</option>
              <option value="Support">Support</option>
              <option value="Management">Management</option>
            </select>
          </div> */}
                </div>
            )}
        </div>
    );
}
'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button/Button';
import { CircleAlert, CircleCheck, Plus, RefreshCw, Clock } from "lucide-react"
import { Input } from '@/shared/ui/input/Input';
import { Modal } from '@/shared/ui/modal/Modal';
import { api } from '@/shared/api/api';
import { Toaster, toast } from 'react-hot-toast';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: { name: string };
  isActive: boolean;
  createdAt: string;
}

export function PasswordUpdate() {
  const [activeTab, setActiveTab] = useState('admin');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userNewPassword, setUserNewPassword] = useState('');
  const [userConfirmPassword, setUserConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const tabs = [
    { id: 'admin', label: 'Admin Password' },
    { id: 'user', label: 'User Password' },
  ];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'user' && users.length === 0) {
      fetchUsers();
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ items: User[] }>(`/users?search=${searchTerm}`);
      setUsers(response.data.items);
      setFilteredUsers(response.data.items);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Failed to fetch users');
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (term.trim() === '') {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(term.toLowerCase()) ||
        user.email.toLowerCase().includes(term.toLowerCase()) ||
        user.phone.includes(term)
      );
      setFilteredUsers(filtered);
    }
  };

  const validateAdminPassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      setErrorMessage('All fields are required');
      return false;
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long');
      return false;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirm password do not match');
      return false;
    }
    // Check for sequential numbers
    if (/123|456|789/.test(newPassword)) {
      setErrorMessage('Password cannot contain sequential numbers - like - 123. 456. 789');
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleAdminPasswordUpdate = async () => {
    if (!validateAdminPassword()) return;
    setIsLoading(true);
    try {
      const response = await api.post<{ message: string }>(`/password/admin/update`, { oldPassword, newPassword, confirmPassword });
      if (response.data.message) {
        setSuccessMessage('Password updated successfully');
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        toast.success('Password updated successfully');
      }
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Failed to update password');
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserPasswordUpdate = async () => {
    if (!selectedUser) {
      setErrorMessage('Please select a user');
      return;
    }
    if (!userNewPassword || !userConfirmPassword) {
      setErrorMessage('All fields are required');
      return;
    }
    if (userNewPassword.length < 4) {
      setErrorMessage('New password must be at least 4 characters long');
      return;
    }
    if (userNewPassword !== userConfirmPassword) {
      setErrorMessage('New password and confirm password do not match');
      return;
    }
    setIsLoading(true);
    try {
      const response = await api.post<{ message: string }>(`/password/user/update`, { userId: selectedUser, newPassword: userNewPassword, confirmPassword: userConfirmPassword });
      if (response.data.message) {
        setSuccessMessage('User password updated successfully');
        setUserNewPassword('');
        setUserConfirmPassword('');
        setSelectedUser(null);
        toast.success('User password updated successfully');
      }
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Failed to update user password');
      toast.error(error.response?.data?.message || 'Failed to update user password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster />
      <div className="flex items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">Password Update</h1>
       <Button
          variant="outline"
          leftIcon={RefreshCw}
          onClick={fetchUsers}
          disabled={isLoading}
        >
          Refresh
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-1 inline-flex">
        <Button
          variant={activeTab === 'admin' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('admin')}
          className="px-4"
        >
          Admin Password
        </Button>
        <Button
          variant={activeTab === 'user' ? 'default' : 'ghost'}
          size="sm"
          onClick={handleTabChange.bind(null, 'user')}
          className="px-4"
        >
          User Password
        </Button>
      </div>
       
      

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}

      {activeTab === 'admin' ? (
        <div className="space-y-4 max-w-lg">
          <div>
            <label htmlFor="oldPassword" className="block text-sm font-medium text-gray-700 mb-1">Old Password</label>
            <Input
              id="oldPassword"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Enter old password"
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 8 characters)"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>
          <Button onClick={handleAdminPasswordUpdate} disabled={isLoading} className="w-full mt-4">
            {isLoading ? 'Updating...' : 'Update Password'}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="max-w-lg">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">Search Users</label>
            <Input
              id="search"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search by name, email, or phone"
            />
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                        {isLoading ? 'Loading users...' : 'No users found'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(user => (
                      <tr key={user.id} className={selectedUser === user.id ? 'bg-blue-50' : ''}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.phone}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role?.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedUser(user.id)}
                            disabled={isLoading}
                          >
                            Update Password
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {selectedUser && (
            <div className="space-y-4 max-w-lg mt-4 p-4 border border-gray-200 rounded-lg bg-white">
              <h3 className="text-lg font-medium">Update Password for {users.find(u => u.id === selectedUser)?.name}</h3>
              <div>
                <label htmlFor="userNewPassword" className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <Input
                  id="userNewPassword"
                  type="password"
                  value={userNewPassword}
                  onChange={(e) => setUserNewPassword(e.target.value)}
                  placeholder="Enter new password (min 4 characters)"
                />
              </div>
              <div>
                <label htmlFor="userConfirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <Input
                  id="userConfirmPassword"
                  type="password"
                  value={userConfirmPassword}
                  onChange={(e) => setUserConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleUserPasswordUpdate} disabled={isLoading}>
                  {isLoading ? 'Updating...' : 'Update Password'}
                </Button>
                <Button variant="outline" onClick={() => setSelectedUser(null)} disabled={isLoading}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

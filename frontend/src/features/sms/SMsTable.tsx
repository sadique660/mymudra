'use client';

import { Edit2, Trash2, User, ToggleLeft, ToggleRight } from 'lucide-react';
import type { SM } from '@/lib/types/sms';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface SMsTableProps {
    sms: SM[];
    onEdit: (sm: SM) => void;
    onDelete: (smId: string) => void;
    onToggleActive: (smId: string) => void;
}

export function SMsTable({ sms, onEdit, onDelete, onToggleActive }: SMsTableProps) {
    if (sms.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center">
                <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">No sales managers found</p>
                <p className="text-gray-400 text-sm mt-2">Add your first sales manager to get started</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Sales Manager Name
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Email
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Phone
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Client Logins
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Created
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sms.map((sm) => (
                            <tr key={sm.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <User className="w-4 h-4 text-gray-400 mr-2" />
                                        <div className="text-sm font-medium text-gray-900">
                                            {sm.name}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {sm.email || '-'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {sm.phone || '-'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        sm.isActive
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {sm.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {sm._count?.clientLogins ?? 0}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {formatISTDateDMY(sm.createdAt)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onToggleActive(sm.id)}
                                            title={sm.isActive ? 'Deactivate' : 'Activate'}
                                        >
                                            {sm.isActive ? (
                                                <ToggleRight className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <ToggleLeft className="w-4 h-4 text-gray-400" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(sm)}
                                        >
                                            <Edit2 className="w-4 h-4 text-blue-600" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete(sm.id)}
                                            disabled={(sm._count?.clientLogins ?? 0) > 0}
                                            title={(sm._count?.clientLogins ?? 0) > 0 ? 'Cannot delete sales manager with associated client logins' : 'Delete sales manager'}
                                        >
                                            <Trash2 className={`w-4 h-4 ${(sm._count?.clientLogins ?? 0) > 0 ? 'text-gray-300' : 'text-red-600'}`} />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

'use client';

import { Edit2, Trash2, Building, ToggleLeft, ToggleRight } from 'lucide-react';
import type { PartnerBank } from '@/lib/types/partnerBanks';
import { Badge } from '@/shared/ui/badge/Badge';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface PartnerBanksTableProps {
    partnerBanks: PartnerBank[];
    onEdit: (partnerBank: PartnerBank) => void;
    onDelete: (partnerBankId: string) => void;
    onToggleActive: (partnerBankId: string) => void;
}

export function PartnerBanksTable({ partnerBanks, onEdit, onDelete, onToggleActive }: PartnerBanksTableProps) {
    if (partnerBanks.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center">
                <Building className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">No partner banks found</p>
                <p className="text-gray-400 text-sm mt-2">Add your first partner bank to get started</p>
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
                                Partner Bank Name
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Description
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
                        {partnerBanks.map((partnerBank) => (
                            <tr key={partnerBank.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <Building className="w-4 h-4 text-gray-400 mr-2" />
                                        <div className="text-sm font-medium text-gray-900">
                                            {partnerBank.name}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-900 max-w-xs truncate">
                                        {partnerBank.description || '-'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        partnerBank.isActive
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {partnerBank.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {partnerBank._count?.clientLogins ?? 0}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {formatISTDateDMY(partnerBank.createdAt)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onToggleActive(partnerBank.id)}
                                            title={partnerBank.isActive ? 'Deactivate' : 'Activate'}
                                        >
                                            {partnerBank.isActive ? (
                                                <ToggleRight className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <ToggleLeft className="w-4 h-4 text-gray-400" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(partnerBank)}
                                        >
                                            <Edit2 className="w-4 h-4 text-blue-600" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete(partnerBank.id)}
                                            disabled={(partnerBank._count?.clientLogins ?? 0) > 0}
                                            title={(partnerBank._count?.clientLogins ?? 0) > 0 ? 'Cannot delete partner bank with associated client logins' : 'Delete partner bank'}
                                        >
                                            <Trash2 className={`w-4 h-4 ${(partnerBank._count?.clientLogins ?? 0) > 0 ? 'text-gray-300' : 'text-red-600'}`} />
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

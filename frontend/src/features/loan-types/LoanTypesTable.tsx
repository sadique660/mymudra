'use client';

import { Edit2, Trash2, FileText, ToggleLeft, ToggleRight } from 'lucide-react';
import type { LoanType } from '@/lib/types/loanTypes';
import { Badge } from '@/shared/ui/badge/Badge';
import { Button } from '@/shared/ui/button/Button';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface LoanTypesTableProps {
    loanTypes: LoanType[];
    onEdit: (loanType: LoanType) => void;
    onDelete: (loanTypeId: string) => void;
    onToggleActive: (loanTypeId: string) => void;
}

export function LoanTypesTable({ loanTypes, onEdit, onDelete, onToggleActive }: LoanTypesTableProps) {
    if (loanTypes.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">No loan types found</p>
                <p className="text-gray-400 text-sm mt-2">Add your first loan type to get started</p>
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
                                Loan Type Name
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
                        {loanTypes.map((loanType) => (
                            <tr key={loanType.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <FileText className="w-4 h-4 text-gray-400 mr-2" />
                                        <div className="text-sm font-medium text-gray-900">
                                            {loanType.name}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-900 max-w-xs truncate">
                                        {loanType.description || '-'}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        loanType.isActive
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {loanType.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {loanType._count?.clientLogins ?? 0}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                        {formatISTDateDMY(loanType.createdAt)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onToggleActive(loanType.id)}
                                            title={loanType.isActive ? 'Deactivate' : 'Activate'}
                                        >
                                            {loanType.isActive ? (
                                                <ToggleRight className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <ToggleLeft className="w-4 h-4 text-gray-400" />
                                            )}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(loanType)}
                                        >
                                            <Edit2 className="w-4 h-4 text-blue-600" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete(loanType.id)}
                                            disabled={(loanType._count?.clientLogins ?? 0) > 0}
                                            title={(loanType._count?.clientLogins ?? 0) > 0 ? 'Cannot delete loan type with associated client logins' : 'Delete loan type'}
                                        >
                                            <Trash2 className={`w-4 h-4 ${(loanType._count?.clientLogins ?? 0) > 0 ? 'text-gray-300' : 'text-red-600'}`} />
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

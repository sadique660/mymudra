'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Phone, Mail, MapPin, User } from 'lucide-react';
import { Lead } from '@/lib/types/leads';
import { Checkbox } from '@/shared/ui/checkbox/Checkbox';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { cn } from '@/lib/utils/cn';
import { formatISTDateDMY } from '@/lib/utils/timezone';

interface LeadsTableProps {
    leads: Lead[];
    selectedLeads?: string[];
    onSelectLead?: (leadId: string) => void;
    showCheckbox?: boolean;
    showAssignButton?: boolean;
    showOwnerInfo?: boolean;
    onAssign?: (leadId: string) => void;
    disabledLeads?: string[]; // IDs of leads that cannot be selected
    additionalColumns?: Array<{
        header: string;
        cell: (lead: Lead) => React.ReactNode;
    }>;
}

export function LeadsTable({
    leads,
    selectedLeads = [],
    onSelectLead,
    showCheckbox = false,
    showAssignButton = false,
    showOwnerInfo = false,
    onAssign,
    disabledLeads = [],
    additionalColumns = [],
}: LeadsTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    const toggleRow = (leadId: string) => {
        setExpandedRow(expandedRow === leadId ? null : leadId);
    };

    const getStatusBadgeVariant = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'error' => {
        switch (status) {
            case 'NEW':
                return 'primary';
            case 'CONTACTED':
            case 'FOLLOW_UP':
                return 'warning';
            case 'ASSIGNED_TO_SENIOR':
            case 'ASSIGNED_TO_FIELD':
                return 'default';
            case 'CONVERTED':
                return 'success';
            case 'LOST':
            case 'INVALID':
                return 'error';
            default:
                return 'default';
        }
    };

    const formatStatus = (status: string): string => {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const getFullName = (lead: Lead): string => {
        return `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'N/A';
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            {showCheckbox && (
                                <th className="px-4 py-3 text-left w-12"></th>
                            )}
                            <th className="px-4 py-3 text-left w-12"></th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Name
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Phone
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Location
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            {showOwnerInfo && (
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Owner
                                </th>
                            )}
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Source
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Score
                            </th>
                            {additionalColumns.map((col, idx) => (
                                <th key={`col-${idx}`} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {col.header}
                                </th>
                            ))}
                            {showAssignButton && (
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {leads.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={showCheckbox ? (9 + additionalColumns.length) : (8 + additionalColumns.length)}
                                    className="px-4 py-8 text-center text-gray-500"
                                >
                                    No leads found
                                </td>
                            </tr>
                        ) : (
                            leads.map((lead) => (
                                <React.Fragment key={lead.id}>
                                    <tr
                                        className={cn(
                                            'hover:bg-gray-50 transition-colors',
                                            selectedLeads.includes(lead.id) && 'bg-blue-50'
                                        )}
                                    >
                                        {showCheckbox && (
                                            <td className="px-4 py-3">
                                                <Checkbox
                                                    checked={selectedLeads.includes(lead.id)}
                                                    onChange={() => onSelectLead?.(lead.id)}
                                                    disabled={disabledLeads.includes(lead.id)}
                                                />
                                            </td>
                                        )}
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => toggleRow(lead.id)}
                                                className="text-gray-400 hover:text-gray-600"
                                            >
                                                {expandedRow === lead.id ? (
                                                    <ChevronDown className="w-4 h-4" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4" />
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-medium text-gray-900">
                                                {getFullName(lead)}
                                            </div>
                                            {lead.email && (
                                                <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                                    <Mail className="w-3 h-3" />
                                                    {lead.email}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm text-gray-900">
                                                {lead.phone || 'N/A'}
                                            </div>
                                            {lead.secondaryPhone && (
                                                <div className="text-xs text-gray-500">
                                                    {lead.secondaryPhone}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-sm text-gray-900">
                                                {lead.city || lead.state ? (
                                                    <>
                                                        {lead.city}
                                                        {lead.city && lead.state && ', '}
                                                        {lead.state}
                                                    </>
                                                ) : (
                                                    'N/A'
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant={getStatusBadgeVariant(lead.status)}>
                                                {formatStatus(lead.status)}
                                            </Badge>
                                        </td>
                                        {showOwnerInfo && (
                                            <td className="px-4 py-3">
                                                {lead.currentOwner ? (
                                                    <div className="text-sm">
                                                        <div className="font-medium text-gray-900">
                                                            {lead.currentOwner.name || lead.currentOwner.email}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {lead.currentOwner.role?.name || 'Unassigned'}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">Unassigned</span>
                                                )}
                                            </td>
                                        )}
                                        <td className="px-4 py-3">
                                            <div className="text-sm text-gray-900">
                                                {lead.sourceName || '-'}
                                            </div>
                                            {lead.sourceType && (
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {lead.sourceType}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm font-medium text-gray-900">
                                                {lead.score}
                                            </span>
                                        </td>
                                        {additionalColumns.map((col, idx) => (
                                            <td key={`col-${idx}`} className="px-4 py-3">
                                                {col.cell(lead)}
                                            </td>
                                        ))}
                                        {showAssignButton && (
                                            <td className="px-4 py-3 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => onAssign?.(lead.id)}
                                                >
                                                    Assign
                                                </Button>
                                            </td>
                                        )}
                                    </tr>

                                    {/* Expanded Row Details */}
                                    {expandedRow === lead.id && (
                                        <tr>
                                            <td
                                                colSpan={showCheckbox ? (9 + additionalColumns.length) : (8 + additionalColumns.length)}
                                                className="px-4 py-4 bg-gray-50"
                                            >
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                                            Contact Information
                                                        </h4>
                                                        <div className="space-y-1">
                                                            {lead.phone && (
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                                    <span>{lead.phone}</span>
                                                                </div>
                                                            )}
                                                            {lead.secondaryPhone && (
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <Phone className="w-4 h-4 text-gray-400" />
                                                                    <span>{lead.secondaryPhone}</span>
                                                                </div>
                                                            )}
                                                            {lead.email && (
                                                                <div className="flex items-center gap-2 text-sm">
                                                                    <Mail className="w-4 h-4 text-gray-400" />
                                                                    <span>{lead.email}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                                            Address
                                                        </h4>
                                                        <div className="space-y-1">
                                                            {lead.address && (
                                                                <p className="text-sm text-gray-700">{lead.address}</p>
                                                            )}
                                                            <div className="flex items-start gap-2 text-sm">
                                                                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                                                <span className="text-gray-700">
                                                                    {[lead.city, lead.state, lead.pincode]
                                                                        .filter(Boolean)
                                                                        .join(', ') || 'N/A'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                                            Additional Details
                                                        </h4>
                                                        <div className="space-y-1 text-sm">
                                                            <div>
                                                                <span className="text-gray-500">Created:</span>{' '}
                                                                <span className="text-gray-700">
                                                                    {formatISTDateDMY(lead.createdAt)}
                                                                </span>
                                                            </div>
                                                            {lead.statusUpdatedAt && (
                                                                <div>
                                                                    <span className="text-gray-500">Status Updated:</span>{' '}
                                                                    <span className="text-gray-700">
                                                                        {formatISTDateDMY(lead.statusUpdatedAt)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {showOwnerInfo && lead.currentOwner && (
                                                                <div className="flex items-center gap-2">
                                                                    <User className="w-4 h-4 text-gray-400" />
                                                                    <span className="text-gray-700">
                                                                        {lead.currentOwner.name || lead.currentOwner.email}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

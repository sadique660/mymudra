'use client';

import { useState } from 'react';
import { User, Check, X, Phone, MapPin, Briefcase, MessageSquare } from 'lucide-react';
import { Lead } from '@/lib/types/leads';
import { Card, CardContent, CardHeader } from '@/shared/ui/card/Card';
import { Button } from '@/shared/ui/button/Button';
import { Badge } from '@/shared/ui/badge/Badge';
import { formatISTDateTime } from '@/lib/utils/timezone';
import { Checkbox } from '@/shared/ui/checkbox/Checkbox';
import { cn } from '@/lib/utils/cn';

interface LeadCardProps {
    lead: Lead;
    isSelected?: boolean;
    onSelect?: () => void;
    onAssign?: () => void;
    onAssignmentSuccess?: () => void;
    showCheckbox?: boolean;
    showAssignedInfo?: boolean;
}

export function LeadCard({
    lead,
    isSelected = false,
    onSelect,
    onAssign,
    onAssignmentSuccess,
    showCheckbox = false,
    showAssignedInfo = false,
}: LeadCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    // CONFIGURATION: Adjust which fields show in compact view vs expanded view
    const compactFields = ['location', 'jobType', 'agree', 'disagree', 'callWithSenior'];
    const expandedFields = ['contactWithCustomer', 'customerIssue', 'remarks'];

    return (
        <Card className={cn(
            'transition-all duration-200 hover:shadow-md',
            isSelected && 'ring-2 ring-blue-500'
        )}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        {showCheckbox && (
                            <Checkbox
                                checked={isSelected}
                                onChange={onSelect}
                            />
                        )}

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-900 truncate">
                                    {(lead.firstName?.trim() || '') + (lead.lastName ? ` ${lead.lastName}` : '') || lead.currentOwner?.name || 'Unnamed Lead'}
                                </h3>
                                {lead.id && (
                                    <span className="text-sm text-gray-500">#{lead.id.slice(-6)}</span>
                                )}
                            </div>

                            {showAssignedInfo && (lead.currentOwner?.name ?? null) && (
                                <div className="flex items-center gap-1 mt-1">
                                    <User className="w-3 h-3 text-gray-400" />
                                    <span className="text-xs text-gray-600">{lead.currentOwner?.name}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-1">
                        {onAssign && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onAssign}
                            >
                                Assign
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            {isExpanded ? 'Less' : 'More'}
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-3">
                {/* Compact View - Always Visible */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                            {[lead.address, lead.city, lead.state, lead.pincode].filter(Boolean).join(', ') || '—'}
                        </span>
                    </div>

                    {lead.sourceType && (
                        <div className="flex items-center gap-2 text-sm">
                            <Briefcase className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{lead.sourceType}</span>
                        </div>
                    )}

                    {typeof lead.score === 'number' && (
                        <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                                <Check className="w-4 h-4 text-green-600" />
                                <span className="text-gray-600">Score: {lead.score}</span>
                            </div>
                        </div>
                    )}

                    {lead.phone && (
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <Badge variant={'default'}>
                                {lead.phone}
                            </Badge>
                        </div>
                    )}
                </div>

                {/* Expanded View - Conditional */}
                {isExpanded && (
                    <div className="pt-3 border-t border-gray-200 space-y-3">
                        <div>                            <label className="text-xs font-medium text-gray-500">Status Updated</label>
                            <p className="text-sm text-gray-900">{lead.statusUpdatedAt ? formatISTDateTime(lead.statusUpdatedAt) : '—'}</p>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-gray-500">Source</label>
                            <p className="text-sm text-gray-900">{lead.sourceName || lead.sourceType || '—'}</p>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-gray-500">Owner</label>
                            <p className="text-sm text-gray-900">{lead.currentOwner?.name || '—'}</p>
                        </div>

                        {/* CONFIGURATION: Add additional fields here if needed */}
                        {/* <div>
              <label className="text-xs font-medium text-gray-500">Additional Field</label>
              <p className="text-sm text-gray-900">Additional value</p>
            </div> */}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
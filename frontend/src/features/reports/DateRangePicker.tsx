'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { Input } from '@/shared/ui/input/Input';

interface DateRangePickerProps {
    startDate?: string;
    endDate?: string;
    onDateChange: (startDate: string, endDate: string) => void;
}

export function DateRangePicker({ startDate, endDate, onDateChange }: DateRangePickerProps) {
    const [localStartDate, setLocalStartDate] = useState(startDate || '');
    const [localEndDate, setLocalEndDate] = useState(endDate || '');

    const handleStartDateChange = (date: string) => {
        setLocalStartDate(date);
        if (date && localEndDate && date <= localEndDate) {
            onDateChange(date, localEndDate);
        }
    };

    const handleEndDateChange = (date: string) => {
        setLocalEndDate(date);
        if (localStartDate && date && localStartDate <= date) {
            onDateChange(localStartDate, date);
        }
    };

    return (
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-3">
                <Calendar className="w-4 h-4 inline mr-2" />
                Custom Date Range
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date
                    </label>
                    <Input
                        type="date"
                        value={localStartDate}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        End Date
                    </label>
                    <Input
                        type="date"
                        value={localEndDate}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                    />
                </div>
            </div>
            {(localStartDate && localEndDate && localStartDate > localEndDate) && (
                <p className="text-sm text-red-600 mt-2">
                    Start date cannot be after end date
                </p>
            )}
        </div>
    );
}
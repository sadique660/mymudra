'use client';

import { useState } from 'react';
import { Calendar, Filter, User, Link } from 'lucide-react';
import { ReportFilters as ReportFiltersType } from '@/lib/types/reports';
import { Button } from '@/shared/ui/button/Button';
import { DateRangePicker } from '@/features/reports/DateRangePicker';
import { dateRanges } from '@/lib/data/mock-reports';
import { mockUserConversions, mockLeadSources } from '@/lib/data/mock-reports';

interface ReportFiltersProps {
    filters: ReportFiltersType;
    onFilterChange: (filters: ReportFiltersType) => void;
    isLoading: boolean;
}

export function ReportFilters({ filters, onFilterChange, isLoading }: ReportFiltersProps) {
    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleDateRangeChange = (dateRange: string) => {
        onFilterChange({ ...filters, dateRange });
    };

    const handleCustomDateChange = (startDate: string, endDate: string) => {
        onFilterChange({
            ...filters,
            dateRange: 'custom',
            customStartDate: startDate,
            customEndDate: endDate,
        });
    };

    const handleUserChange = (userId: string) => {
        onFilterChange({ ...filters, userId: userId || undefined });
    };

    const handleSourceChange = (sourceType: string) => {
        onFilterChange({ ...filters, sourceType: sourceType || undefined });
    };

    const clearFilters = () => {
        onFilterChange({ dateRange: '30d' });
    };

    const hasAdvancedFilters = filters.userId || filters.sourceType;

    return (
        <div className="bg-white p-6 rounded-lg border border-gray-200 space-y-4">
            {/* Quick Date Range Selector */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    Time Period
                </label>
                <div className="flex flex-wrap gap-2">
                    {dateRanges.map((range) => (
                        <Button
                            key={range.value}
                            variant={filters.dateRange === range.value ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleDateRangeChange(range.value)}
                            disabled={isLoading}
                        >
                            {range.label}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Custom Date Range */}
            {filters.dateRange === 'custom' && (
                <DateRangePicker
                    startDate={filters.customStartDate}
                    endDate={filters.customEndDate}
                    onDateChange={handleCustomDateChange}
                />
            )}

            {/* Advanced Filters Toggle */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    leftIcon={Filter}
                >
                    Advanced Filters {hasAdvancedFilters && '•'}
                </Button>

                {hasAdvancedFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear Filters
                    </Button>
                )}
            </div>

            {/* Advanced Filters */}
            {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    {/* User Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <User className="w-4 h-4 inline mr-2" />
                            Filter by User
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            value={filters.userId || ''}
                            onChange={(e) => handleUserChange(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="">All Users</option>
                            {mockUserConversions.map(user => (
                                <option key={user.userId} value={user.userId}>
                                    {user.userName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Lead Source Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Link className="w-4 h-4 inline mr-2" />
                            Filter by Lead Source
                        </label>
                        <select
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            value={filters.sourceType || ''}
                            onChange={(e) => handleSourceChange(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="">All Sources</option>
                            {mockLeadSources.map(source => (
                                <option key={source.sourceType} value={source.sourceType}>
                                    {source.sourceType}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* CONFIGURATION: Add more advanced filter options here */}
                    {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Filter
            </label>
            <select
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.status || ''}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="converted">Converted</option>
              <option value="pending">Pending</option>
              <option value="new">New</option>
            </select>
          </div> */}
                </div>
            )}
        </div>
    );
}
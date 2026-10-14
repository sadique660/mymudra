import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card/Card';
import { cn } from '@/lib/utils/cn';

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, className }: StatsCardProps) {
    return (
        <Card className={cn('hover:shadow-lg transition-shadow duration-200', className)}>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-600">{title}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                        {trend && (
                            <p className="text-sm text-green-600 mt-1">{trend}</p>
                        )}
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg">
                        <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
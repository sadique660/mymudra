'use client';

import { ChartData } from '@/lib/types/reports';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card/Card';

interface ReportChartProps {
    title: string;
    data: ChartData[];
    type: 'line' | 'bar' | 'pie';
    color?: string;
}

export function ReportChart({ title, data, type, color = 'blue' }: ReportChartProps) {
    // Simple SVG-based chart implementation
    // In a real app, you might want to use a charting library like Chart.js or Recharts

    const maxValue = Math.max(...data.map(item => item.value));
    const minValue = Math.min(...data.map(item => item.value));
    const range = maxValue - minValue;

    const getBarHeight = (value: number) => {
        return range > 0 ? ((value - minValue) / range) * 100 : 50;
    };

    const getColorClass = () => {
        const colorMap: { [key: string]: string } = {
            blue: 'bg-blue-500',
            green: 'bg-green-500',
            red: 'bg-red-500',
            purple: 'bg-purple-500',
            orange: 'bg-orange-500',
        };
        return colorMap[color] || colorMap.blue;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-64 flex items-end justify-between gap-2 pt-4">
                    {data.map((item, index) => (
                        <div key={index} className="flex flex-col items-center flex-1">
                            {type === 'bar' && (
                                <>
                                    <div className="text-xs text-gray-500 mb-1">{item.value}</div>
                                    <div
                                        className={`w-full ${getColorClass()} rounded-t transition-all duration-300 hover:opacity-80`}
                                        style={{ height: `${getBarHeight(item.value)}%` }}
                                    ></div>
                                    <div className="text-xs text-gray-600 mt-2 text-center">
                                        {item.label}
                                    </div>
                                </>
                            )}

                            {type === 'line' && (
                                <>
                                    <div className="relative flex-1 w-full">
                                        {/* This is a simplified line chart - consider using a proper chart library */}
                                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
                                            <div className="text-xs text-gray-500">{item.value}</div>
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-600 mt-2">{item.label}</div>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                {/* Fallback message for line charts (simplified implementation) */}
                {type === 'line' && (
                    <div className="text-center py-8 text-gray-500">
                        Line chart visualization - integrate with Chart.js for full functionality
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
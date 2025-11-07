import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react';

interface MetricCardProps {
    title: string;
    value: string | number;
    change?: { value: number; type: 'increase' | 'decrease' };
    icon: React.ElementType;
}

const MetricCard = ({ title, value, change, icon: Icon }: MetricCardProps) => {
    return (
        <Card className="h-full border-border bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="flex items-baseline gap-2">
                    <div className="text-2xl font-bold text-foreground">{value}</div>
                    {change && (
                        <div className={`text-sm ${change.type === 'increase' ? 'text-green-500' : 'text-red-500'}`}>
                            {change.type === 'increase' ? '+' : '-'}
                            {change.value}%
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default MetricCard; 
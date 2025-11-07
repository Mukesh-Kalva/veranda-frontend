import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Line } from 'react-chartjs-2';

interface RevenueChartProps {
    data: {
        labels: string[];
        data: number[];
    };
}

const RevenueChart = ({ data }: RevenueChartProps) => {
    const chartData = {
        labels: data.labels,
        datasets: [
            {
                label: 'Revenue',
                data: data.data,
                borderColor: '#2563eb',
                backgroundColor: '#3b82f6',
                tension: 0.4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: function (value: any) {
                        return '$' + value.toLocaleString();
                    },
                },
            },
        },
    };

    return (
        <Card className="col-span-2 h-full border-border bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Revenue Overview</CardTitle>
                <Select defaultValue="6months">
                    <SelectTrigger className="h-8 w-[120px] border-border bg-card text-xs">
                        <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="6months">Last 6 Months</SelectItem>
                        <SelectItem value="ytd">Year to Date</SelectItem>
                        <SelectItem value="1year">Last Year</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent className="h-[300px]">
                <Line data={chartData} options={options} />
            </CardContent>
        </Card>
    );
};

export default RevenueChart; 
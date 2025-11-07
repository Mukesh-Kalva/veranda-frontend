import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pie } from 'react-chartjs-2';

interface LeadSourcesChartProps {
    data: Array<{
        name: string;
        value: number;
        color: string;
    }>;
}

const LeadSourcesChart = ({ data }: LeadSourcesChartProps) => {
    const chartData = {
        labels: data.map((source) => source.name),
        datasets: [
            {
                data: data.map((source) => source.value),
                backgroundColor: data.map((source) => source.color),
                borderWidth: 0,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    boxWidth: 12,
                    padding: 15,
                    color: '#374151',
                    font: {
                        size: 12,
                    },
                },
            },
        },
    };

    return (
        <Card className="h-full border-border bg-card shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Lead Sources</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <Pie data={chartData} options={options} />
            </CardContent>
        </Card>
    );
};

export default LeadSourcesChart; 
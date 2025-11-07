import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
    FileText, 
    Download, 
    Filter, 
    Calendar,
    Users,
    TrendingUp,
    Building2,
    Wrench,
    Folder,
    CheckSquare,
    Mail,
    BarChart3,
    PieChart,
    RefreshCw,
    Eye,
    Printer
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ReportData {
    clients?: any[];
    leads?: any[];
    quotes?: any[];
    projects?: any[];
    tasks?: any[];
    summary: any;
    generated_at: string;
    filters_applied: any;
}

interface BusinessReport {
    period: { from: string; to: string };
    clients: any;
    leads: any;
    quotes: any;
    projects: any;
    tasks: any;
    emails: any;
    trends: any;
    generated_at: string;
}

const Reports: React.FC = () => {
    const [activeReport, setActiveReport] = useState<string>('clients');
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [businessReport, setBusinessReport] = useState<BusinessReport | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState({
        status: '',
        type: '',
        date_from: '',
        date_to: '',
        industry: '',
        source: '',
        priority: '',
        assignee_id: ''
    });

    const reportTypes = [
        { id: 'clients', name: 'Client Reports', icon: Users, color: 'text-blue-600' },
        { id: 'leads', name: 'Lead Reports', icon: TrendingUp, color: 'text-green-600' },
        { id: 'quotes', name: 'Quote Reports', icon: FileText, color: 'text-purple-600' },
        { id: 'projects', name: 'Project Reports', icon: Folder, color: 'text-orange-600' },
        { id: 'tasks', name: 'Task Reports', icon: CheckSquare, color: 'text-red-600' },
        { id: 'business', name: 'Business Reports', icon: BarChart3, color: 'text-indigo-600' }
    ];

    const generateReport = async (reportType: string) => {
        try {
            setLoading(true);
            setError(null);
            
            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) queryParams.append(key, value);
            });
            
            const response = await fetch(`/api/reports/${reportType}?${queryParams.toString()}`);
            const data = await response.json();
            
            if (data.success) {
                if (reportType === 'business') {
                    setBusinessReport(data.data);
                } else {
                    setReportData(data.data);
                }
            } else {
                setError(data.message || 'Failed to generate report');
            }
        } catch (err) {
            console.error('Error generating report:', err);
            setError('Error generating report');
        } finally {
            setLoading(false);
        }
    };

    const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
        // Implementation for exporting reports
        console.log(`Exporting ${activeReport} report as ${format}`);
    };

    const StatCard = ({ title, value, subtitle, icon: Icon, color }: {
        title: string;
        value: number | string;
        subtitle?: string;
        icon: any;
        color: string;
    }) => (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </CardContent>
        </Card>
    );

    const MetricCard = ({ title, value, total, color }: {
        title: string;
        value: number;
        total: number;
        color: string;
    }) => {
        const percentage = total > 0 ? (value / total) * 100 : 0;
        return (
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center space-x-2">
                        <div className="flex-1">
                            <div className="text-2xl font-bold">{value}</div>
                            <div className="text-xs text-muted-foreground">of {total}</div>
                        </div>
                        <div className="w-16">
                            <Progress value={percentage} className="h-2" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Reports & Analytics</h1>
                    <p className="text-muted-foreground">Generate comprehensive business reports</p>
                </div>
                <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                    </Button>
                    <Button variant="outline" size="sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        Date Range
                    </Button>
                </div>
            </div>

            {/* Report Type Selection */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {reportTypes.map((report) => {
                    const Icon = report.icon;
                    return (
                        <Card 
                            key={report.id}
                            className={`cursor-pointer transition-all hover:shadow-lg ${
                                activeReport === report.id ? 'ring-2 ring-blue-500' : ''
                            }`}
                            onClick={() => setActiveReport(report.id)}
                        >
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{report.name}</CardTitle>
                                <Icon className={`h-4 w-4 ${report.color}`} />
                            </CardHeader>
                            <CardContent>
                                <Button 
                                    onClick={() => generateReport(report.id)}
                                    disabled={loading}
                                    className="w-full"
                                >
                                    {loading ? (
                                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                        <FileText className="h-4 w-4 mr-2" />
                                    )}
                                    Generate Report
                                </Button>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Report Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label className="text-sm font-medium">Status</label>
                            <select 
                                className="w-full mt-1 p-2 border rounded-md"
                                value={filters.status}
                                onChange={(e) => setFilters({...filters, status: e.target.value})}
                            >
                                <option value="">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="completed">Completed</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Date From</label>
                            <input 
                                type="date" 
                                className="w-full mt-1 p-2 border rounded-md"
                                value={filters.date_from}
                                onChange={(e) => setFilters({...filters, date_from: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Date To</label>
                            <input 
                                type="date" 
                                className="w-full mt-1 p-2 border rounded-md"
                                value={filters.date_to}
                                onChange={(e) => setFilters({...filters, date_to: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Industry</label>
                            <select 
                                className="w-full mt-1 p-2 border rounded-md"
                                value={filters.industry}
                                onChange={(e) => setFilters({...filters, industry: e.target.value})}
                            >
                                <option value="">All Industries</option>
                                <option value="construction">Construction</option>
                                <option value="technology">Technology</option>
                                <option value="healthcare">Healthcare</option>
                                <option value="finance">Finance</option>
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                        <p className="text-red-600">{error}</p>
                    </CardContent>
                </Card>
            )}

            {/* Report Results */}
            {reportData && (
                <div className="space-y-6">
                    {/* Summary Stats */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {Object.entries(reportData.summary).map(([key, value]) => {
                            if (typeof value === 'number') {
                                return (
                                    <StatCard
                                        key={key}
                                        title={key.replace(/_/g, ' ').toUpperCase()}
                                        value={value}
                                        icon={FileText}
                                        color="text-blue-600"
                                    />
                                );
                            }
                            return null;
                        })}
                    </div>

                    {/* Data Table */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>
                                {activeReport.charAt(0).toUpperCase() + activeReport.slice(1)} Data
                            </CardTitle>
                            <div className="flex space-x-2">
                                <Button variant="outline" size="sm" onClick={() => exportReport('pdf')}>
                                    <Download className="h-4 w-4 mr-2" />
                                    PDF
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => exportReport('excel')}>
                                    <Download className="h-4 w-4 mr-2" />
                                    Excel
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => exportReport('csv')}>
                                    <Download className="h-4 w-4 mr-2" />
                                    CSV
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left p-2">Name</th>
                                            <th className="text-left p-2">Status</th>
                                            <th className="text-left p-2">Created</th>
                                            <th className="text-left p-2">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(reportData[activeReport as keyof ReportData] as any[])?.slice(0, 10).map((item: any, index: number) => (
                                            <tr key={index} className="border-b">
                                                <td className="p-2">{item.name || item.title}</td>
                                                <td className="p-2">
                                                    <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                                                        {item.status}
                                                    </Badge>
                                                </td>
                                                <td className="p-2">
                                                    {new Date(item.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="p-2">
                                                    <div className="flex space-x-1">
                                                        <Button variant="outline" size="sm">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="outline" size="sm">
                                                            <Printer className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Business Report */}
            {businessReport && (
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Business Overview Report</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Period: {new Date(businessReport.period.from).toLocaleDateString()} - {new Date(businessReport.period.to).toLocaleDateString()}
                            </p>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <StatCard
                                    title="Total Clients"
                                    value={businessReport.clients.total}
                                    icon={Users}
                                    color="text-blue-600"
                                />
                                <StatCard
                                    title="Total Leads"
                                    value={businessReport.leads.total}
                                    icon={TrendingUp}
                                    color="text-green-600"
                                />
                                <StatCard
                                    title="Total Quotes"
                                    value={businessReport.quotes.total}
                                    icon={FileText}
                                    color="text-purple-600"
                                />
                                <StatCard
                                    title="Total Projects"
                                    value={businessReport.projects.total}
                                    icon={Folder}
                                    color="text-orange-600"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trends Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Monthly Trends</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <LineChart data={businessReport.trends.clients_by_month}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="count" stroke="#8884d8" name="Clients" />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default Reports;

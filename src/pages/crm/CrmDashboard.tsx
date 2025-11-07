import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
    Users, 
    TrendingUp, 
    Building2, 
    Wrench, 
    FileText, 
    Folder, 
    CheckSquare, 
    Mail,
    BarChart3,
    PieChart,
    Download,
    RefreshCw,
    Calendar,
    DollarSign,
    Target,
    Activity
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RechartsPieChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface CrmDashboardData {
    overview: {
        clients: { total: number; active: number; inactive: number };
        leads: { total: number; active: number; inactive: number };
        vendors: { total: number; active: number; inactive: number };
        trades: { total: number; active: number; inactive: number };
        quotes: { total: number; draft: number; sent: number; accepted: number; rejected: number; expired: number; total_value: number; accepted_value: number };
        projects: { total: number; active: number; completed: number; on_hold: number };
        tasks: { total: number; completed: number; pending: number; in_progress: number };
        emails: { total: number; unread: number; read: number };
        conversion_rates: { lead_to_client: number; quote_acceptance: number };
    };
    clients: any;
    leads: any;
    vendors: any;
    trades: any;
    quotes: any;
    projects: any;
    tasks: any;
    emails: any;
    recent_activities: any[];
    charts: any;
    reports: any;
}

const CrmDashboard: React.FC = () => {
    const [dashboardData, setDashboardData] = useState<CrmDashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/crm/dashboard');
            const data = await response.json();
            
            if (data.success) {
                setDashboardData(data.data);
            } else {
                setError('Failed to fetch dashboard data');
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Error loading dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color, subtitle }: {
        title: string;
        value: number;
        icon: any;
        color: string;
        subtitle?: string;
    }) => (
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value.toLocaleString()}</div>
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading CRM dashboard...</p>
                </div>
            </div>
        );
    }

    if (error || !dashboardData) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <p className="text-red-500 mb-4">{error || 'Failed to load dashboard data'}</p>
                    <Button onClick={fetchDashboardData} variant="outline">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Retry
                    </Button>
                </div>
            </div>
        );
    }

    const { overview } = dashboardData;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">CRM Dashboard</h1>
                    <p className="text-muted-foreground">Comprehensive overview of your business</p>
                </div>
                <div className="flex space-x-2">
                    <Button onClick={fetchDashboardData} variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Clients"
                    value={overview.clients.total}
                    icon={Users}
                    color="text-blue-600"
                    subtitle={`${overview.clients.active} active`}
                />
                <StatCard
                    title="Total Leads"
                    value={overview.leads.total}
                    icon={TrendingUp}
                    color="text-green-600"
                    subtitle={`${overview.leads.active} active`}
                />
                <StatCard
                    title="Total Quotes"
                    value={overview.quotes.total}
                    icon={FileText}
                    color="text-purple-600"
                    subtitle={`${overview.quotes.accepted} accepted`}
                />
                <StatCard
                    title="Total Projects"
                    value={overview.projects.total}
                    icon={Folder}
                    color="text-orange-600"
                    subtitle={`${overview.projects.active} active`}
                />
            </div>

            {/* Detailed Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    title="Active Clients"
                    value={overview.clients.active}
                    total={overview.clients.total}
                    color="bg-blue-500"
                />
                <MetricCard
                    title="Active Leads"
                    value={overview.leads.active}
                    total={overview.leads.total}
                    color="bg-green-500"
                />
                <MetricCard
                    title="Completed Tasks"
                    value={overview.tasks.completed}
                    total={overview.tasks.total}
                    color="bg-purple-500"
                />
                <MetricCard
                    title="Unread Emails"
                    value={overview.emails.unread}
                    total={overview.emails.total}
                    color="bg-red-500"
                />
            </div>

            {/* Conversion Rates */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Target className="h-5 w-5 mr-2" />
                            Conversion Rates
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Lead to Client</span>
                                <span className="text-2xl font-bold text-green-600">
                                    {overview.conversion_rates.lead_to_client}%
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Quote Acceptance</span>
                                <span className="text-2xl font-bold text-blue-600">
                                    {overview.conversion_rates.quote_acceptance}%
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <DollarSign className="h-5 w-5 mr-2" />
                            Quote Values
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Total Quote Value</span>
                                <span className="text-2xl font-bold text-green-600">
                                    ${overview.quotes.total_value?.toLocaleString() || '0'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Accepted Value</span>
                                <span className="text-2xl font-bold text-blue-600">
                                    ${overview.quotes.accepted_value?.toLocaleString() || '0'}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs for Detailed Views */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="clients">Clients</TabsTrigger>
                    <TabsTrigger value="leads">Leads</TabsTrigger>
                    <TabsTrigger value="quotes">Quotes</TabsTrigger>
                    <TabsTrigger value="projects">Projects</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Activities</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {dashboardData.recent_activities?.slice(0, 10).map((activity: any, index: number) => (
                                        <div key={index} className="flex items-center space-x-3">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">{activity.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {activity.type} {activity.action} • {new Date(activity.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Monthly Trends</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={dashboardData.charts?.monthly_clients || []}>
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
                </TabsContent>

                <TabsContent value="clients" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Clients</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {dashboardData.clients?.recent_clients?.slice(0, 5).map((client: any) => (
                                        <div key={client.id} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{client.name}</p>
                                                <p className="text-sm text-muted-foreground">{client.email}</p>
                                            </div>
                                            <Badge variant={client.status === 'active' ? 'default' : 'secondary'}>
                                                {client.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Clients by Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RechartsPieChart>
                                        <Pie
                                            data={Object.entries(dashboardData.clients?.by_status || {}).map(([status, count]) => ({
                                                name: status,
                                                value: count
                                            }))}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {Object.entries(dashboardData.clients?.by_status || {}).map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 50%)`} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="leads" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Leads</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {dashboardData.leads?.recent_leads?.slice(0, 5).map((lead: any) => (
                                        <div key={lead.id} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{lead.name}</p>
                                                <p className="text-sm text-muted-foreground">{lead.source}</p>
                                            </div>
                                            <Badge variant={lead.status === 'active' ? 'default' : 'secondary'}>
                                                {lead.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Leads by Source</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {Object.entries(dashboardData.leads?.by_source || {}).map(([source, count]) => (
                                        <div key={source} className="flex items-center justify-between">
                                            <span className="text-sm">{source}</span>
                                            <Badge variant="outline">{count}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="quotes" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Quotes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {dashboardData.quotes?.recent_quotes?.slice(0, 5).map((quote: any) => (
                                        <div key={quote.id} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{quote.title}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    ${quote.total_amount?.toLocaleString()}
                                                </p>
                                            </div>
                                            <Badge variant={
                                                quote.status === 'accepted' ? 'default' :
                                                quote.status === 'sent' ? 'secondary' : 'outline'
                                            }>
                                                {quote.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Quotes by Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {Object.entries(dashboardData.quotes?.by_status || {}).map(([status, count]) => (
                                        <div key={status} className="flex items-center justify-between">
                                            <span className="text-sm capitalize">{status}</span>
                                            <Badge variant="outline">{count}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="projects" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Projects</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {dashboardData.projects?.recent_projects?.slice(0, 5).map((project: any) => (
                                        <div key={project.id} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{project.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {project.client?.name}
                                                </p>
                                            </div>
                                            <Badge variant={
                                                project.status === 'active' ? 'default' :
                                                project.status === 'completed' ? 'secondary' : 'outline'
                                            }>
                                                {project.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Projects by Status</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {Object.entries(dashboardData.projects?.by_status || {}).map(([status, count]) => (
                                        <div key={status} className="flex items-center justify-between">
                                            <span className="text-sm capitalize">{status}</span>
                                            <Badge variant="outline">{count}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="reports" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(dashboardData.reports || {}).map(([category, reports]: [string, any]) => (
                            <Card key={category}>
                                <CardHeader>
                                    <CardTitle className="capitalize">{category.replace('_', ' ')} Reports</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {Object.entries(reports).map(([key, title]) => (
                                            <Button
                                                key={key}
                                                variant="outline"
                                                className="w-full justify-start"
                                                onClick={() => {/* Handle report generation */}}
                                            >
                                                <FileText className="h-4 w-4 mr-2" />
                                                {title}
                                            </Button>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default CrmDashboard;

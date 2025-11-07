import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertCircle, Building, Calendar, CheckCircle2, FileText, Link as LinkIcon, Lock, Mail, Settings, Shield, XCircle } from 'lucide-react';
import { useState } from 'react';

// Define the types of integration categories
type IntegrationCategoryType = 'communication' | 'other';

// Interface for integration category buttons
interface IntegrationCategory {
    id: string;
    name: string;
    icon: React.ElementType;
    description: string;
    color: string;
    integrations: string[];
    route: string;
}

// Define integration categories for the buttons
const integrationCategories: IntegrationCategory[] = [
    {
        id: 'communication',
        name: 'Communication',
        icon: Mail,
        description: 'Email, calendar, and messaging integrations',
        color: 'bg-blue-100 text-blue-600',
        integrations: ['Gmail', 'Outlook', 'Google Calendar'],
        route: '/integrations/categories/communication',
    },
    {
        id: 'other',
        name: 'Supplier API',
        icon: Building,
        description: 'Connect to supplier inventory and pricing APIs',
                        color: 'bg-muted text-muted-foreground',
        integrations: ['Supplier API'],
        route: '/integrations/supplier-api',
    },
];

interface Integration {
    id: string;
    name: string;
    icon: React.ElementType;
    buttonText: string;
    description: string;
    status: 'connected' | 'not_connected' | 'error';
    category: 'communication' | 'other';
    lastSync?: string;
    usageStats?: {
        used: number;
        total: number;
        unit: string;
    };
    route?: string;
}

const integrations: Integration[] = [
    {
        id: '3',
        name: 'Google Calendar',
        icon: Calendar,
        buttonText: 'Configure',
        description: 'Calendar and scheduling integration',
        status: 'connected',
        category: 'communication',
        lastSync: '1 hour ago',
        route: '/integrations/calendar',
    },
    {
        id: '5',
        name: 'Gmail',
        icon: Mail,
        buttonText: 'Configure',
        description: 'Email integration and automation',
        status: 'connected',
        category: 'communication',
        lastSync: '10 minutes ago',
        usageStats: {
            used: 8500,
            total: 10000,
            unit: 'emails/month',
        },
        route: '/integrations/email',
    },
    {
        id: '7',
        name: 'Supplier API',
        icon: Building,
        buttonText: 'Configure',
        description: 'Connect to supplier inventory and pricing APIs',
        status: 'connected',
        category: 'other',
        lastSync: '15 minutes ago',
        route: '/integrations/supplier-api',
    },
];

const mockMetrics = {
    totalIntegrations: integrations.length,
    connectedIntegrations: integrations.filter((i) => i.status === 'connected').length,
    failedIntegrations: integrations.filter((i) => i.status === 'error').length,
    recentActivity: [
        {
            id: 1,
            integration: 'Gmail',
            action: 'Email synced',
            timestamp: '10 minutes ago',
            status: 'success',
        },
        {
            id: 2,
            integration: 'Google Calendar',
            action: 'Calendar synced',
            timestamp: '1 hour ago',
            status: 'success',
        },
        {
            id: 3,
            integration: 'Supplier API',
            action: 'API updated',
            timestamp: '15 minutes ago',
            status: 'info',
        },
    ],
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Integrations',
        href: '/integrations',
    },
];

// Interface for popular integrations
interface PopularIntegration {
    id: string;
    name: string;
    icon: React.ElementType;
    color: string;
    route: string;
}

// Define popular integrations with routes
const popularIntegrations: PopularIntegration[] = [
    {
        id: 'gmail',
        name: 'Gmail',
        icon: Mail,
        color: 'text-blue-600',
        route: '/integrations/email',
    },
    {
        id: 'google-calendar',
        name: 'Google Calendar',
        icon: Calendar,
        color: 'text-green-600',
        route: '/integrations/calendar',
    },
    {
        id: 'supplier-api',
        name: 'Supplier API',
        icon: Building,
                        color: 'text-muted-foreground',
        route: '/integrations/supplier-api',
    },
];

// Interface for security settings
interface SecuritySetting {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    recommended: boolean;
}

// Mock security settings data
const securitySettings: SecuritySetting[] = [
    {
        id: 'two-factor',
        name: 'Two-Factor Authentication',
        description: 'Require 2FA for all integration access',
        enabled: true,
        recommended: true,
    },
    {
        id: 'api-key-rotation',
        name: 'API Key Rotation',
        description: 'Automatically rotate API keys every 90 days',
        enabled: false,
        recommended: true,
    },
    {
        id: 'ip-restrictions',
        name: 'IP Restrictions',
        description: 'Limit API access to specific IP addresses',
        enabled: false,
        recommended: false,
    },
    {
        id: 'audit-logging',
        name: 'Enhanced Audit Logging',
        description: 'Detailed logs of all integration activity',
        enabled: true,
        recommended: true,
    },
    {
        id: 'encrypted-storage',
        name: 'Encrypted Credential Storage',
        description: 'Store all integration credentials with enhanced encryption',
        enabled: true,
        recommended: true,
    },
];

const MetricCard = ({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: string | number;
    description: string;
    icon: React.ElementType;
}) => {
    return (
                        <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="space-y-1">
                    <div className="text-2xl font-bold text-foreground">{value}</div>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
            </CardContent>
        </Card>
    );
};

const RecentActivity = () => {
    return (
        <Card className="shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {mockMetrics.recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-4">
                            <div
                                className={`rounded-full p-2 ${
                                    activity.status === 'success' ? 'bg-green-100' : activity.status === 'error' ? 'bg-red-100' : 'bg-blue-100'
                                }`}
                            >
                                {activity.status === 'success' ? (
                                    <CheckCircle2
                                        className={`h-4 w-4 ${
                                            activity.status === 'success'
                                                ? 'text-green-600'
                                                : activity.status === 'error'
                                                  ? 'text-red-600'
                                                  : 'text-blue-600'
                                        }`}
                                    />
                                ) : activity.status === 'error' ? (
                                    <XCircle className="h-4 w-4 text-red-600" />
                                ) : (
                                    <AlertCircle className="h-4 w-4 text-blue-600" />
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-foreground">{activity.action}</p>
                                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                    <span>{activity.integration}</span>
                                    <span>•</span>
                                    <span>{activity.timestamp}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

const IntegrationList = () => {
    return (
        <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Available Integrations</CardTitle>
                <div className="flex items-center gap-4"></div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {integrations.map((integration) => (
                        <div
                            key={integration.id}
                            className="flex items-center justify-between rounded-lg border border-border bg-card p-4 shadow-sm"
                        >
                            <div className="flex min-w-0 flex-1 items-center space-x-4">
                                <div
                                    className={`rounded-lg p-2 ${
                                        integration.status === 'connected'
                                            ? 'bg-green-100'
                                            : integration.status === 'error'
                                              ? 'bg-red-100'
                                              : 'bg-gray-100'
                                    }`}
                                >
                                    <integration.icon
                                        className={`h-6 w-6 ${
                                            integration.status === 'connected'
                                                ? 'text-green-600'
                                                : integration.status === 'error'
                                                  ? 'text-red-600'
                                                  : 'text-muted-foreground'
                                        }`}
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium text-foreground">{integration.name}</p>
                                        <span
                                            className={`ml-2 inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                                integration.status === 'connected'
                                                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                    : integration.status === 'error'
                                                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                      : 'bg-muted text-muted-foreground border border-border'
                                            }`}
                                        >
                                            {integration.status === 'connected'
                                                ? 'Connected'
                                                : integration.status === 'error'
                                                  ? 'Error'
                                                  : 'Not Connected'}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-muted-foreground">{integration.description}</p>
                                    {integration.status === 'connected' && (
                                        <div className="mt-2">
                                            {integration.usageStats ? (
                                                <div className="space-y-1">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-muted-foreground">
                                                            {integration.usageStats.used} / {integration.usageStats.total}{' '}
                                                            {integration.usageStats.unit}
                                                        </span>
                                                        <span className="font-medium text-foreground">
                                                            {Math.round((integration.usageStats.used / integration.usageStats.total) * 100)}%
                                                        </span>
                                                    </div>
                                                    <Progress
                                                        value={(integration.usageStats.used / integration.usageStats.total) * 100}
                                                        className="h-1"
                                                    />
                                                </div>
                                            ) : (
                                                <p className="text-xs text-muted-foreground">Last synced: {integration.lastSync}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="ml-4 flex items-center gap-2">
                                {integration.route ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className={`h-8 border-border ${integration.status === 'connected' ? 'text-foreground' : 'text-blue-600'}`}
                                        asChild
                                    >
                                        <Link href={integration.route}>
                                            {integration.status === 'connected' ? (
                                                <>
                                                    <Settings className="mr-2 h-4 w-4" />
                                                    Configure
                                                </>
                                            ) : (
                                                <>
                                                    <LinkIcon className="mr-2 h-4 w-4" />
                                                    Connect
                                                </>
                                            )}
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className={`h-8 border-border ${integration.status === 'connected' ? 'text-foreground' : 'text-blue-600'}`}
                                    >
                                        {integration.status === 'connected' ? (
                                            <>
                                                <Settings className="mr-2 h-4 w-4" />
                                                Configure
                                            </>
                                        ) : (
                                            <>
                                                <LinkIcon className="mr-2 h-4 w-4" />
                                                Connect
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

// Security Settings Modal Component
const SecuritySettingsModal = ({
    isOpen,
    onClose,
    settings,
    onToggleSetting,
}: {
    isOpen: boolean;
    onClose: () => void;
    settings: SecuritySetting[];
    onToggleSetting: (id: string) => void;
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md bg-card border-border">
                <DialogHeader>
                    <DialogTitle className="flex items-center text-foreground">
                        <Shield className="mr-2 h-5 w-5 text-blue-600" />
                        Integration Security Settings
                    </DialogTitle>
                    <DialogDescription>Configure security settings for all your integrations</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {settings.map((setting) => (
                        <div key={setting.id} className="flex items-start space-x-4 rounded-lg border p-4">
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center">
                                    <p className="font-medium">{setting.name}</p>
                                    {setting.recommended && (
                                        <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
                                            Recommended
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">{setting.description}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch id={`switch-${setting.id}`} checked={setting.enabled} onCheckedChange={() => onToggleSetting(setting.id)} />
                                <Label htmlFor={`switch-${setting.id}`} className="sr-only">
                                    {setting.name}
                                </Label>
                            </div>
                        </div>
                    ))}
                </div>
                <DialogFooter className="sm:justify-between">
                                            <Button type="button" variant="outline" onClick={onClose} className="border-border bg-background text-foreground hover:bg-accent">
                        Cancel
                    </Button>
                    <Button type="button" onClick={onClose} className="bg-blue-600 text-white hover:bg-blue-700">
                        <Lock className="mr-2 h-4 w-4" />
                        Save Security Settings
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default function Integrations() {
    // State for security settings modal
    const [securityModalOpen, setSecurityModalOpen] = useState(false);
    const [securitySettingsState, setSecuritySettingsState] = useState<SecuritySetting[]>(securitySettings);

    // Function to toggle security settings
    const handleToggleSetting = (id: string) => {
        setSecuritySettingsState((prev) => prev.map((setting) => (setting.id === id ? { ...setting, enabled: !setting.enabled } : setting)));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Integrations Dashboard" />
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Integrations Dashboard</h1>
                        <p className="mt-1 text-muted-foreground">Manage your connected tools and services</p>
                    </div>
                    <Button
                        variant="outline"
                        className="border-border bg-background text-foreground hover:bg-accent"
                        onClick={() => setSecurityModalOpen(true)}
                    >
                        <Shield className="mr-2 h-4 w-4" />
                        Security Settings
                    </Button>
                </div>

                {/* Security Settings Modal */}
                <SecuritySettingsModal
                    isOpen={securityModalOpen}
                    onClose={() => setSecurityModalOpen(false)}
                    settings={securitySettingsState}
                    onToggleSetting={handleToggleSetting}
                />

                {/* Metrics Grid */}
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <MetricCard
                        title="Total Integrations"
                        value={mockMetrics.totalIntegrations}
                        description="Available integration points"
                        icon={LinkIcon}
                    />
                    <MetricCard
                        title="Connected Services"
                        value={mockMetrics.connectedIntegrations}
                        description="Active integrations"
                        icon={CheckCircle2}
                    />
                    <MetricCard
                        title="System Health"
                        value={mockMetrics.failedIntegrations > 0 ? 'Warning' : 'Good'}
                        description={
                            mockMetrics.failedIntegrations > 0
                                ? `${mockMetrics.failedIntegrations} integration(s) need attention`
                                : 'All systems operational'
                        }
                        icon={AlertCircle}
                    />
                </div>

                {/* Main Content */}
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <IntegrationList />
                    </div>
                    <div className="space-y-4 md:space-y-6">
                        <RecentActivity />
                        <Card className="shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Documentation</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <Button variant="outline" className="w-full justify-start border-border">
                                        <FileText className="mr-2 h-4 w-4" />
                                        Integration Guide
                                    </Button>
                                    <Button variant="outline" className="w-full justify-start border-border">
                                        <FileText className="mr-2 h-4 w-4" />
                                        API Documentation
                                    </Button>
                                    <Button variant="outline" className="w-full justify-start border-border">
                                        <FileText className="mr-2 h-4 w-4" />
                                        Troubleshooting
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

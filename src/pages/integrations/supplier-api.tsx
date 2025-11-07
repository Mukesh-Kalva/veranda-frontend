import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Building, Clock, Database, Key, Link as LinkIcon, Package, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Integrations',
        href: '/integrations',
    },
    {
        title: 'Supplier API',
        href: '/integrations/supplier-api',
    },
];

interface ApiConnection {
    id: string;
    name: string;
    description: string;
    baseUrl: string;
    authType: 'api_key' | 'oauth' | 'basic';
    isConnected: boolean;
    syncInterval: number;
    lastSync?: string;
}

export default function SupplierApiIntegration() {
    const [activeTab, setActiveTab] = useState('connections');
    const [apiConnections, setApiConnections] = useState<ApiConnection[]>([
        {
            id: '1',
            name: 'Acme Supplies',
            description: 'Main building materials supplier',
            baseUrl: 'https://api.acmesupplies.com/v1',
            authType: 'api_key',
            isConnected: true,
            syncInterval: 60,
            lastSync: '15 minutes ago',
        },
        {
            id: '2',
            name: 'BuildFast Inventory',
            description: 'Construction equipment provider',
            baseUrl: 'https://inventory-api.buildfast.com',
            authType: 'oauth',
            isConnected: false,
            syncInterval: 30,
        },
    ]);

    const [newConnection, setNewConnection] = useState({
        name: '',
        description: '',
        baseUrl: '',
        authType: 'api_key',
        apiKey: '',
        username: '',
        password: '',
        clientId: '',
        clientSecret: '',
        syncInterval: 60,
        enableInventorySync: true,
        enablePriceSync: true,
        enableOrderSync: false,
    });

    const handleNewConnectionChange = (field: string, value: any) => {
        setNewConnection((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleAddConnection = () => {
        // In a real app, this would connect to the API first
        const newApiConnection: ApiConnection = {
            id: Date.now().toString(),
            name: newConnection.name,
            description: newConnection.description,
            baseUrl: newConnection.baseUrl,
            authType: newConnection.authType as 'api_key' | 'oauth' | 'basic',
            isConnected: true,
            syncInterval: newConnection.syncInterval,
            lastSync: 'Just now',
        };

        setApiConnections((prev) => [...prev, newApiConnection]);

        // Reset form
        setNewConnection({
            name: '',
            description: '',
            baseUrl: '',
            authType: 'api_key',
            apiKey: '',
            username: '',
            password: '',
            clientId: '',
            clientSecret: '',
            syncInterval: 60,
            enableInventorySync: true,
            enablePriceSync: true,
            enableOrderSync: false,
        });

        // Switch to connections tab
        setActiveTab('connections');
    };

    const handleDisconnect = (id: string) => {
        setApiConnections((prev) => prev.map((conn) => (conn.id === id ? { ...conn, isConnected: false } : conn)));
    };

    const handleConnect = (id: string) => {
        setApiConnections((prev) => prev.map((conn) => (conn.id === id ? { ...conn, isConnected: true, lastSync: 'Just now' } : conn)));
    };

    const handleSyncNow = (id: string) => {
        // In a real app, this would trigger an API sync
        console.log(`Syncing supplier API ${id}`);
        setApiConnections((prev) => prev.map((conn) => (conn.id === id ? { ...conn, lastSync: 'Just now' } : conn)));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Supplier API Integration" />
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Supplier API Integration</h1>
                        <p className="mt-1 text-muted-foreground">Connect to your suppliers' systems for inventory and pricing</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid gap-4">
                    <Card className="shadow-sm">
                        <CardContent className="p-6">
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <TabsList className="mb-6">
                                    <TabsTrigger value="connections">API Connections</TabsTrigger>
                                    <TabsTrigger value="add">Add New Connection</TabsTrigger>
                                    <TabsTrigger value="settings">Global Settings</TabsTrigger>
                                </TabsList>

                                <TabsContent value="connections">
                                    <div className="space-y-6">
                                        {apiConnections.length === 0 ? (
                                            <div className="rounded-lg border border-border p-8 text-center">
                                                <Server className="mx-auto h-10 w-10 text-muted-foreground" />
                                                <h3 className="mt-2 text-sm font-medium text-foreground">No API connections</h3>
                                                <p className="mt-1 text-sm text-muted-foreground">Get started by adding a new supplier API connection.</p>
                                                <div className="mt-6">
                                                    <Button onClick={() => setActiveTab('add')} className="bg-blue-600 text-white hover:bg-blue-700">
                                                        <LinkIcon className="mr-2 h-4 w-4" />
                                                        Add API Connection
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex justify-between">
                                                    <h3 className="text-lg font-medium">Active Connections</h3>
                                                    <Button variant="outline" onClick={() => setActiveTab('add')}>
                                                        <LinkIcon className="mr-2 h-4 w-4" />
                                                        Add Connection
                                                    </Button>
                                                </div>
                                                <div className="space-y-4">
                                                    {apiConnections.map((connection) => (
                                                        <div key={connection.id} className="rounded-lg border border-border bg-card p-6 shadow-sm">
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex items-start space-x-4">
                                                                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                                                                        <Building className="h-6 w-6 text-blue-600" />
                                                                    </div>
                                                                    <div>
                                                                        <h4 className="font-medium text-foreground">{connection.name}</h4>
                                                                        <p className="mt-1 text-sm text-muted-foreground">{connection.description}</p>
                                                                        <div className="mt-2 flex items-center text-xs text-muted-foreground">
                                                                            <Server className="mr-1 h-3.5 w-3.5" />
                                                                            <span>{connection.baseUrl}</span>
                                                                        </div>
                                                                        <div className="mt-1 flex items-center text-xs text-muted-foreground">
                                                                            <Key className="mr-1 h-3.5 w-3.5" />
                                                                            <span>Auth: {connection.authType.replace('_', ' ').toUpperCase()}</span>
                                                                        </div>
                                                                        {connection.lastSync && connection.isConnected && (
                                                                            <div className="mt-1 flex items-center text-xs text-muted-foreground">
                                                                                <Clock className="mr-1 h-3.5 w-3.5" />
                                                                                <span>Last sync: {connection.lastSync}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    {connection.isConnected ? (
                                                                        <>
                                                                            <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                onClick={() => handleSyncNow(connection.id)}
                                                                            >
                                                                                <RefreshCw className="mr-1 h-3.5 w-3.5" />
                                                                                Sync Now
                                                                            </Button>
                                                                            <Button
                                                                                variant="outline"
                                                                                size="sm"
                                                                                onClick={() => handleDisconnect(connection.id)}
                                                                            >
                                                                                Disconnect
                                                                            </Button>
                                                                        </>
                                                                    ) : (
                                                                        <Button
                                                                            size="sm"
                                                                            className="bg-blue-600 text-white hover:bg-blue-700"
                                                                            onClick={() => handleConnect(connection.id)}
                                                                        >
                                                                            <LinkIcon className="mr-1 h-3.5 w-3.5" />
                                                                            Connect
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            {connection.isConnected && (
                                                                <div className="mt-4 grid grid-cols-3 gap-4 rounded-lg bg-muted p-4">
                                                                    <div className="flex flex-col items-center justify-center space-y-1 text-center">
                                                                        <Package className="h-5 w-5 text-blue-600" />
                                                                        <span className="text-sm font-medium">Inventory Sync</span>
                                                                        <span className="text-xs text-muted-foreground">
                                                                            Every {connection.syncInterval} min
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex flex-col items-center justify-center space-y-1 text-center">
                                                                        <Database className="h-5 w-5 text-blue-600" />
                                                                        <span className="text-sm font-medium">Price Updates</span>
                                                                        <span className="text-xs text-muted-foreground">Automatic</span>
                                                                    </div>
                                                                    <div className="flex flex-col items-center justify-center space-y-1 text-center">
                                                                        <ShieldCheck className="h-5 w-5 text-blue-600" />
                                                                        <span className="text-sm font-medium">Security</span>
                                                                        <span className="text-xs text-muted-foreground">Encrypted</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </TabsContent>

                                <TabsContent value="add">
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-medium">Add New API Connection</h3>
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="supplier-name">Supplier Name</Label>
                                                    <Input
                                                        id="supplier-name"
                                                        value={newConnection.name}
                                                        onChange={(e) => handleNewConnectionChange('name', e.target.value)}
                                                        placeholder="e.g. Acme Building Supplies"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="supplier-description">Description</Label>
                                                    <Textarea
                                                        id="supplier-description"
                                                        value={newConnection.description}
                                                        onChange={(e) => handleNewConnectionChange('description', e.target.value)}
                                                        placeholder="Brief description of this supplier"
                                                        rows={3}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="api-url">API Base URL</Label>
                                                    <Input
                                                        id="api-url"
                                                        value={newConnection.baseUrl}
                                                        onChange={(e) => handleNewConnectionChange('baseUrl', e.target.value)}
                                                        placeholder="https://api.example.com/v1"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="auth-type">Authentication Type</Label>
                                                    <Select
                                                        value={newConnection.authType}
                                                        onValueChange={(value) => handleNewConnectionChange('authType', value)}
                                                    >
                                                        <SelectTrigger id="auth-type">
                                                            <SelectValue placeholder="Select authentication type" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="api_key">API Key</SelectItem>
                                                            <SelectItem value="oauth">OAuth 2.0</SelectItem>
                                                            <SelectItem value="basic">Basic Auth</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                {/* Conditional auth fields based on auth type */}
                                                {newConnection.authType === 'api_key' && (
                                                    <div className="space-y-2">
                                                        <Label htmlFor="api-key">API Key</Label>
                                                        <Input
                                                            id="api-key"
                                                            value={newConnection.apiKey}
                                                            onChange={(e) => handleNewConnectionChange('apiKey', e.target.value)}
                                                            placeholder="Enter your API key"
                                                            type="password"
                                                        />
                                                    </div>
                                                )}

                                                {newConnection.authType === 'basic' && (
                                                    <>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="username">Username</Label>
                                                            <Input
                                                                id="username"
                                                                value={newConnection.username}
                                                                onChange={(e) => handleNewConnectionChange('username', e.target.value)}
                                                                placeholder="Username"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="password">Password</Label>
                                                            <Input
                                                                id="password"
                                                                value={newConnection.password}
                                                                onChange={(e) => handleNewConnectionChange('password', e.target.value)}
                                                                placeholder="Password"
                                                                type="password"
                                                            />
                                                        </div>
                                                    </>
                                                )}

                                                {newConnection.authType === 'oauth' && (
                                                    <>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="client-id">Client ID</Label>
                                                            <Input
                                                                id="client-id"
                                                                value={newConnection.clientId}
                                                                onChange={(e) => handleNewConnectionChange('clientId', e.target.value)}
                                                                placeholder="OAuth Client ID"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="client-secret">Client Secret</Label>
                                                            <Input
                                                                id="client-secret"
                                                                value={newConnection.clientSecret}
                                                                onChange={(e) => handleNewConnectionChange('clientSecret', e.target.value)}
                                                                placeholder="OAuth Client Secret"
                                                                type="password"
                                                            />
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            <div className="space-y-6">
                                                <div className="space-y-2">
                                                    <Label htmlFor="sync-interval">Sync Interval (minutes)</Label>
                                                    <Input
                                                        id="sync-interval"
                                                        type="number"
                                                        value={newConnection.syncInterval}
                                                        onChange={(e) => handleNewConnectionChange('syncInterval', parseInt(e.target.value) || 60)}
                                                        min={15}
                                                    />
                                                    <p className="text-xs text-muted-foreground">Minimum 15 minutes between syncs</p>
                                                </div>

                                                <div className="rounded-lg border border-border p-4">
                                                    <h4 className="mb-4 font-medium">Sync Settings</h4>
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="inventory-sync">Inventory Sync</Label>
                                                                <p className="text-sm text-muted-foreground">Sync product inventory levels</p>
                                                            </div>
                                                            <Switch
                                                                id="inventory-sync"
                                                                checked={newConnection.enableInventorySync}
                                                                onCheckedChange={(checked) =>
                                                                    handleNewConnectionChange('enableInventorySync', checked)
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="price-sync">Price Sync</Label>
                                                                <p className="text-sm text-muted-foreground">Sync product pricing information</p>
                                                            </div>
                                                            <Switch
                                                                id="price-sync"
                                                                checked={newConnection.enablePriceSync}
                                                                onCheckedChange={(checked) => handleNewConnectionChange('enablePriceSync', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="order-sync">Order Sync</Label>
                                                                <p className="text-sm text-muted-foreground">Send orders directly to supplier</p>
                                                            </div>
                                                            <Switch
                                                                id="order-sync"
                                                                checked={newConnection.enableOrderSync}
                                                                onCheckedChange={(checked) => handleNewConnectionChange('enableOrderSync', checked)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="rounded-lg bg-blue-50 p-4">
                                                    <div className="flex">
                                                        <div className="flex-shrink-0">
                                                            <ShieldCheck className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                        <div className="ml-3">
                                                            <h3 className="text-sm font-medium text-blue-800">Security Note</h3>
                                                            <div className="mt-2 text-sm text-blue-700">
                                                                <p>
                                                                    All API credentials are encrypted in transit and at rest. We maintain secure
                                                                    connections with your suppliers.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex justify-end space-x-4">
                                                    <Button variant="outline" onClick={() => setActiveTab('connections')}>
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        onClick={handleAddConnection}
                                                        className="bg-blue-600 text-white hover:bg-blue-700"
                                                        disabled={!newConnection.name || !newConnection.baseUrl}
                                                    >
                                                        Add Connection
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="settings">
                                    <div className="space-y-6">
                                        <h3 className="text-lg font-medium">Global API Settings</h3>
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <Card className="border-border bg-card shadow-sm">
                                                <CardHeader>
                                                    <CardTitle>Rate Limiting</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="max-requests">Maximum Requests per Minute</Label>
                                                            <Input id="max-requests" type="number" defaultValue={60} />
                                                            <p className="text-xs text-muted-foreground">
                                                                Limit API calls to prevent hitting supplier rate limits
                                                            </p>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="retry-strategy">Retry Strategy</Label>
                                                            <Select defaultValue="exponential">
                                                                <SelectTrigger id="retry-strategy">
                                                                    <SelectValue placeholder="Select retry strategy" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="exponential">Exponential Backoff</SelectItem>
                                                                    <SelectItem value="fixed">Fixed Interval</SelectItem>
                                                                    <SelectItem value="none">No Retries</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="border-border bg-card shadow-sm">
                                                <CardHeader>
                                                    <CardTitle>Error Handling</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="notify-errors">Error Notifications</Label>
                                                                <p className="text-sm text-muted-foreground">Receive notifications on API failures</p>
                                                            </div>
                                                            <Switch id="notify-errors" defaultChecked />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="auto-retry">Automatic Retry</Label>
                                                                <p className="text-sm text-muted-foreground">Automatically retry failed requests</p>
                                                            </div>
                                                            <Switch id="auto-retry" defaultChecked />
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="border-border bg-card shadow-sm">
                                                <CardHeader>
                                                    <CardTitle>Data Mapping</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="auto-mapping">Automatic Field Mapping</Label>
                                                                <p className="text-sm text-muted-foreground">Try to automatically map API fields</p>
                                                            </div>
                                                            <Switch id="auto-mapping" defaultChecked />
                                                        </div>
                                                        <Button variant="outline" className="w-full">
                                                            Configure Field Mappings
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="border-border bg-card shadow-sm">
                                                <CardHeader>
                                                    <CardTitle>Webhooks</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="enable-webhooks">Enable Webhooks</Label>
                                                                <p className="text-sm text-muted-foreground">Allow suppliers to push data via webhooks</p>
                                                            </div>
                                                            <Switch id="enable-webhooks" defaultChecked />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="webhook-secret">Webhook Secret</Label>
                                                            <div className="flex space-x-2">
                                                                <Input id="webhook-secret" type="password" defaultValue="wh_secret_12345" readOnly />
                                                                <Button variant="outline" size="sm">
                                                                    Regenerate
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        <div className="flex justify-end">
                                            <Button className="bg-blue-600 text-white hover:bg-blue-700">Save Global Settings</Button>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

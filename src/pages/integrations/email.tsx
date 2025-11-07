import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { ArrowRight, Clock, Mail, RefreshCw, Shield } from 'lucide-react';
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
        title: 'Email Integration',
        href: '/integrations/email',
    },
];

export default function EmailIntegration() {
    const [activeTab, setActiveTab] = useState('gmail');
    const [isConnected, setIsConnected] = useState(false);
    const [syncSettings, setSyncSettings] = useState({
        syncInbox: true,
        syncSent: true,
        syncInterval: 15,
        notifyOnNewEmail: true,
        autoTagEmails: true,
    });

    const handleOAuthConnect = (provider: string) => {
        // In a real implementation, this would redirect to the OAuth flow
        console.log(`Connecting to ${provider} via OAuth`);
        // Mock successful connection
        setTimeout(() => {
            setIsConnected(true);
        }, 1000);
    };

    const handleDisconnect = () => {
        setIsConnected(false);
    };

    const handleSyncSettingChange = (setting: string, value: boolean | number) => {
        setSyncSettings((prev) => ({
            ...prev,
            [setting]: value,
        }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Email Integration" />
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Email Integration</h1>
                        <p className="mt-1 text-muted-foreground">Connect and sync your email accounts</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <Card className="shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Email Provider</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Tabs value={activeTab} onValueChange={setActiveTab}>
                                    <TabsList className="mb-6">
                                        <TabsTrigger value="gmail">Gmail</TabsTrigger>
                                        <TabsTrigger value="outlook">Outlook</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="gmail">
                                        <div className="space-y-6">
                                            <div className="rounded-lg border border-border p-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                                                            <Mail className="h-6 w-6 text-red-600" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium">Gmail</h3>
                                                            <p className="text-sm text-muted-foreground">Connect your Google Mail account</p>
                                                        </div>
                                                    </div>
                                                    {isConnected ? (
                                                        <div className="flex items-center space-x-4">
                                                            <span className="text-sm text-green-600">Connected</span>
                                                            <Button variant="outline" onClick={handleDisconnect}>
                                                                Disconnect
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            onClick={() => handleOAuthConnect('gmail')}
                                                            className="bg-blue-600 text-white hover:bg-blue-700"
                                                        >
                                                            Connect with OAuth
                                                            <ArrowRight className="ml-2 h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            {isConnected && (
                                                <div className="space-y-6">
                                                    <h3 className="text-lg font-medium">Sync Settings</h3>
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-inbox">Sync Inbox</Label>
                                                                <p className="text-sm text-muted-foreground">Import and sync emails from your inbox</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-inbox"
                                                                checked={syncSettings.syncInbox}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncInbox', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-sent">Sync Sent Items</Label>
                                                                <p className="text-sm text-muted-foreground">Import and sync emails from your sent folder</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-sent"
                                                                checked={syncSettings.syncSent}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncSent', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="notify-new-email">Notifications</Label>
                                                                <p className="text-sm text-muted-foreground">Get notified when new emails arrive</p>
                                                            </div>
                                                            <Switch
                                                                id="notify-new-email"
                                                                checked={syncSettings.notifyOnNewEmail}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('notifyOnNewEmail', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="auto-tag">Auto-tag Emails</Label>
                                                                <p className="text-sm text-muted-foreground">Automatically categorize incoming emails</p>
                                                            </div>
                                                            <Switch
                                                                id="auto-tag"
                                                                checked={syncSettings.autoTagEmails}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('autoTagEmails', checked)}
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label htmlFor="sync-interval">Sync Interval (minutes)</Label>
                                                            <div className="mt-1 flex items-center space-x-4">
                                                                <Input
                                                                    id="sync-interval"
                                                                    type="number"
                                                                    value={syncSettings.syncInterval}
                                                                    onChange={(e) =>
                                                                        handleSyncSettingChange('syncInterval', parseInt(e.target.value) || 15)
                                                                    }
                                                                    className="w-24"
                                                                    min={5}
                                                                />
                                                                <Button variant="outline">
                                                                    <RefreshCw className="mr-2 h-4 w-4" />
                                                                    Sync Now
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="outlook">
                                        <div className="space-y-6">
                                            <div className="rounded-lg border border-border p-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                                                            <Mail className="h-6 w-6 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium">Outlook</h3>
                                                            <p className="text-sm text-muted-foreground">Connect your Microsoft Outlook account</p>
                                                        </div>
                                                    </div>
                                                    {isConnected ? (
                                                        <div className="flex items-center space-x-4">
                                                            <span className="text-sm text-green-600">Connected</span>
                                                            <Button variant="outline" onClick={handleDisconnect}>
                                                                Disconnect
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <Button
                                                            onClick={() => handleOAuthConnect('outlook')}
                                                            className="bg-blue-600 text-white hover:bg-blue-700"
                                                        >
                                                            Connect with OAuth
                                                            <ArrowRight className="ml-2 h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            {isConnected && (
                                                <div className="space-y-6">
                                                    <h3 className="text-lg font-medium">Sync Settings</h3>
                                                    <div className="space-y-4">
                                                        {/* Same settings as Gmail */}
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-inbox-outlook">Sync Inbox</Label>
                                                                <p className="text-sm text-muted-foreground">Import and sync emails from your inbox</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-inbox-outlook"
                                                                checked={syncSettings.syncInbox}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncInbox', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-sent-outlook">Sync Sent Items</Label>
                                                                <p className="text-sm text-muted-foreground">Import and sync emails from your sent folder</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-sent-outlook"
                                                                checked={syncSettings.syncSent}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncSent', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="notify-new-email-outlook">Notifications</Label>
                                                                <p className="text-sm text-muted-foreground">Get notified when new emails arrive</p>
                                                            </div>
                                                            <Switch
                                                                id="notify-new-email-outlook"
                                                                checked={syncSettings.notifyOnNewEmail}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('notifyOnNewEmail', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="auto-tag-outlook">Auto-tag Emails</Label>
                                                                <p className="text-sm text-muted-foreground">Automatically categorize incoming emails</p>
                                                            </div>
                                                            <Switch
                                                                id="auto-tag-outlook"
                                                                checked={syncSettings.autoTagEmails}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('autoTagEmails', checked)}
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label htmlFor="sync-interval-outlook">Sync Interval (minutes)</Label>
                                                            <div className="mt-1 flex items-center space-x-4">
                                                                <Input
                                                                    id="sync-interval-outlook"
                                                                    type="number"
                                                                    value={syncSettings.syncInterval}
                                                                    onChange={(e) =>
                                                                        handleSyncSettingChange('syncInterval', parseInt(e.target.value) || 15)
                                                                    }
                                                                    className="w-24"
                                                                    min={5}
                                                                />
                                                                <Button variant="outline">
                                                                    <RefreshCw className="mr-2 h-4 w-4" />
                                                                    Sync Now
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="space-y-6">
                        <Card className="border-border bg-card shadow-sm">
                            <CardHeader>
                                <CardTitle>Security & Permissions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="rounded-lg bg-blue-50 p-4">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <Shield className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div className="ml-3">
                                                <h3 className="text-sm font-medium text-foreground">OAuth Security</h3>
                                                <div className="mt-2 text-sm text-muted-foreground">
                                                    <p>
                                                        We use secure OAuth authentication to access your email. We never store your password and you
                                                        can revoke access at any time.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-medium text-foreground">Required Permissions</h4>
                                        <ul className="space-y-2 text-sm text-muted-foreground">
                                            <li className="flex items-center">
                                                <Clock className="mr-2 h-4 w-4" />
                                                Read access to emails
                                            </li>
                                            <li className="flex items-center">
                                                <Clock className="mr-2 h-4 w-4" />
                                                Send emails on your behalf
                                            </li>
                                            <li className="flex items-center">
                                                <Clock className="mr-2 h-4 w-4" />
                                                Manage email labels/folders
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

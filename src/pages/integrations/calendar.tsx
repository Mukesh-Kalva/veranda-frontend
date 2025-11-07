import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { ArrowRight, Calendar, CheckCircle, Clock, RefreshCw } from 'lucide-react';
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
        title: 'Calendar Sync',
        href: '/integrations/calendar',
    },
];

export default function CalendarSync() {
    const [activeTab, setActiveTab] = useState('google');
    const [isConnected, setIsConnected] = useState(false);
    const [syncSettings, setSyncSettings] = useState({
        syncDeadlines: true,
        syncEvents: true,
        reminderTime: '1day',
        calendarVisibility: 'private',
        syncDirection: 'both',
    });

    const handleOAuthConnect = (provider: string) => {
        // In a real implementation, this would redirect to the OAuth flow
        console.log(`Connecting to ${provider} calendar via OAuth`);
        // Mock successful connection
        setTimeout(() => {
            setIsConnected(true);
        }, 1000);
    };

    const handleDisconnect = () => {
        setIsConnected(false);
    };

    const handleSyncSettingChange = (setting: string, value: any) => {
        setSyncSettings((prev) => ({
            ...prev,
            [setting]: value,
        }));
    };

    const handleSyncNow = () => {
        // Mock sync operation
        console.log('Syncing calendar data now');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Calendar Sync" />
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Calendar Sync</h1>
                        <p className="mt-1 text-muted-foreground">Sync task deadlines with your calendar</p>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <Card className="shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Calendar Provider</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Tabs value={activeTab} onValueChange={setActiveTab}>
                                    <TabsList className="mb-6">
                                        <TabsTrigger value="google">Google Calendar</TabsTrigger>
                                        <TabsTrigger value="outlook">Outlook Calendar</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="google">
                                        <div className="space-y-6">
                                            <div className="rounded-lg border border-border p-6">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                                                            <Calendar className="h-6 w-6 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium">Google Calendar</h3>
                                                            <p className="text-sm text-muted-foreground">Sync task deadlines with Google Calendar</p>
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
                                                            onClick={() => handleOAuthConnect('google')}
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
                                                                <Label htmlFor="sync-deadlines">Sync Task Deadlines</Label>
                                                                <p className="text-sm text-muted-foreground">Sync upcoming task deadlines to your calendar</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-deadlines"
                                                                checked={syncSettings.syncDeadlines}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncDeadlines', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-events">Sync Events</Label>
                                                                <p className="text-sm text-muted-foreground">Sync project events and milestones</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-events"
                                                                checked={syncSettings.syncEvents}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncEvents', checked)}
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label>Reminder Time</Label>
                                                            <RadioGroup
                                                                value={syncSettings.reminderTime}
                                                                onValueChange={(value) => handleSyncSettingChange('reminderTime', value)}
                                                                className="grid grid-cols-2 gap-4 sm:grid-cols-4"
                                                            >
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="30min" id="r1" />
                                                                    <Label htmlFor="r1">30 minutes</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1hour" id="r2" />
                                                                    <Label htmlFor="r2">1 hour</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1day" id="r3" />
                                                                    <Label htmlFor="r3">1 day</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1week" id="r4" />
                                                                    <Label htmlFor="r4">1 week</Label>
                                                                </div>
                                                            </RadioGroup>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="calendar-visibility">Calendar Visibility</Label>
                                                            <Select
                                                                value={syncSettings.calendarVisibility}
                                                                onValueChange={(value) => handleSyncSettingChange('calendarVisibility', value)}
                                                            >
                                                                <SelectTrigger id="calendar-visibility">
                                                                    <SelectValue placeholder="Select visibility" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="private">Private</SelectItem>
                                                                    <SelectItem value="public">Public</SelectItem>
                                                                    <SelectItem value="team">Team Only</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="sync-direction">Sync Direction</Label>
                                                            <Select
                                                                value={syncSettings.syncDirection}
                                                                onValueChange={(value) => handleSyncSettingChange('syncDirection', value)}
                                                            >
                                                                <SelectTrigger id="sync-direction">
                                                                    <SelectValue placeholder="Select sync direction" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="both">Bidirectional</SelectItem>
                                                                    <SelectItem value="to-calendar">Only to Calendar</SelectItem>
                                                                    <SelectItem value="from-calendar">Only from Calendar</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>

                                                        <div className="pt-4">
                                                            <Button onClick={handleSyncNow} className="bg-blue-600 text-white hover:bg-blue-700">
                                                                <RefreshCw className="mr-2 h-4 w-4" />
                                                                Sync Now
                                                            </Button>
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
                                                            <Calendar className="h-6 w-6 text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-medium">Outlook Calendar</h3>
                                                            <p className="text-sm text-muted-foreground">Sync task deadlines with Outlook Calendar</p>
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
                                                        {/* Same settings as Google Calendar */}
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-deadlines-outlook">Sync Task Deadlines</Label>
                                                                <p className="text-sm text-muted-foreground">Sync upcoming task deadlines to your calendar</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-deadlines-outlook"
                                                                checked={syncSettings.syncDeadlines}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncDeadlines', checked)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <Label htmlFor="sync-events-outlook">Sync Events</Label>
                                                                <p className="text-sm text-muted-foreground">Sync project events and milestones</p>
                                                            </div>
                                                            <Switch
                                                                id="sync-events-outlook"
                                                                checked={syncSettings.syncEvents}
                                                                onCheckedChange={(checked) => handleSyncSettingChange('syncEvents', checked)}
                                                            />
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label>Reminder Time</Label>
                                                            <RadioGroup
                                                                value={syncSettings.reminderTime}
                                                                onValueChange={(value) => handleSyncSettingChange('reminderTime', value)}
                                                                className="grid grid-cols-2 gap-4 sm:grid-cols-4"
                                                            >
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="30min" id="o1" />
                                                                    <Label htmlFor="o1">30 minutes</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1hour" id="o2" />
                                                                    <Label htmlFor="o2">1 hour</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1day" id="o3" />
                                                                    <Label htmlFor="o3">1 day</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <RadioGroupItem value="1week" id="o4" />
                                                                    <Label htmlFor="o4">1 week</Label>
                                                                </div>
                                                            </RadioGroup>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="calendar-visibility-outlook">Calendar Visibility</Label>
                                                            <Select
                                                                value={syncSettings.calendarVisibility}
                                                                onValueChange={(value) => handleSyncSettingChange('calendarVisibility', value)}
                                                            >
                                                                <SelectTrigger id="calendar-visibility-outlook">
                                                                    <SelectValue placeholder="Select visibility" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="private">Private</SelectItem>
                                                                    <SelectItem value="public">Public</SelectItem>
                                                                    <SelectItem value="team">Team Only</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>

                                                        <div className="space-y-2">
                                                            <Label htmlFor="sync-direction-outlook">Sync Direction</Label>
                                                            <Select
                                                                value={syncSettings.syncDirection}
                                                                onValueChange={(value) => handleSyncSettingChange('syncDirection', value)}
                                                            >
                                                                <SelectTrigger id="sync-direction-outlook">
                                                                    <SelectValue placeholder="Select sync direction" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="both">Bidirectional</SelectItem>
                                                                    <SelectItem value="to-calendar">Only to Calendar</SelectItem>
                                                                    <SelectItem value="from-calendar">Only from Calendar</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </div>

                                                        <div className="pt-4">
                                                            <Button onClick={handleSyncNow} className="bg-blue-600 text-white hover:bg-blue-700">
                                                                <RefreshCw className="mr-2 h-4 w-4" />
                                                                Sync Now
                                                            </Button>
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
                                <CardTitle>Calendar Features</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3">
                                        <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                                        <div>
                                            <h3 className="text-sm font-medium text-foreground">Task Deadlines</h3>
                                            <p className="text-sm text-muted-foreground">Automatically sync task due dates to your calendar</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                                        <div>
                                            <h3 className="text-sm font-medium text-foreground">Project Milestones</h3>
                                            <p className="text-sm text-muted-foreground">Keep track of key project milestones</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                                        <div>
                                            <h3 className="text-sm font-medium text-foreground">Smart Reminders</h3>
                                            <p className="text-sm text-muted-foreground">Get notifications before deadlines</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                                        <div>
                                            <h3 className="text-sm font-medium text-foreground">Bidirectional Sync</h3>
                                            <p className="text-sm text-muted-foreground">Changes made in either system are reflected in both</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="border-border bg-card shadow-sm">
                            <CardHeader>
                                <CardTitle>Recent Syncs</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3">
                                        <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                        <div className="text-sm">
                                            <p className="font-medium text-foreground">Last sync: 10 minutes ago</p>
                                            <p className="text-muted-foreground">15 tasks synchronized</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                        <div className="text-sm">
                                            <p className="font-medium text-foreground">Next scheduled sync: 5 minutes</p>
                                            <p className="text-muted-foreground">Automatic sync every 15 minutes</p>
                                        </div>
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

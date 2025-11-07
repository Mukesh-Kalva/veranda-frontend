import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, Database, Palette, Shield } from 'lucide-react';
import React, { useState } from 'react';
import { Settings } from '../types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
    const [settings, setSettings] = useState<Settings>({
        notifications: {
            email: true,
            push: false,
            sms: true,
        },
        privacy: {
            publicProfile: false,
            dataSharing: true,
            analytics: true,
        },
        appearance: {
            theme: 'light',
            language: 'en',
            dateFormat: 'MM/DD/YYYY',
        },
        integrations: {
            googleCalendar: true,
            slack: false,
            zapier: false,
        },
    });

    const handleSave = () => {
        // In a real app, this would save to backend
        console.log('Settings saved:', settings);
        onClose();
    };

    const updateSetting = (category: keyof Settings, key: string, value: any) => {
        setSettings((prev) => ({
            ...prev,
            [category]: {
                ...prev[category],
                [key]: value,
            },
        }));
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-h-[80vh] max-w-4xl overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        CRM Settings
                    </DialogTitle>
                    <DialogDescription>Configure your CRM dashboard preferences and integrations</DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="notifications" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="notifications" className="flex items-center gap-2">
                            <Bell className="h-4 w-4" />
                            Notifications
                        </TabsTrigger>
                        <TabsTrigger value="privacy" className="flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            Privacy
                        </TabsTrigger>
                        <TabsTrigger value="appearance" className="flex items-center gap-2">
                            <Palette className="h-4 w-4" />
                            Appearance
                        </TabsTrigger>
                        <TabsTrigger value="integrations" className="flex items-center gap-2">
                            <Database className="h-4 w-4" />
                            Integrations
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="notifications" className="space-y-4">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Notification Preferences</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Email Notifications</Label>
                                        <p className="text-muted-foreground text-sm">Receive notifications via email</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.email}
                                        onCheckedChange={(checked) => updateSetting('notifications', 'email', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Push Notifications</Label>
                                        <p className="text-muted-foreground text-sm">Receive push notifications in browser</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.push}
                                        onCheckedChange={(checked) => updateSetting('notifications', 'push', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>SMS Notifications</Label>
                                        <p className="text-muted-foreground text-sm">Receive notifications via SMS</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.sms}
                                        onCheckedChange={(checked) => updateSetting('notifications', 'sms', checked)}
                                    />
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="privacy" className="space-y-4">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Privacy Settings</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Public Profile</Label>
                                        <p className="text-muted-foreground text-sm">Make your profile visible to others</p>
                                    </div>
                                    <Switch
                                        checked={settings.privacy.publicProfile}
                                        onCheckedChange={(checked) => updateSetting('privacy', 'publicProfile', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Data Sharing</Label>
                                        <p className="text-muted-foreground text-sm">Allow sharing data for improvements</p>
                                    </div>
                                    <Switch
                                        checked={settings.privacy.dataSharing}
                                        onCheckedChange={(checked) => updateSetting('privacy', 'dataSharing', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Analytics</Label>
                                        <p className="text-muted-foreground text-sm">Enable usage analytics</p>
                                    </div>
                                    <Switch
                                        checked={settings.privacy.analytics}
                                        onCheckedChange={(checked) => updateSetting('privacy', 'analytics', checked)}
                                    />
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="appearance" className="space-y-4">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Appearance Settings</h3>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Theme</Label>
                                    <Select value={settings.appearance.theme} onValueChange={(value) => updateSetting('appearance', 'theme', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="light">Light</SelectItem>
                                            <SelectItem value="dark">Dark</SelectItem>
                                            <SelectItem value="system">System</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Language</Label>
                                    <Select
                                        value={settings.appearance.language}
                                        onValueChange={(value) => updateSetting('appearance', 'language', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="en">English</SelectItem>
                                            <SelectItem value="es">Spanish</SelectItem>
                                            <SelectItem value="fr">French</SelectItem>
                                            <SelectItem value="de">German</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Date Format</Label>
                                    <Select
                                        value={settings.appearance.dateFormat}
                                        onValueChange={(value) => updateSetting('appearance', 'dateFormat', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                                            <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                                            <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="integrations" className="space-y-4">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Integrations</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Google Calendar</Label>
                                        <p className="text-muted-foreground text-sm">Sync appointments and meetings</p>
                                    </div>
                                    <Switch
                                        checked={settings.integrations.googleCalendar}
                                        onCheckedChange={(checked) => updateSetting('integrations', 'googleCalendar', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Slack</Label>
                                        <p className="text-muted-foreground text-sm">Send notifications to Slack channels</p>
                                    </div>
                                    <Switch
                                        checked={settings.integrations.slack}
                                        onCheckedChange={(checked) => updateSetting('integrations', 'slack', checked)}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Zapier</Label>
                                        <p className="text-muted-foreground text-sm">Connect with other apps via Zapier</p>
                                    </div>
                                    <Switch
                                        checked={settings.integrations.zapier}
                                        onCheckedChange={(checked) => updateSetting('integrations', 'zapier', checked)}
                                    />
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default SettingsModal; 
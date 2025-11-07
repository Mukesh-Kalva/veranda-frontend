import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlarmClock, Bell, Check, ChevronRight, Clock, MessageSquare, User, X } from 'lucide-react';
import { useState } from 'react';

export interface Notification {
    id: string;
    type: 'mention' | 'comment' | 'status' | 'due' | 'assignment';
    title: string;
    description: string;
    taskId: number;
    taskTitle: string;
    timestamp: string;
    read: boolean;
    user?: {
        name: string;
        avatar?: string;
    };
}

interface TaskNotificationsProps {
    notifications: Notification[];
    onMarkAsRead: (id: string) => void;
    onMarkAllAsRead: () => void;
    onNotificationClick: (notification: Notification) => void;
    onDeleteNotification?: (id: string) => void;
}

export function TaskNotifications({ notifications, onMarkAsRead, onMarkAllAsRead, onNotificationClick, onDeleteNotification }: TaskNotificationsProps) {
    const [isOpen, setIsOpen] = useState(false);

    const unreadCount = notifications.filter((n) => !n.read).length;

    // Group notifications by date (today, yesterday, earlier this week, earlier)
    const groupedNotifications = notifications.reduce(
        (groups, notification) => {
            const date = new Date(notification.timestamp);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            const isToday = date.toDateString() === today.toDateString();
            const isYesterday = date.toDateString() === yesterday.toDateString();
            const isThisWeek = date > new Date(today.setDate(today.getDate() - 7));

            let group = 'Earlier';
            if (isToday) group = 'Today';
            else if (isYesterday) group = 'Yesterday';
            else if (isThisWeek) group = 'This Week';

            if (!groups[group]) {
                groups[group] = [];
            }

            groups[group].push(notification);
            return groups;
        },
        {} as Record<string, Notification[]>,
    );

    // Get notification icon based on type
    const getNotificationIcon = (type: Notification['type']) => {
        switch (type) {
            case 'mention':
                return <User className="h-4 w-4 text-blue-500" />;
            case 'comment':
                return <MessageSquare className="h-4 w-4 text-green-500" />;
            case 'status':
                return <Check className="h-4 w-4 text-purple-500" />;
            case 'due':
                return <AlarmClock className="h-4 w-4 text-amber-500" />;
            case 'assignment':
                return <Clock className="h-4 w-4 text-cyan-500" />;
            default:
                return <Bell className="h-4 w-4 text-gray-500" />;
        }
    };

    // Format time (e.g., "2 hours ago", "just now", etc.)
    const formatTimeAgo = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSecs < 60) return 'just now';
        if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;

        return date.toLocaleDateString();
    };

    const handleNotificationClick = (notification: Notification) => {
        // Mark as read if it's unread
        if (!notification.read) {
            onMarkAsRead(notification.id);
        }

        // Navigate to the task
        onNotificationClick(notification);

        // Close the dropdown
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <Button variant="ghost" size="icon" className="relative" onClick={() => setIsOpen(!isOpen)} aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center p-0 text-xs">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                )}
            </Button>

            {isOpen && (
                <Card className="absolute top-12 right-0 z-50 w-80 shadow-lg md:w-96">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg font-medium">Notifications</CardTitle>
                        {unreadCount > 0 && (
                            <Button variant="ghost" size="sm" className="text-xs" onClick={onMarkAllAsRead}>
                                Mark all as read
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="p-0">
                        {notifications.length > 0 ? (
                            <ScrollArea className="h-[400px] p-0">
                                {Object.entries(groupedNotifications).map(([group, groupNotifications]) => (
                                    <div key={group} className="border-b border-gray-100 last:border-0">
                                        <h3 className="px-4 pt-2 text-xs font-medium text-gray-500">{group}</h3>
                                        <div>
                                            {groupNotifications.map((notification) => (
                                                <div
                                                    key={notification.id}
                                                    className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-gray-50 ${
                                                        !notification.read ? 'bg-blue-50/50' : ''
                                                    }`}
                                                >
                                                    <div 
                                                        className="flex-1 flex cursor-pointer items-start gap-3"
                                                        onClick={() => handleNotificationClick(notification)}
                                                    >
                                                        <div className="mt-0.5 flex-shrink-0">
                                                            {notification.user ? (
                                                                <Avatar className="h-8 w-8">
                                                                    {notification.user.avatar && notification.user.avatar.trim() !== '' ? (
                                                                        <AvatarImage 
                                                                            src={notification.user.avatar} 
                                                                            alt={notification.user.name}
                                                                            onError={(e) => {
                                                                                // Hide the image on error to show fallback
                                                                                const target = e.target as HTMLImageElement;
                                                                                target.style.display = 'none';
                                                                            }}
                                                                        />
                                                                    ) : null}
                                                                    <AvatarFallback>{notification.user.name?.charAt(0) || '?'}</AvatarFallback>
                                                                </Avatar>
                                                            ) : (
                                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                                                                    {getNotificationIcon(notification.type)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 space-y-1">
                                                            <p className="text-sm font-medium">{notification.title}</p>
                                                            <p className="text-xs text-gray-600">{notification.description}</p>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                                <span>{formatTimeAgo(notification.timestamp)}</span>
                                                                <span>•</span>
                                                                <span>Task: {notification.taskTitle}</span>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="h-4 w-4 flex-shrink-0 text-gray-400" />
                                                    </div>
                                                    {onDeleteNotification && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                onDeleteNotification(notification.id);
                                                            }}
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </ScrollArea>
                        ) : (
                            <div className="py-8 text-center">
                                <Bell className="mx-auto h-10 w-10 text-gray-300" />
                                <p className="mt-2 text-sm text-gray-500">No notifications yet</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

import { Button } from '@/components/ui/button';
import { Archive, Clock, Star, Trash2, CheckCircle2, MoreHorizontal, AlertCircle, RefreshCw, Link2, Mail } from 'lucide-react';
import { type Email, type Task } from '../dashboard';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { format } from 'date-fns';

interface EmailListProps {
    emails: Email[];
    labelColors: Record<string, string>;
    selectedEmailId: number | null;
    onEmailSelect: (id: number) => void;
    onStarToggle: (id: number) => void;
    onArchive: (id: number) => void;
    onDelete: (id: number) => void;
    onPermanentDelete?: (id: number) => void;
    onMarkAsRead: (id: number) => void;
    onSnooze: (id: number, date: Date) => void;
    onRetrySend: (id: number) => void;
    // Task-related props
    tasks: Task[];
    isLoadingTasks: boolean;
    onLinkTask: (emailId: number, taskId: number) => void;
    onUnlinkTask: (emailId: number) => void;
}

export function EmailList({ 
    emails, 
    labelColors, 
    selectedEmailId, 
    onEmailSelect, 
    onStarToggle,
    onArchive,
    onDelete,
    onPermanentDelete,
    onMarkAsRead,
    onSnooze,
    onRetrySend,
    // Task-related props
    tasks,
    isLoadingTasks,
    onLinkTask,
    onUnlinkTask
}: EmailListProps) {
    const [hoveredEmailId, setHoveredEmailId] = useState<number | null>(null);

    const formatDate = (dateStr: string) => {
        // If it's already in "d M" format, return as is
        if (/^\d{1,2} [A-Za-z]{3}$/.test(dateStr)) {
            return dateStr;
        }

        // Otherwise, format the date
        const date = new Date(dateStr);
        return format(date, 'd MMM');
    };

    const handleSnooze = (emailId: number, hours: number) => {
        const snoozeDate = new Date();
        snoozeDate.setHours(snoozeDate.getHours() + hours);
        onSnooze(emailId, snoozeDate);
    };

    return (
        <div className="divide-y">
            {emails.map((email) => (
                <div
                    key={email.id}
                    className={`cursor-pointer p-4 transition-colors hover:bg-muted/50 relative ${
                        selectedEmailId === email.id ? 'bg-muted/50' : ''
                    } ${email.deleted ? 'email-trash-item' : ''}`}
                    onClick={() => onEmailSelect(email.id)}
                    onMouseEnter={() => setHoveredEmailId(email.id)}
                    onMouseLeave={() => setHoveredEmailId(null)}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStarToggle(email.id);
                                }}
                            >
                                <Star
                                    className={`h-4 w-4 ${
                                        email.starred ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
                                    }`}
                                />
                            </Button>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <p className={`truncate font-medium email-sender ${email.deleted ? 'text-foreground' : ''}`}>{email.sender}</p>
                                    <span className={`text-sm email-date ${email.deleted ? 'text-foreground/80' : 'text-muted-foreground'}`}>{formatDate(email.date)}</span>
                                    {email.deleted && (
                                        <span className="text-xs trash-badge px-2 py-0.5 rounded">
                                            Trash
                                        </span>
                                    )}
                                </div>
                                <p className={`truncate text-sm email-email ${email.deleted ? 'text-foreground/70' : 'text-muted-foreground'}`}>{email.email}</p>
                            </div>
                        </div>

                        {hoveredEmailId === email.id && (
                            <div className="flex items-center gap-1">
                                {email.is_sent === false && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRetrySend(email.id);
                                        }}
                                        title="Retry Send"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onArchive(email.id);
                                    }}
                                    title={email.archived ? "Unarchive" : "Archive"}
                                >
                                    <Archive className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(email.id);
                                    }}
                                    title={email.deleted ? "Restore from Trash" : "Move to Trash"}
                                >
                                    {email.deleted ? (
                                        <Mail className="h-4 w-4" />
                                    ) : (
                                        <Trash2 className="h-4 w-4" />
                                    )}
                                </Button>
                                {email.deleted && onPermanentDelete && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-600 hover:text-red-700"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onPermanentDelete(email.id);
                                        }}
                                        title="Permanently Delete"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onMarkAsRead(email.id);
                                    }}
                                    title="Mark as Read"
                                >
                                    <CheckCircle2 className="h-4 w-4" />
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <Clock className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSnooze(email.id, 1);
                                            }}
                                        >
                                            Snooze for 1 hour
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSnooze(email.id, 3);
                                            }}
                                        >
                                            Snooze for 3 hours
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSnooze(email.id, 24);
                                            }}
                                        >
                                            Snooze for 24 hours
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        )}
                    </div>

                    <div className="ml-12">
                        <div className="flex items-center gap-2">
                            <h4 className={`line-clamp-1 font-medium email-subject ${email.deleted ? 'text-foreground' : ''}`}>{email.subject}</h4>
                            {email.is_sent === false && (
                                <AlertCircle className="h-4 w-4 text-amber-500" title="Email saved but not sent" />
                            )}
                            {email.links && email.links.length > 0 && (
                                <Link2 className="h-4 w-4 text-blue-500" title={`${email.links.length} link${email.links.length !== 1 ? 's' : ''}`} />
                            )}
                        </div>
                        <p className={`line-clamp-1 text-sm email-preview ${email.deleted ? 'text-foreground/80' : 'text-muted-foreground'}`}>{email.preview}</p>

                        {email.labels && email.labels.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {email.labels.map((label) => (
                                    <span
                                        key={label}
                                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium email-labels ${
                                            email.deleted 
                                                ? (labelColors[label] || 'bg-muted text-foreground border border-border')
                                                : (labelColors[label] || 'bg-gray-100 text-gray-800')
                                        }`}
                                    >
                                        {label}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Task Link Section */}
                        <div className="mt-3 flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Task:</span>
                            {email.task_id ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                        {tasks.find(t => t.id === email.task_id)?.title || 'Unknown Task'}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 px-2 text-xs text-red-600 hover:text-red-700"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onUnlinkTask(email.id);
                                        }}
                                        title="Unlink Task"
                                    >
                                        <Link2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Select
                                        value=""
                                        onValueChange={(value) => {
                                            if (value) {
                                                onLinkTask(email.id, parseInt(value));
                                            }
                                        }}
                                    >
                                        <SelectTrigger className="h-7 w-48 text-xs">
                                            <SelectValue placeholder="Link to task..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {isLoadingTasks ? (
                                                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                                    Loading tasks...
                                                </div>
                                            ) : tasks.length === 0 ? (
                                                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                                    No tasks available
                                                </div>
                                            ) : (
                                                tasks.map((task) => (
                                                    <SelectItem key={task.id} value={task.id.toString()}>
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">{task.title}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {task.project} • {task.status}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

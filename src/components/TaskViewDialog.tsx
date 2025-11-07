import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    FileText,
    Clock,
    CheckCircle,
    Archive,
    Eye,
    Edit3,
    Trash2,
    Link,
    Paperclip,
    Mail,
    Plus,
    Search,
    Star,
    Archive as ArchiveIcon,
    Trash2 as TrashIcon,
    Unlink,
} from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Completed Tasks' | 'Archive Tasks';
    project: string;
    member?: string | { id: number; name: string; email?: string; };
    member_id?: number;
    assignees: Array<string | { id: number; name: string; email?: string; }>;
    assignee_ids?: number[];
    dependencies: Array<{ id: number; type: string; title: string; fromTaskId?: number; toTaskId?: number; critical?: boolean }>;
    subtasks: Array<{
        id: number;
        title: string;
        completed: boolean;
        signedOff?: boolean;
        signedOffBy?: string;
        signedOffDate?: string;
        category?: string;
    }>;
    customFields: Record<string, string>;
    tags: string[];
    comments: Array<{
        id: number;
        user: string;
        text: string;
        timestamp: string;
        mentions?: string[];
        attachments: string[];
    }>;
    progress?: number;
}

interface TaskViewDialogProps {
    task: Task;
    onClose: () => void;
    onEdit?: (task: Task) => void;
    onDelete?: (taskId: number) => void;
}

const getBadgeVariant = (priority: Task['priority']) => {
    switch (priority) {
        case 'Urgent':
        case 'High':
            return 'destructive';
        case 'Medium':
            return 'secondary';
        case 'Low':
            return 'outline';
        default:
            return 'secondary';
    }
};

const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
        case 'Completed Tasks':
            return 'outline';
        case 'Archive Tasks':
            return 'destructive';
        case 'Active Tasks':
            return 'secondary';
        case 'Open Tasks':
            return 'secondary';
        default:
            return 'secondary';
    }
};

export function TaskViewDialog({ task, onClose, onEdit, onDelete }: TaskViewDialogProps) {
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[800px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        {task.title}
                    </DialogTitle>
                </DialogHeader>

                <div className="mt-2">
                    <Tabs defaultValue="details" className="w-full">
                        <TabsList className="grid w-full grid-cols-6">
                            <TabsTrigger value="details">Details</TabsTrigger>
                            <TabsTrigger value="subtasks">Subtasks</TabsTrigger>
                            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
                            <TabsTrigger value="comments">Comments</TabsTrigger>
                            <TabsTrigger value="files">Files</TabsTrigger>
                            <TabsTrigger value="email">Email</TabsTrigger>
                        </TabsList>

                        <TabsContent value="details" className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Status</h4>
                                    <Badge variant={getStatusBadgeVariant(task.status)}>{task.status}</Badge>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Priority</h4>
                                    <Badge variant={getBadgeVariant(task.priority)}>{task.priority}</Badge>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Start Date</h4>
                                    <p className="text-sm">{format(new Date(task.startDate), 'MMM dd, yyyy')}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Due Date</h4>
                                    <p className="text-sm">{format(new Date(task.dueDate), 'MMM dd, yyyy')}</p>
                                </div>
                                <div className="col-span-2">
                                    <h4 className="text-sm font-medium text-gray-500">Description</h4>
                                    <p className="text-sm">{task.description}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Project</h4>
                                    <p className="text-sm">{task.project}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500">Primary Team Member</h4>
                                    <div className="flex items-center gap-2 mb-2">
                                        {task.team_member && task.team_member !== 'Unassigned' ? (
                                            <div className="flex items-center gap-3 p-2 rounded-md bg-blue-50">
                                                <div className="relative h-8 w-8 rounded-full bg-blue-100 ring-2 ring-blue-500" 
                                                    title={typeof task.team_member === 'string' ? task.team_member : task.team_member.name}>
                                                    <span className="absolute inset-0 flex items-center justify-center font-medium text-blue-700">
                                                        {typeof task.team_member === 'string' 
                                                            ? (task.team_member.charAt(0) || '?')
                                                            : (task.team_member?.name?.charAt(0) || '?')}
                                                    </span>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {typeof task.team_member === 'string' ? task.team_member : task.team_member.name}
                                                    </div>
                                                    {typeof task.team_member === 'object' && task.team_member?.email && (
                                                        <div className="text-xs text-gray-500">{task.team_member.email}</div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-sm text-muted-foreground">Unassigned</span>
                                        )}
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <h4 className="text-sm font-medium text-gray-500">Additional Assignees</h4>
                                    <div className="space-y-2">
                                        {task.assignees?.map((assignee, i) => {
                                            const assigneeName = typeof assignee === 'string' 
                                                ? assignee 
                                                : (assignee?.name || 'Unknown');
                                            const assigneeEmail = typeof assignee === 'object' 
                                                ? assignee?.email 
                                                : null;
                                            const assigneeInitial = typeof assignee === 'string'
                                                ? (assignee.charAt(0) || '?')
                                                : (assignee?.name?.charAt(0) || '?');
                                            
                                            // Skip if assignee is the same as primary team member
                                            if (assigneeName === (typeof task.team_member === 'string' ? task.team_member : task.team_member?.name)) {
                                                return null;
                                            }
                                            
                                            return (
                                                <div key={i} className="flex items-center gap-3 p-2 rounded-md bg-gray-50">
                                                    <div className="relative h-8 w-8 rounded-full bg-blue-100 ring-2 ring-blue-200" 
                                                        title={assigneeName}>
                                                        <span className="absolute inset-0 flex items-center justify-center font-medium text-blue-700">
                                                            {assigneeInitial}
                                                        </span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="text-sm font-medium text-gray-900">{assigneeName}</div>
                                                        {assigneeEmail && (
                                                            <div className="text-xs text-gray-500">{assigneeEmail}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {(!task.assignees || task.assignees.length === 0) && (
                                            <div className="text-sm text-gray-500 italic">No additional assignees</div>
                                        )}
                                    </div>
                                </div>
                                {task.dependencies.length > 0 && (
                                    <div className="col-span-2">
                                        <h4 className="text-sm font-medium text-gray-500">Dependencies</h4>
                                        <div className="mt-1 flex flex-wrap gap-2">
                                            {task.dependencies.map((dep) => (
                                                <Badge key={`${dep.id}-${dep.type}`} variant="secondary" className="px-2 py-1">
                                                    <span className="mr-1 text-xs text-gray-500">{dep.type}:</span>
                                                    {dep.title}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {task.tags.length > 0 && (
                                    <div className="col-span-2">
                                        <h4 className="text-sm font-medium text-gray-500">Tags</h4>
                                        <div className="mt-1 flex flex-wrap gap-2">
                                            {task.tags.map((tag) => {
                                                const [name, color = 'blue'] = tag.split(':');
                                                return (
                                                    <Badge
                                                        key={tag}
                                                        variant="outline"
                                                        className="px-2 py-1"
                                                    >
                                                        {name}
                                                    </Badge>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                {Object.keys(task.customFields).length > 0 && (
                                    <div className="col-span-2">
                                        <h4 className="text-sm font-medium text-gray-500">Custom Fields</h4>
                                        <div className="mt-2 space-y-2">
                                            {Object.entries(task.customFields).map(([key, value]) => (
                                                <div key={key} className="flex items-center">
                                                    <span className="w-1/3 text-sm font-medium">{key}:</span>
                                                    <span className="text-sm">{value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                {onEdit && (
                                    <Button variant="outline" onClick={() => onEdit(task)}>
                                        <Edit3 className="mr-2 h-4 w-4" />
                                        Edit
                                    </Button>
                                )}
                                {onDelete && (
                                    <Button variant="destructive" onClick={() => onDelete(task.id)}>
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete
                                    </Button>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="subtasks" className="space-y-4 py-4">
                            <div className="space-y-2">
                                {task.subtasks.length > 0 ? (
                                    task.subtasks.map((subtask) => (
                                        <div key={subtask.id} className="flex items-center gap-2 rounded-md border p-2">
                                            <input
                                                type="checkbox"
                                                checked={subtask.completed}
                                                readOnly
                                                className="h-4 w-4 rounded border-gray-300 text-blue-600"
                                            />
                                            <span className={subtask.completed ? 'text-gray-500 line-through' : ''}>
                                                {subtask.title}
                                            </span>
                                            {subtask.signedOff && (
                                                <Badge variant="outline" className="ml-auto">
                                                    Signed off by {subtask.signedOffBy}
                                                </Badge>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-sm text-gray-500">No subtasks</p>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="dependencies" className="space-y-4 py-4">
                            <div className="space-y-2">
                                {task.dependencies.length > 0 ? (
                                    task.dependencies.map((dep) => (
                                        <div key={dep.id} className="rounded-md border p-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="font-medium">{dep.title}</h4>
                                                    <p className="text-sm text-gray-500">{dep.type}</p>
                                                </div>
                                                {dep.critical && (
                                                    <Badge variant="destructive">Critical</Badge>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-sm text-gray-500">No dependencies</p>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="comments" className="space-y-4 py-4">
                            <div className="space-y-4">
                                {task.comments.length > 0 ? (
                                    task.comments.map((comment) => (
                                        <div key={comment.id} className="rounded-lg border p-3 text-sm">
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">{comment.user}</span>
                                                <span className="text-gray-500">
                                                    {format(new Date(comment.timestamp), 'MMM dd, yyyy')}
                                                </span>
                                            </div>
                                            <p className="mt-2">{comment.text}</p>
                                            {comment.attachments.length > 0 && (
                                                <div className="mt-2 flex gap-2">
                                                    {comment.attachments.map((attachment) => (
                                                        <Button key={attachment} variant="outline" size="sm">
                                                            <Paperclip className="mr-2 h-4 w-4" />
                                                            {attachment}
                                                        </Button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-sm text-gray-500">No comments yet</p>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="files" className="py-4">
                            <p className="text-center text-sm text-gray-500">No files attached</p>
                        </TabsContent>

                        <TabsContent value="email" className="py-4">
                            <LinkedEmailsTab taskId={task.id} />
                        </TabsContent>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// Linked Emails Tab Component
interface LinkedEmail {
    id: number;
    sender: string;
    recipient_email: string;
    subject: string;
    preview: string;
    date: string;
    labels: string[];
    starred: boolean;
    archived: boolean;
    deleted: boolean;
    is_sent: boolean;
    read: boolean;
}

interface LinkedEmailsTabProps {
    taskId: number;
}

function LinkedEmailsTab({ taskId }: LinkedEmailsTabProps) {
    const [emails, setEmails] = useState<LinkedEmail[]>([]);
    const [emailHistory, setEmailHistory] = useState<LinkedEmail[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showLinkEmailForm, setShowLinkEmailForm] = useState(false);
    const [availableEmails, setAvailableEmails] = useState<LinkedEmail[]>([]);
    const [isLoadingAvailable, setIsLoadingAvailable] = useState(false);
    const [activeTab, setActiveTab] = useState<'linked' | 'history'>('linked');

    // Fetch linked emails for this task
    useEffect(() => {
        fetchLinkedEmails();
        fetchEmailHistory();
    }, [taskId]);

    const fetchLinkedEmails = async () => {
        try {
            setIsLoading(true);
            const response = await axios.get(`/api/emails/task?task_id=${taskId}`);
            if (response.data.success) {
                setEmails(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch linked emails:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchEmailHistory = async () => {
        try {
            setIsLoadingHistory(true);
            // Fetch all emails that might be related to this task
            // This includes emails with similar subjects, senders, or content related to the task
            const response = await axios.get(`/api/emails/history?task_id=${taskId}`);
            if (response.data.success) {
                setEmailHistory(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch email history:', error);
        } finally {
            setIsLoadingHistory(false);
        }
    };

    const fetchAvailableEmails = async (search?: string) => {
        try {
            setIsLoadingAvailable(true);
            let url = '/api/emails?filter=inbox';
            if (search) {
                url += `&search=${encodeURIComponent(search)}`;
            }
            const response = await axios.get(url);
            // Filter out emails that are already linked to this task
            const unlinkedEmails = response.data.filter((email: LinkedEmail) => 
                !emails.some(linkedEmail => linkedEmail.id === email.id)
            );
            setAvailableEmails(unlinkedEmails);
        } catch (error) {
            console.error('Failed to fetch available emails:', error);
        } finally {
            setIsLoadingAvailable(false);
        }
    };

    const linkEmailToTask = async (emailId: number) => {
        try {
            await axios.post(`/api/emails/${emailId}/link-task`, { task_id: taskId });
            // Refresh the linked emails list
            fetchLinkedEmails();
            // Remove from available emails
            setAvailableEmails(prev => prev.filter(email => email.id !== emailId));
        } catch (error) {
            console.error('Failed to link email to task:', error);
        }
    };

    const unlinkEmailFromTask = async (emailId: number) => {
        try {
            await axios.post(`/api/emails/${emailId}/unlink-task`);
            // Refresh the linked emails list
            fetchLinkedEmails();
        } catch (error) {
            console.error('Failed to unlink email from task:', error);
        }
    };

    const filteredEmails = emails.filter(email => 
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.recipient_email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-4">
            {/* Header with actions */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Email Management</h3>
                    <p className="text-sm text-gray-500">
                        Manage emails related to this task
                    </p>
                </div>
                <Button 
                    onClick={() => setShowLinkEmailForm(!showLinkEmailForm)}
                    className="flex items-center gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Link Email
                </Button>
            </div>

            {/* Email Management Tabs */}
            <div className="flex border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('linked')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'linked'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Linked Emails ({emails.length})
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                        activeTab === 'history'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Email History ({emailHistory.length})
                </button>
            </div>

            {/* Link Email Form */}
            {showLinkEmailForm && (
                <div className="rounded-lg border p-4 bg-gray-50">
                    <h4 className="font-medium mb-3">Link Existing Email</h4>
                    <div className="space-y-3">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Search emails..."
                                className="flex-1 px-3 py-2 border rounded-md"
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    if (e.target.value.length >= 2) {
                                        fetchAvailableEmails(e.target.value);
                                    }
                                }}
                            />
                        </div>
                        
                        {availableEmails.length > 0 && (
                            <div className="max-h-60 overflow-y-auto space-y-2">
                                {availableEmails.map((email) => (
                                    <div key={email.id} className="flex items-center justify-between p-3 bg-white rounded border">
                                        <div className="flex-1">
                                            <div className="font-medium text-sm">{email.subject}</div>
                                            <div className="text-xs text-gray-500">
                                                From: {email.sender} | To: {email.recipient_email}
                                            </div>
                                            <div className="text-xs text-gray-500">{email.date}</div>
                                        </div>
                                        <Button
                                            size="sm"
                                            onClick={() => linkEmailToTask(email.id)}
                                            className="flex items-center gap-1"
                                        >
                                            <Link className="h-3 w-3" />
                                            Link
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {isLoadingAvailable && (
                            <div className="text-center text-sm text-gray-500">Loading available emails...</div>
                        )}
                        
                        {!isLoadingAvailable && availableEmails.length === 0 && searchQuery && (
                            <div className="text-center text-sm text-gray-500">No emails found</div>
                        )}
                    </div>
                </div>
            )}

            {/* Conditional Content Based on Active Tab */}
            {activeTab === 'linked' ? (
                <>
                    {/* Search for linked emails */}
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search linked emails..."
                                className="w-full pl-10 pr-4 py-2 border rounded-md"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Linked Emails List */}
                    {isLoading ? (
                        <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-sm text-gray-500">Loading linked emails...</p>
                        </div>
                    ) : filteredEmails.length === 0 ? (
                        <div className="text-center py-8">
                            <Mail className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No linked emails</h3>
                            <p className="text-sm text-gray-500">
                                {searchQuery ? 'No emails match your search' : 'No emails have been linked to this task yet'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredEmails.map((email) => (
                                <div key={email.id} className="border rounded-lg p-4 hover:bg-gray-50">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h4 className="font-medium">{email.subject}</h4>
                                                {email.starred && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                                                {email.is_sent && (
                                                    <Badge variant="secondary" className="text-xs">Sent</Badge>
                                                )}
                                                {email.archived && (
                                                    <Badge variant="outline" className="text-xs">Archived</Badge>
                                                )}
                                            </div>
                                            <div className="text-sm text-gray-600 mb-1">
                                                <span className="font-medium">From:</span> {email.sender}
                                            </div>
                                            <div className="text-sm text-gray-600 mb-2">
                                                <span className="font-medium">To:</span> {email.recipient_email}
                                            </div>
                                            <div className="text-sm text-gray-500 mb-2">{email.preview}</div>
                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                <span>📅 {email.date}</span>
                                                {email.labels.length > 0 && (
                                                    <span>🏷️ Labels: {email.labels.join(', ')}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 ml-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => unlinkEmailFromTask(email.id)}
                                                className="text-red-600 hover:text-red-700"
                                                title="Unlink from task"
                                            >
                                                <Unlink className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                <>
                    {/* Email History Tab */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-md font-medium">Complete Email History</h4>
                                <p className="text-sm text-gray-500">
                                    All emails related to this task, including communication threads
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={fetchEmailHistory}
                                    className="flex items-center gap-1"
                                >
                                    🔄 Refresh
                                </Button>
                            </div>
                        </div>

                        {/* Email History List */}
                        {isLoadingHistory ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-sm text-gray-500">Loading email history...</p>
                            </div>
                        ) : emailHistory.length === 0 ? (
                            <div className="text-center py-8">
                                <Mail className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No email history found</h3>
                                <p className="text-sm text-gray-500">
                                    No emails related to this task were found in the system
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {emailHistory.map((email) => (
                                    <div key={email.id} className="border rounded-lg p-4 hover:bg-gray-50">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-medium">{email.subject}</h4>
                                                    {email.starred && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                                                    {email.is_sent && (
                                                        <Badge variant="secondary" className="text-xs">Sent</Badge>
                                                    )}
                                                    {email.archived && (
                                                        <Badge variant="outline" className="text-xs">Archived</Badge>
                                                    )}
                                                    {emails.some(e => e.id === email.id) && (
                                                        <Badge variant="default" className="text-xs bg-green-100 text-green-800">Linked</Badge>
                                                    )}
                                                </div>
                                                <div className="text-sm text-gray-600 mb-1">
                                                    <span className="font-medium">From:</span> {email.sender}
                                                </div>
                                                <div className="text-sm text-gray-600 mb-2">
                                                    <span className="font-medium">To:</span> {email.recipient_email}
                                                </div>
                                                <div className="text-sm text-gray-500 mb-2">{email.preview}</div>
                                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                                    <span>📅 {email.date}</span>
                                                    {email.labels.length > 0 && (
                                                        <span>🏷️ Labels: {email.labels.join(', ')}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 ml-4">
                                                {!emails.some(e => e.id === email.id) ? (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => linkEmailToTask(email.id)}
                                                        className="text-blue-600 hover:text-blue-700"
                                                        title="Link to task"
                                                    >
                                                        <Link className="h-4 w-4" />
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => unlinkEmailFromTask(email.id)}
                                                        className="text-red-600 hover:text-red-700"
                                                        title="Unlink from task"
                                                    >
                                                        <Unlink className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}


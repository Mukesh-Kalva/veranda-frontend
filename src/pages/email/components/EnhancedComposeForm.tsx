import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Paperclip, Send, Plus, Link2 } from 'lucide-react';
import { toast } from 'sonner';

interface EnhancedComposeFormProps {
    onSend: (emailData: any) => void;
    onCancel: () => void;
    initialData?: {
        recipient?: string;
        subject?: string;
        message?: string;
        emailType?: 'general' | 'project' | 'task';
    };
}

interface Attachment {
    file: File;
    id: string;
    name: string;
    size: number;
    type: string;
}

interface Link {
    id: string;
    text: string;
    url: string;
}

export function EnhancedComposeForm({ onSend, onCancel, initialData }: EnhancedComposeFormProps) {
    const [emailType, setEmailType] = useState<'general' | 'project' | 'task'>(initialData?.emailType || 'general');
    const [recipient, setRecipient] = useState(initialData?.recipient || '');
    const [subject, setSubject] = useState(initialData?.subject || '');
    const [message, setMessage] = useState(initialData?.message || '');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [links, setLinks] = useState<Link[]>([]);
    const [isSending, setIsSending] = useState(false);
    
    // Project-specific fields
    const [projectName, setProjectName] = useState('');
    const [projectStage, setProjectStage] = useState('');
    const [projectDetails, setProjectDetails] = useState({
        client: '',
        location: '',
        start_date: '',
        end_date: ''
    });
    const [projectId, setProjectId] = useState<number | null>(null);
    
    // Task-specific fields
    const [taskTitle, setTaskTitle] = useState('');
    const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [taskDetails, setTaskDetails] = useState({
        status: '',
        assignee: '',
        due_date: '',
        project: ''
    });
    const [taskId, setTaskId] = useState<number | null>(null);
    const [comments, setComments] = useState<Array<{user: string, timestamp: string, text: string}>>([]);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const linkInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const newAttachments: Attachment[] = Array.from(files).map(file => ({
                file,
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                type: file.type
            }));
            setAttachments(prev => [...prev, ...newAttachments]);
        }
    };

    const removeAttachment = (id: string) => {
        setAttachments(prev => prev.filter(att => att.id !== id));
    };

    const addLink = () => {
        if (linkInputRef.current && linkInputRef.current.value.trim()) {
            const url = linkInputRef.current.value.trim();
            const text = url.split('/').pop() || url;
            const newLink: Link = {
                id: Math.random().toString(36).substr(2, 9),
                text,
                url
            };
            setLinks(prev => [...prev, newLink]);
            linkInputRef.current.value = '';
        }
    };

    const removeLink = (id: string) => {
        setLinks(prev => prev.filter(link => link.id !== id));
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleSend = async () => {
        if (!recipient || !subject || !message) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSending(true);

        try {
            const formData = new FormData();
            formData.append('recipient', recipient);
            formData.append('subject', subject);
            formData.append('message', message);
            formData.append('email_type', emailType);
            
            if (links.length > 0) {
                formData.append('links', JSON.stringify(links));
            }

            // Add attachments
            attachments.forEach(attachment => {
                formData.append('attachments[]', attachment.file);
            });

            // Add type-specific data
            if (emailType === 'project') {
                formData.append('projectName', projectName);
                formData.append('projectStage', projectStage);
                formData.append('projectDetails', JSON.stringify(projectDetails));
                if (projectId) formData.append('projectId', projectId.toString());
            } else if (emailType === 'task') {
                formData.append('taskTitle', taskTitle);
                formData.append('taskPriority', taskPriority);
                formData.append('taskDetails', JSON.stringify(taskDetails));
                if (taskId) formData.append('taskId', taskId.toString());
                if (comments.length > 0) formData.append('comments', JSON.stringify(comments));
            }

            const endpoint = emailType === 'project' ? '/api/emails/send-project' : 
                           emailType === 'task' ? '/api/emails/send-task' : 
                           '/api/emails/send';

            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                }
            });

            const result = await response.json();

            if (response.ok) {
                toast.success(result.message);
                onSend(result);
            } else {
                toast.error(result.message || 'Failed to send email');
            }
        } catch (error) {
            console.error('Error sending email:', error);
            toast.error('Failed to send email');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Compose Email
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Email Type Selector */}
                <div className="space-y-2">
                    <Label>Email Type</Label>
                    <Select value={emailType} onValueChange={(value: 'general' | 'project' | 'task') => setEmailType(value)}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="general">General Email</SelectItem>
                            <SelectItem value="project">Project Email</SelectItem>
                            <SelectItem value="task">Task Email</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Recipient */}
                <div className="space-y-2">
                    <Label htmlFor="recipient">To *</Label>
                    <Input
                        id="recipient"
                        type="email"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        placeholder="recipient@example.com"
                    />
                </div>

                {/* Subject */}
                <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                        id="subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Enter subject..."
                    />
                </div>

                {/* Project-specific fields */}
                {emailType === 'project' && (
                    <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                        <h3 className="font-semibold text-blue-900">Project Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="projectName">Project Name *</Label>
                                <Input
                                    id="projectName"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    placeholder="Enter project name..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="projectStage">Project Stage</Label>
                                <Input
                                    id="projectStage"
                                    value={projectStage}
                                    onChange={(e) => setProjectStage(e.target.value)}
                                    placeholder="e.g., Planning, Construction, Complete"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="client">Client</Label>
                                <Input
                                    id="client"
                                    value={projectDetails.client}
                                    onChange={(e) => setProjectDetails(prev => ({ ...prev, client: e.target.value }))}
                                    placeholder="Client name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input
                                    id="location"
                                    value={projectDetails.location}
                                    onChange={(e) => setProjectDetails(prev => ({ ...prev, location: e.target.value }))}
                                    placeholder="Project location"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Task-specific fields */}
                {emailType === 'task' && (
                    <div className="space-y-4 p-4 border rounded-lg bg-orange-50">
                        <h3 className="font-semibold text-orange-900">Task Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="taskTitle">Task Title *</Label>
                                <Input
                                    id="taskTitle"
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    placeholder="Enter task title..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="taskPriority">Priority</Label>
                                <Select value={taskPriority} onValueChange={(value: 'low' | 'medium' | 'high') => setTaskPriority(value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="assignee">Assignee</Label>
                                <Input
                                    id="assignee"
                                    value={taskDetails.assignee}
                                    onChange={(e) => setTaskDetails(prev => ({ ...prev, assignee: e.target.value }))}
                                    placeholder="Assigned to..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dueDate">Due Date</Label>
                                <Input
                                    id="dueDate"
                                    type="date"
                                    value={taskDetails.due_date}
                                    onChange={(e) => setTaskDetails(prev => ({ ...prev, due_date: e.target.value }))}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Message */}
                <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        className="min-h-[200px]"
                    />
                </div>

                {/* Attachments */}
                <div className="space-y-2">
                    <Label>Attachments</Label>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Paperclip className="h-4 w-4 mr-2" />
                            Add Files
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                    </div>
                    {attachments.length > 0 && (
                        <div className="space-y-2">
                            {attachments.map(attachment => (
                                <div key={attachment.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div className="flex items-center gap-2">
                                        <Paperclip className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm">{attachment.name}</span>
                                        <Badge variant="secondary" className="text-xs">
                                            {formatFileSize(attachment.size)}
                                        </Badge>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeAttachment(attachment.id)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Links */}
                <div className="space-y-2">
                    <Label>Links</Label>
                    <div className="flex items-center gap-2">
                        <Input
                            ref={linkInputRef}
                            type="url"
                            placeholder="https://example.com"
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
                        />
                        <Button type="button" variant="outline" size="sm" onClick={addLink}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>
                    {links.length > 0 && (
                        <div className="space-y-2">
                            {links.map(link => (
                                <div key={link.id} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                                    <div className="flex items-center gap-2">
                                        <Link2 className="h-4 w-4 text-blue-500" />
                                        <span className="text-sm">{link.text}</span>
                                        <span className="text-xs text-gray-500">{link.url}</span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeLink(link.id)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={handleSend} disabled={isSending}>
                        {isSending ? 'Sending...' : 'Send Email'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
} 
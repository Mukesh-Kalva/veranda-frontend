import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ArrowDownFromLine, File, Mail, MessageSquare, Paperclip, Reply, ReplyAll, Send } from 'lucide-react';
import { useRef, useState } from 'react';

interface Comment {
    id: number;
    user: string;
    text: string;
    timestamp: string;
    mentions?: string[];
    attachments: string[];
}

interface EmailThread {
    id: string;
    subject: string;
    messages: Array<{
        id: string;
        sender: string;
        senderEmail: string;
        recipients: string[];
        cc?: string[];
        body: string;
        timestamp: string;
        attachments?: Array<{
            name: string;
            size: string;
            url: string;
        }>;
    }>;
}

interface EmailThreadProps {
    taskId: number;
    taskTitle: string;
    comments: Comment[];
    recipients: {
        id: string;
        name: string;
        email: string;
        type: 'client' | 'team' | 'subcontractor';
    }[];
    emailThreads?: EmailThread[];
    onSendEmail: (subject: string, body: string, to: string[], cc: string[], includeComments: boolean, attachments: File[]) => void;
    onDownloadAttachment?: (url: string, filename: string) => void;
}

export function EmailThreadIntegration({
    taskId,
    taskTitle,
    comments,
    recipients,
    emailThreads = [],
    onSendEmail,
    onDownloadAttachment,
}: EmailThreadProps) {
    const [subject, setSubject] = useState(`Update: ${taskTitle}`);
    const [emailBody, setEmailBody] = useState('');
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
    const [selectedCCRecipients, setSelectedCCRecipients] = useState<string[]>([]);
    const [includeComments, setIncludeComments] = useState(true);
    const [recipientType, setRecipientType] = useState<'all' | 'client' | 'team' | 'subcontractor'>('all');
    const [activeTab, setActiveTab] = useState<'compose' | 'threads'>('compose');
    const [attachments, setAttachments] = useState<File[]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Filter recipients based on selected type
    const filteredRecipients = recipientType === 'all' ? recipients : recipients.filter((r) => r.type === recipientType);

    // Format comments for email
    const getFormattedComments = () => {
        if (!includeComments || comments.length === 0) return '';

        return `\n\n--- Recent Comments ---\n\n` + comments.map((comment) => `${comment.user} (${comment.timestamp}):\n${comment.text}\n`).join('\n');
    };

    // Handle sending the email
    const handleSendEmail = () => {
        const emailRecipients = selectedRecipients
            .map((id) => {
                const recipient = recipients.find((r) => r.id === id);
                return recipient?.email || '';
            })
            .filter(Boolean);

        const ccRecipients = selectedCCRecipients
            .map((id) => {
                const recipient = recipients.find((r) => r.id === id);
                return recipient?.email || '';
            })
            .filter(Boolean);

        const fullBody = emailBody + (includeComments ? getFormattedComments() : '');

        onSendEmail(subject, fullBody, emailRecipients, ccRecipients, includeComments, attachments);

        // Reset form
        setEmailBody('');
        setSelectedRecipients([]);
        setSelectedCCRecipients([]);
        setAttachments([]);
    };

    // Toggle recipient selection
    const toggleRecipient = (recipientId: string) => {
        setSelectedRecipients((prev) => (prev.includes(recipientId) ? prev.filter((id) => id !== recipientId) : [...prev, recipientId]));
    };

    // Toggle CC recipient selection
    const toggleCCRecipient = (recipientId: string) => {
        setSelectedCCRecipients((prev) => (prev.includes(recipientId) ? prev.filter((id) => id !== recipientId) : [...prev, recipientId]));
    };

    // Select all visible recipients
    const selectAllVisible = () => {
        setSelectedRecipients(filteredRecipients.map((r) => r.id));
    };

    // Clear all selected recipients
    const clearSelection = () => {
        setSelectedRecipients([]);
        setSelectedCCRecipients([]);
    };

    // Handle file selection
    const handleFileSelect = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setAttachments((prev) => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    const handleReplyToThread = (thread: EmailThread) => {
        setSubject(`Re: ${thread.subject}`);
        setActiveTab('compose');

        // Auto-select the original sender
        const lastMessage = thread.messages[thread.messages.length - 1];
        const senderRecipient = recipients.find((r) => r.email === lastMessage.senderEmail);
        if (senderRecipient) {
            setSelectedRecipients([senderRecipient.id]);
        }
    };

    const formatFileSize = (size: string) => {
        return size;
    };

    const handleDownload = (url: string, filename: string) => {
        if (onDownloadAttachment) {
            onDownloadAttachment(url, filename);
        } else {
            // Fallback download logic
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    return (
        <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg font-medium">
                    <Mail className="h-5 w-5" />
                    Email Communication for Task #{taskId} - TEST CHANGE
                </CardTitle>
                <Tabs value={activeTab} onValueChange={(value: string) => setActiveTab(value as 'compose' | 'threads')} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="compose">Compose Email</TabsTrigger>
                        <TabsTrigger value="threads">Email Threads ({emailThreads.length})</TabsTrigger>
                    </TabsList>
                </Tabs>
            </CardHeader>
            <CardContent className="space-y-4">
                <TabsContent value="compose" className="mt-0 space-y-4">
                    {/* Email Subject */}
                    <div className="space-y-2">
                        <Label htmlFor="email-subject">Subject</Label>
                        <Input id="email-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full" />
                    </div>

                    {/* Email Body */}
                    <div className="space-y-2">
                        <Label htmlFor="email-body">Message</Label>
                        <Textarea
                            id="email-body"
                            value={emailBody}
                            onChange={(e) => setEmailBody(e.target.value)}
                            className="min-h-[150px]"
                            placeholder="Write your message here..."
                        />
                    </div>

                    {/* Attachments */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">Attachments</Label>
                            <Button variant="outline" size="sm" onClick={handleFileSelect} className="flex items-center gap-1">
                                <Paperclip className="h-4 w-4" />
                                <span>Attach Files</span>
                            </Button>
                            <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />
                        </div>

                        {attachments.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {attachments.map((file, index) => (
                                    <div key={index} className="flex items-center rounded-md border bg-gray-50 px-3 py-1.5 text-sm">
                                        <File className="mr-2 h-4 w-4 text-gray-500" />
                                        <span className="mr-2">{file.name}</span>
                                        <span className="mr-2 text-gray-500">({(file.size / 1024).toFixed(1)} KB)</span>
                                        <button onClick={() => removeAttachment(index)} className="text-gray-500 hover:text-red-500">
                                            &times;
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Include Comments Option */}
                    <div className="flex items-center space-x-2">
                        <Checkbox id="include-comments" checked={includeComments} onCheckedChange={(checked) => setIncludeComments(!!checked)} />
                        <Label htmlFor="include-comments" className="text-sm">
                            Include recent comments in email
                        </Label>
                    </div>

                    {/* Recipients Section */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="text-base font-medium">Recipients</Label>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={selectAllVisible}>
                                    Select All
                                </Button>
                                <Button variant="outline" size="sm" onClick={clearSelection}>
                                    Clear
                                </Button>
                            </div>
                        </div>

                        {/* Filter by recipient type */}
                        <Select value={recipientType} onValueChange={(value: 'all' | 'client' | 'team' | 'subcontractor') => setRecipientType(value)}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Recipients</SelectItem>
                                <SelectItem value="client">Clients</SelectItem>
                                <SelectItem value="team">Team Members</SelectItem>
                                <SelectItem value="subcontractor">Subcontractors</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* To: Recipients List */}
                        <div>
                            <Label className="mb-1 inline-block text-sm">To:</Label>
                            <div className="max-h-[150px] space-y-2 overflow-y-auto rounded-md border p-2">
                                {filteredRecipients.length > 0 ? (
                                    filteredRecipients.map((recipient) => (
                                        <div key={recipient.id} className="flex items-center justify-between rounded-md p-2 hover:bg-gray-50">
                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    checked={selectedRecipients.includes(recipient.id)}
                                                    onCheckedChange={() => toggleRecipient(recipient.id)}
                                                    id={`recipient-${recipient.id}`}
                                                />
                                                <Avatar className="h-8 w-8">
                                                    <AvatarFallback>{recipient.name?.charAt(0) || '?'}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-medium">{recipient.name}</p>
                                                    <p className="text-xs text-gray-500">{recipient.email}</p>
                                                </div>
                                            </div>
                                            <span
                                                className={`rounded-full px-2 py-1 text-xs ${
                                                    recipient.type === 'client'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : recipient.type === 'team'
                                                          ? 'bg-green-100 text-green-700'
                                                          : 'bg-purple-100 text-purple-700'
                                                }`}
                                            >
                                                {recipient.type}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="py-4 text-center text-sm text-gray-500">No recipients found</p>
                                )}
                            </div>
                        </div>

                        {/* CC: Recipients List */}
                        <div>
                            <Label className="mb-1 inline-block text-sm">CC:</Label>
                            <div className="max-h-[100px] space-y-2 overflow-y-auto rounded-md border p-2">
                                {filteredRecipients.length > 0 ? (
                                    filteredRecipients.map((recipient) => (
                                        <div key={`cc-${recipient.id}`} className="flex items-center justify-between rounded-md p-2 hover:bg-gray-50">
                                            <div className="flex items-center gap-2">
                                                <Checkbox
                                                    checked={selectedCCRecipients.includes(recipient.id)}
                                                    onCheckedChange={() => toggleCCRecipient(recipient.id)}
                                                    id={`cc-recipient-${recipient.id}`}
                                                />
                                                <Avatar className="h-8 w-8">
                                                    <AvatarFallback>{recipient.name?.charAt(0) || '?'}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-medium">{recipient.name}</p>
                                                    <p className="text-xs text-gray-500">{recipient.email}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="py-4 text-center text-sm text-gray-500">No recipients found</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Send Button */}
                    <div className="flex justify-end">
                        <Button onClick={handleSendEmail} disabled={selectedRecipients.length === 0 || !subject.trim()} className="gap-2">
                            <Send className="h-4 w-4" />
                            Send Email ({selectedRecipients.length} recipients)
                        </Button>
                    </div>

                    {/* Email Preview */}
                    {comments.length > 0 && includeComments && (
                        <div className="mt-4 border-t pt-4">
                            <h4 className="mb-2 text-sm font-medium">Comments to be included:</h4>
                            <div className="space-y-2 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                                {comments.slice(0, 3).map((comment, index) => (
                                    <div key={index} className="border-b border-gray-200 pb-2 last:border-0">
                                        <p className="font-medium">
                                            {comment.user} <span className="font-normal text-gray-500">({comment.timestamp})</span>
                                        </p>
                                        <p>{comment.text}</p>
                                    </div>
                                ))}
                                {comments.length > 3 && <p className="text-xs text-gray-500 italic">...and {comments.length - 3} more comments</p>}
                            </div>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="threads" className="mt-0">
                    {emailThreads.length > 0 ? (
                        <div className="space-y-4">
                            {emailThreads.map((thread) => (
                                <div key={thread.id} className="overflow-hidden rounded-md border border-gray-200">
                                    <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                                        <h3 className="font-medium">{thread.subject}</h3>
                                        <div className="mt-2 flex justify-between">
                                            <p className="text-sm text-gray-500">
                                                {thread.messages.length} message{thread.messages.length !== 1 ? 's' : ''}
                                            </p>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex items-center gap-1"
                                                    onClick={() => handleReplyToThread(thread)}
                                                >
                                                    <Reply className="h-3.5 w-3.5" />
                                                    <span>Reply</span>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex items-center gap-1"
                                                    onClick={() => {
                                                        handleReplyToThread(thread);
                                                        // Auto-select all original recipients
                                                        const lastMessage = thread.messages[thread.messages.length - 1];
                                                        const recipientIds = lastMessage.recipients
                                                            .map((email) => recipients.find((r) => r.email === email)?.id)
                                                            .filter(Boolean) as string[];
                                                        setSelectedRecipients(recipientIds);
                                                    }}
                                                >
                                                    <ReplyAll className="h-3.5 w-3.5" />
                                                    <span>Reply All</span>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto">
                                        {thread.messages.map((message, idx) => (
                                            <div
                                                key={message.id}
                                                className={`px-4 py-3 ${idx !== thread.messages.length - 1 ? 'border-b border-gray-200' : ''}`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <p className="font-medium">{message.sender}</p>
                                                        <p className="text-xs text-gray-500">{message.senderEmail}</p>
                                                    </div>
                                                    <p className="text-xs text-gray-500">{message.timestamp}</p>
                                                </div>
                                                <div className="mt-2">
                                                    <p className="text-sm whitespace-pre-wrap">{message.body}</p>
                                                </div>

                                                {message.attachments && message.attachments.length > 0 && (
                                                    <div className="mt-3 border-t border-gray-100 pt-2">
                                                        <p className="mb-1 text-xs text-gray-500">Attachments:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {message.attachments.map((attachment, attachIdx) => (
                                                                <div
                                                                    key={attachIdx}
                                                                    className="flex items-center rounded-md border bg-gray-50 px-2 py-1 text-xs"
                                                                >
                                                                    <File className="mr-1 h-3 w-3 text-gray-500" />
                                                                    <span className="mr-1">{attachment.name}</span>
                                                                    <span className="mr-1 text-gray-500">({formatFileSize(attachment.size)})</span>
                                                                    <button
                                                                        onClick={() => handleDownload(attachment.url, attachment.name)}
                                                                        className="ml-1 text-blue-500 hover:text-blue-700"
                                                                    >
                                                                        <ArrowDownFromLine className="h-3 w-3" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="mt-2 text-xs text-gray-500">
                                                    <p>
                                                        To: {message.recipients.join(', ')}
                                                        {message.cc && message.cc.length > 0 && (
                                                            <>
                                                                <br />
                                                                CC: {message.cc.join(', ')}
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-8 text-center text-gray-500">
                            <MessageSquare className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                            <p>No email threads found for this task</p>
                            <Button variant="outline" size="sm" className="mt-4" onClick={() => setActiveTab('compose')}>
                                Start a new email thread
                            </Button>
                        </div>
                    )}
                </TabsContent>
            </CardContent>
        </Card>
    );
}

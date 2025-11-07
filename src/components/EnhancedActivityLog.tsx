import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Plus, Upload, Settings, Flag, Filter, MoreVertical, Heart, MessageCircle, ChevronDown, ChevronRight, LayoutDashboard, Search, Paperclip, Image, Smile, Mic, Video, Repeat, FileText, CopyPlus, Copy, SendHorizontal, LayoutList, BarChart, CalendarIcon, File, Download, Trash2, Eye, Edit, MoreHorizontal } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';

// Activity interface
interface Activity {
    id: number;
    type: 'email' | 'completion' | 'update' | 'schedule';
    title: string;
    user: string;
    task?: string;
    timestamp: string;
}

// Project interface
interface Project {
    id: number;
    title: string;
    status: 'Unqualified' | 'Under Progress' | 'Win' | 'Lost' | 'Archived';
    stage: string;
    client: {
        name: string;
        email: string;
        phone: string;
        address: string;
    };
    description: string;
    type: string;
    startDate: string;
    endDate: string;
}

// Comment interface
interface Comment {
    id: number;
    content: string;
    sender: string;
    recipients: string[];
    timestamp: string;
    activityId?: number;
    type: 'comment' | 'email';
    liked?: boolean;
    likeCount?: number;
    replies?: Array<{
        id: number;
        content: string;
        sender_name: string;
        created_at: string;
        type: string;
        liked?: boolean;
        like_count?: number;
    }>;
    replies_count?: number;
    attachments?: Array<{
        original_name: string;
        filename: string;
        path: string;
        size: number;
        type: string;
        extension: string;
        uploaded_at: string;
    }>;
    emoji_reactions?: string;
}

// Recipient interface
interface Recipient {
    name: string;
    email: string;
    type: 'client' | 'team';
}

// Enhanced Activity Log Component
export const EnhancedActivityLog = ({ 
    activities, 
    onChatClick, 
    project 
}: { 
    activities: Activity[]; 
    onChatClick?: (activity: Activity) => void; 
    project: Project;
}) => {
    const [newComment, setNewComment] = useState('');
    const [isCommenting, setIsCommenting] = useState(false);
    const [commentTab, setCommentTab] = useState<'comment' | 'email'>('comment');
    const [replyToActivity, setReplyToActivity] = useState<Activity | null>(null);
    const [emailData, setEmailData] = useState({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: ''
    });
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
    const [allComments, setAllComments] = useState<Comment[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [replyingTo, setReplyingTo] = useState<number | null>(null);
    const [replyText, setReplyText] = useState('');
    const [attachments, setAttachments] = useState<Array<{
        original_name: string;
        filename: string;
        path: string;
        size: number;
        type: string;
        extension: string;
        uploaded_at: string;
    }>>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedEmojis, setSelectedEmojis] = useState<string[]>([]);

    // Get available recipients (client + team members from project)
    const getAvailableRecipients = (): Recipient[] => {
        const recipients: Recipient[] = [];
        
        // Add client
        if (project.client) {
            recipients.push({
                name: project.client.name,
                email: project.client.email,
                type: 'client'
            });
        }
        
        // Add team members (mock data for now)
        recipients.push(
            { name: 'John Smith', email: 'john@example.com', type: 'team' },
            { name: 'Sarah Johnson', email: 'sarah@example.com', type: 'team' },
            { name: 'Mike Davis', email: 'mike@example.com', type: 'team' }
        );
        
        return recipients;
    };

    const availableRecipients = getAvailableRecipients();

    // Load existing comments when component mounts
    useEffect(() => {
        if (!project || !project.id) {
            return;
        }

        const loadComments = async () => {
            try {
                // First test if API is available
                const testResponse = await axios.get('/api/test');
                console.log('API test response:', testResponse.data);

                const response = await axios.get(`/api/comments?project_id=${project.id}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    }
                });

                if (response.data.success && response.data.comments) {
                    const formattedComments = response.data.comments.map((comment: any) => ({
                        id: comment.id,
                        content: comment.content,
                        sender: comment.sender_name || 'Unknown User',
                        recipients: comment.recipients || [],
                        timestamp: new Date(comment.created_at).toLocaleString(),
                        activityId: comment.activity_id,
                        type: comment.type || 'comment',
                        liked: comment.liked || false,
                        likeCount: comment.like_count || 0,
                        replies: comment.replies || [],
                        replies_count: comment.replies_count || 0,
                        attachments: comment.attachments || [],
                        emoji_reactions: comment.emoji_reactions || ''
                    }));
                    setAllComments(formattedComments);
                }
            } catch (error) {
                console.error('Error loading comments:', error);
                console.log('API might not be set up yet. Comments will work locally.');
                // Continue without comments if API fails - this is expected during development
            }
        };

        loadComments();
    }, [project?.id]);

    // Handle like functionality
    const handleLike = async (commentId: number, currentLiked: boolean) => {
        try {
            const response = await axios.post(`/api/comments/${commentId}/like`, {
                liked: !currentLiked
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Update the comment in the local state
                setAllComments(prev => prev.map(comment => 
                    comment.id === commentId 
                        ? { 
                            ...comment, 
                            liked: response.data.liked,
                            likeCount: response.data.like_count 
                        }
                        : comment
                ));
            }
        } catch (error) {
            console.error('Error toggling like:', error);
            // Fallback: update locally if API fails
            setAllComments(prev => prev.map(comment => 
                comment.id === commentId 
                    ? { 
                        ...comment, 
                        liked: !currentLiked,
                        likeCount: (comment.likeCount || 0) + (currentLiked ? -1 : 1)
                    }
                    : comment
            ));
        }
    };

    // Handle reply submission
    const handleReply = async (parentCommentId: number) => {
        if (!replyText.trim()) return;

        const senderName = selectedRecipients[0] || 'Unknown User';
        const senderType = availableRecipients.find(r => r.name === senderName)?.type || 'team';
        const senderId = senderName.toLowerCase().replace(' ', '_');

        // Ensure we have at least one recipient
        const actualRecipients = selectedRecipients.length > 0 ? selectedRecipients : [senderName];

        const replyData = {
            content: replyText.trim(),
            recipients: actualRecipients,
            project_id: project.id,
            parent_id: parentCommentId, // This makes it a reply
            type: 'comment',
            sender_name: senderName,
            sender_type: senderType,
            sender_id: senderId
        };

        try {
            console.log('Sending reply data:', replyData);
            const response = await axios.post('/api/comments', replyData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Add reply to the parent comment
                setAllComments(prev => prev.map(comment => 
                    comment.id === parentCommentId
                        ? {
                            ...comment,
                            replies: [
                                ...(comment.replies || []),
                                {
                                    id: response.data.comment.id || Date.now(),
                                    content: replyText.trim(),
                                    sender_name: selectedRecipients[0] || 'Unknown User',
                                    created_at: new Date().toISOString(),
                                    type: 'comment',
                                    liked: false,
                                    like_count: 0
                                }
                            ],
                            replies_count: (comment.replies_count || 0) + 1
                        }
                        : comment
                ));
                
                setReplyText('');
                setReplyingTo(null);
                setSelectedRecipients([]);
            }
        } catch (error) {
            console.error('Error submitting reply:', error);
            if (error.response?.data?.errors) {
                console.error('Validation errors:', error.response.data.errors);
            }
            // Fallback: add reply locally
            setAllComments(prev => prev.map(comment => 
                comment.id === parentCommentId
                    ? {
                        ...comment,
                        replies: [
                            ...(comment.replies || []),
                            {
                                id: Date.now(),
                                content: replyText.trim(),
                                sender_name: selectedRecipients[0] || 'Unknown User',
                                created_at: new Date().toISOString(),
                                type: 'comment',
                                liked: false,
                                like_count: 0
                            }
                        ],
                        replies_count: (comment.replies_count || 0) + 1
                    }
                    : comment
            ));
            
            setReplyText('');
            setReplyingTo(null);
            setSelectedRecipients([]);
        }
    };

    // Handle comment submission
    const handleSubmitComment = async () => {
        if (!newComment.trim() && selectedEmojis.length === 0) return;

        const senderName = selectedRecipients[0] || 'Unknown User';
        const senderType = availableRecipients.find(r => r.name === senderName)?.type || 'team';
        const senderId = senderName.toLowerCase().replace(' ', '_');

        // Ensure we have at least one recipient
        const actualRecipients = selectedRecipients.length > 0 ? selectedRecipients : [senderName];

        // Create comment data
        const commentData = {
            content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
            recipients: actualRecipients,
            project_id: project.id,
            activity_id: replyToActivity?.id || null,
            type: 'comment',
            sender_name: senderName,
            sender_type: senderType,
            sender_id: senderId,
            attachments: attachments,
            emoji_reactions: selectedEmojis.join(' ')
        };

        try {
            console.log('Sending comment data:', commentData);
            const response = await axios.post('/api/comments', commentData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                }
            });

            if (response.data.success) {
                const newCommentData = {
                    id: response.data.comment.id || Date.now(),
                    content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
                    sender: senderName,
                    recipients: selectedRecipients,
                    timestamp: new Date().toLocaleString(),
                    activityId: replyToActivity?.id,
                    type: 'comment' as const,
                    liked: false,
                    likeCount: 0
                };
                
                setAllComments(prev => [newCommentData, ...prev]);
                
                // Reset form
                setNewComment('');
                setSelectedRecipients([]);
                setAttachments([]);
                setSelectedEmojis([]);
                setIsCommenting(false);
                setReplyToActivity(null);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <CheckCircle2 class="h-5 w-5 mr-2" />
                        <span>Comment added successfully!</span>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => notification.remove(), 3000);
            }
        } catch (error) {
            console.error('Error submitting comment:', error);
            if (error.response?.data?.errors) {
                console.error('Validation errors:', error.response.data.errors);
            }
            // Fallback: add comment locally
            const newCommentData = {
                id: Date.now(),
                content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
                sender: senderName,
                recipients: selectedRecipients,
                timestamp: new Date().toLocaleString(),
                activityId: replyToActivity?.id,
                type: 'comment' as const,
                liked: false,
                likeCount: 0
            };
            
            setAllComments(prev => [newCommentData, ...prev]);
            
            // Reset form
            setNewComment('');
            setSelectedRecipients([]);
            setAttachments([]);
            setSelectedEmojis([]);
            setIsCommenting(false);
            setReplyToActivity(null);
            
            // Show success notification (local mode)
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <CheckCircle2 class="h-5 w-5 mr-2" />
                    <span>Comment added locally!</span>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 3000);
        }
    };

    // Handle email submission
    const handleSubmitEmail = async () => {
        if (!emailData.to || !emailData.subject || !emailData.body) return;

        const senderName = emailData.to;
        const senderType = availableRecipients.find(r => r.email === emailData.to)?.type || 'client';
        const senderId = senderName.toLowerCase().replace(' ', '_');
        
        try {
            const emailDataToSend = {
                content: emailData.body,
                recipients: [emailData.to],
                project_id: project.id,
                activity_id: replyToActivity?.id || null,
                type: 'email',
                sender_name: emailData.to,
                sender_type: senderType,
                sender_id: senderId,
                subject: emailData.subject,
                email_to: emailData.to,
                email_cc: emailData.cc,
                email_bcc: emailData.bcc,
                attachments: attachments
            };

            console.log('Sending email data:', emailDataToSend);
            const response = await axios.post('/api/comments', emailDataToSend, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                }
            });

            if (response.data.success) {
                const newEmailData = {
                    id: response.data.comment.id || Date.now(),
                    content: emailData.body,
                    sender: senderName,
                    recipients: [emailData.to],
                    timestamp: new Date().toLocaleString(),
                    activityId: replyToActivity?.id,
                    type: 'email' as const,
                    liked: false,
                    likeCount: 0
                };
                
                setAllComments(prev => [newEmailData, ...prev]);
                
                // Reset form
                setEmailData({ to: '', cc: '', bcc: '', subject: '', body: '' });
                setIsCommenting(false);
                setReplyToActivity(null);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <CheckCircle2 class="h-5 w-5 mr-2" />
                        <span>Email sent successfully!</span>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => notification.remove(), 3000);
            }
        } catch (error) {
            console.error('Error sending email:', error);
            if (error.response?.data?.errors) {
                console.error('Validation errors:', error.response.data.errors);
            }
            // Fallback: add email locally
            const newEmailData = {
                id: Date.now(),
                content: emailData.body,
                sender: senderName,
                recipients: [emailData.to],
                timestamp: new Date().toLocaleString(),
                activityId: replyToActivity?.id,
                type: 'email' as const,
                liked: false,
                likeCount: 0
            };
            
            setAllComments(prev => [newEmailData, ...prev]);
            
            // Reset form
            setEmailData({ to: '', cc: '', bcc: '', subject: '', body: '' });
            setIsCommenting(false);
            setReplyToActivity(null);
            
            // Show success notification (local mode)
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <CheckCircle2 class="h-5 w-5 mr-2" />
                    <span>Email saved locally!</span>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 3000);
        }
    };

    // Handle form submission
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (commentTab === 'comment') {
            handleSubmitComment();
        } else {
            handleSubmitEmail();
        }
    };

    // Handle chat click
    const handleChatClick = (activity: Activity) => {
        setReplyToActivity(activity);
        setIsCommenting(true);
        setCommentTab('comment');
        // Pre-fill email data if it's an email activity
        if (activity.type === 'email') {
            setEmailData({
                to: '',
                cc: '',
                bcc: '',
                subject: `Re: ${activity.title}`,
                body: `Reply to ${activity.user} about "${activity.title}"...`
            });
        }
    };

    // Show loading state if project is not available
    if (!project) {
        return (
            <Card className="shadow-sm">
                <CardHeader className="pb-3">
                    <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Activity Log</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">Recent actions and updates</p>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-muted-foreground">Loading project data...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Activity Log</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Recent actions and updates</p>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                    <div className="flex flex-col gap-2">
                        {/* Comments Section */}
                        {allComments.length > 0 && (
                            <div className="mb-4">
                                <h4 className="text-sm font-medium text-foreground mb-2">Comments & Messages</h4>
                                {allComments.map((comment) => (
                                    <div key={comment.id} className="border border-border bg-card rounded-lg px-4 py-3 mb-2">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-medium text-sm text-foreground">{comment.sender}</span>
                                                    <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                                                    {comment.type === 'email' && (
                                                        <Badge variant="outline" className="text-xs">Email</Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-foreground mb-2">{comment.content}</p>
                                                
                                                {/* Attachments */}
                                                {comment.attachments && comment.attachments.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {comment.attachments.map((attachment, index) => (
                                                            <div key={index} className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-xs">
                                                                <File className="h-3 w-3" />
                                                                <span>{attachment.original_name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                
                                                {/* Actions */}
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleLike(comment.id, comment.liked || false)}
                                                        className="text-xs h-6 px-2"
                                                    >
                                                        <Heart className={`h-3 w-3 mr-1 ${comment.liked ? 'text-red-500 fill-red-500' : 'text-muted-foreground'}`} />
                                                        {comment.likeCount || 0}
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setReplyingTo(comment.id)}
                                                        className="text-xs h-6 px-2"
                                                    >
                                                        <MessageCircle className="h-3 w-3 mr-1" />
                                                        Reply
                                                    </Button>
                                                </div>
                                                
                                                {/* Replies */}
                                                {comment.replies && comment.replies.length > 0 && (
                                                    <div className="mt-2 ml-4 space-y-1">
                                                        {comment.replies.map((reply) => (
                                                            <div key={reply.id} className="bg-muted/50 rounded px-3 py-2">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-medium text-xs text-foreground">{reply.sender_name}</span>
                                                                    <span className="text-xs text-muted-foreground">{new Date(reply.created_at).toLocaleString()}</span>
                                                                </div>
                                                                <p className="text-xs text-foreground">{reply.content}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                
                                                {/* Reply Form */}
                                                {replyingTo === comment.id && (
                                                    <div className="mt-2 p-3 bg-muted/30 rounded">
                                                        <Textarea
                                                            placeholder="Write a reply..."
                                                            value={replyText}
                                                            onChange={(e) => setReplyText(e.target.value)}
                                                            className="mb-2 text-sm"
                                                            rows={2}
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <Select value={selectedRecipients[0] || ''} onValueChange={(value) => setSelectedRecipients([value])}>
                                                                <SelectTrigger className="w-48 h-8 text-xs">
                                                                    <SelectValue placeholder="Select recipient" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {availableRecipients.map((recipient) => (
                                                                        <SelectItem key={recipient.email} value={recipient.name}>
                                                                            {recipient.name} ({recipient.type})
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <Button size="sm" onClick={() => handleReply(comment.id)} className="h-8 px-3 text-xs">
                                                                Send
                                                            </Button>
                                                            <Button size="sm" variant="outline" onClick={() => setReplyingTo(null)} className="h-8 px-3 text-xs">
                                                                Cancel
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {/* Display original activities */}
                        {activities.map((activity) => (
                            <div
                                key={activity.id}
                                className="border border-border bg-card rounded-lg px-4 py-2 flex flex-col gap-1"
                            >
                                {/* Top row: avatar, user name, timestamp */}
                                <div className="flex items-center w-full">
                                    <div className="flex items-center gap-2 min-w-[40px]">
                                        <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-bold text-blue-700 dark:text-blue-300">
                                            {getInitials(activity.user)}
                                        </div>
                                        <span className="font-medium text-foreground text-sm">{activity.user}</span>
                                    </div>
                                    <div className="flex-1" />
                                    <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                                </div>
                                
                                {/* Activity content */}
                                <div className="ml-10">
                                    <p className="text-sm text-foreground">{activity.title}</p>
                                    {activity.task && (
                                        <p className="text-xs text-muted-foreground mt-1">Task: {activity.task}</p>
                                    )}
                                </div>
                                
                                {/* Action buttons */}
                                <div className="ml-10 flex items-center gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleChatClick(activity)}
                                        className="text-xs h-6 px-2"
                                    >
                                        <MessageSquare className="h-3 w-3 mr-1" />
                                        Comment
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                
                {/* Comment/Email Form */}
                {isCommenting && (
                    <div className="mt-4 p-4 border border-border bg-muted/30 rounded-lg">
                        <Tabs value={commentTab} onValueChange={(value) => setCommentTab(value as 'comment' | 'email')}>
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="comment">Comment</TabsTrigger>
                                <TabsTrigger value="email">Email</TabsTrigger>
                            </TabsList>
                            
                            <TabsContent value="comment" className="mt-4">
                                <form onSubmit={handleSubmit} className="space-y-3">
                                    <div>
                                        <Label htmlFor="comment">Add Comment</Label>
                                        <Textarea
                                            id="comment"
                                            placeholder="Write your comment..."
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            className="mt-1"
                                            rows={3}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <Select value={selectedRecipients[0] || ''} onValueChange={(value) => setSelectedRecipients([value])}>
                                            <SelectTrigger className="w-48">
                                                <SelectValue placeholder="Select recipient" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {availableRecipients.map((recipient) => (
                                                    <SelectItem key={recipient.email} value={recipient.name}>
                                                        {recipient.name} ({recipient.type})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? 'Sending...' : 'Send Comment'}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setIsCommenting(false)}>
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            </TabsContent>
                            
                            <TabsContent value="email" className="mt-4">
                                <form onSubmit={handleSubmit} className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <Label htmlFor="email-to">To</Label>
                                            <Input
                                                id="email-to"
                                                type="email"
                                                placeholder="recipient@example.com"
                                                value={emailData.to}
                                                onChange={(e) => setEmailData(prev => ({ ...prev, to: e.target.value }))}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="email-subject">Subject</Label>
                                            <Input
                                                id="email-subject"
                                                placeholder="Email subject"
                                                value={emailData.subject}
                                                onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
                                                required
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <Label htmlFor="email-body">Message</Label>
                                        <Textarea
                                            id="email-body"
                                            placeholder="Write your email..."
                                            value={emailData.body}
                                            onChange={(e) => setEmailData(prev => ({ ...prev, body: e.target.value }))}
                                            className="mt-1"
                                            rows={4}
                                            required
                                        />
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? 'Sending...' : 'Send Email'}
                                        </Button>
                                        <Button type="button" variant="outline" onClick={() => setIsCommenting(false)}>
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            </TabsContent>
                        </Tabs>
                    </div>
                )}
                
                {/* Add Comment Button */}
                {!isCommenting && (
                    <div className="mt-4">
                        <Button onClick={() => setIsCommenting(true)} className="w-full">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Comment or Email
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

// Helper function to get initials
function getInitials(name: string): string {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase();
}

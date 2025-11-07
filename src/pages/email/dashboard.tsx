﻿import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Clock, FileText, Mail, Plus, Search, Link, Unlink, Trash2, AlertTriangle } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import apiClient from '@/api/client';
import { toast } from 'sonner';

// Components
import { EmailDetail } from './components/EmailDetail';
import { EmailList } from './components/EmailList';
import { EmailSidebar } from './components/EmailSidebar';
import { InlineComposeForm } from './components/InlineComposeForm';

// Types
export interface EmailAttachment {
    id: number;
    name: string;
    path: string;
    size: number;
    mime_type: string;
    url: string;
}

export interface Email {
    id: number;
    starred: boolean;
    sender: string;
    email?: string;
    subject: string;
    preview: string;
    body?: string;
    date: string;
    labels: string[];
    links?: Array<{id: string; url: string; text: string}>;
    recipientEmail?: string;
    attachments?: EmailAttachment[];
    archived: boolean;
    deleted: boolean;
    snoozedUntil?: Date | null;
    is_sent?: boolean;
    task_id?: number; // Link to task
}

// Task interface for dropdown
export interface Task {
    id: number;
    title: string;
    project: string;
    status: string;
    priority: string;
}

interface EmailState {
    archived: boolean;
    read: boolean;
    deleted: boolean;
    starred: boolean;
    snoozedUntil?: Date | null;
}

    // Mock data for emails
    const mockEmailsData: Email[] = [
        {
            id: 1,
            starred: true,
            sender: 'Sarah Williams',
            email: 'sarah.williams@example.com',
            subject: 'Kitchen renovation project inquiry',
            preview: "Hello, I'm interested in renovating our kitchen and would like to schedule a consultation to discus...",
            body: "Hello,\n\nI'm interested in renovating our kitchen and would like to schedule a consultation to discuss options. We are looking for a complete remodel including new cabinets, countertops, and possibly moving some walls.\n\nDo you have availability in the next two weeks?\n\nBest regards,\nSarah Williams",
            date: '1 May',
            labels: ['Lead', 'Kitchen'],
            archived: false,
            deleted: false,
            task_id: 1, // Link to task for testing
        },
    {
        id: 2,
        starred: false,
        sender: 'John Cooper',
        email: 'john.cooper@example.com',
        subject: 'Re: Stone selection for Cooper project',
        preview: "Hi team, I've reviewed the stone samples you sent over and I'm leaning towards the Carrara marble f...",
        date: '30 Apr',
        labels: ['Existing Client', 'Materials'],
        archived: false,
        deleted: false,
    },
    {
        id: 3,
        starred: false,
        sender: 'Michael Robertson',
        email: 'michael.robertson@example.com',
        subject: 'Updated timeline for bathroom renovation',
        preview: "Dear Gigi Interior team, I wanted to check if there's any update on the timeline for our bathroom r...",
        date: '29 Apr',
        labels: ['Existing Client'],
        archived: false,
        deleted: false,
    },
    {
        id: 4,
        starred: true,
        sender: 'Billing System',
        email: 'billing@gigiinterior.com',
        subject: 'Invoice #2023-056 payment confirmation',
        preview: 'Payment Confirmation Invoice: #2023-056 Amount: $3,450.00 Status: Paid Date: Apr 28, 2023 Thank yo...',
        date: '28 Apr',
        labels: ['Invoice', 'Payment'],
        archived: false,
        deleted: false,
    },
    {
        id: 5,
        starred: false,
        sender: 'Emma Spencer',
        email: 'emma.spencer@example.com',
        subject: 'Cabinetry design feedback',
        preview: "Hi, I've reviewed the cabinet designs you sent and I love them! Just one small adjustment - could w...",
        date: '27 Apr',
        labels: ['Existing Client', 'Design'],
        archived: false,
        deleted: false,
    },
    {
        id: 6,
        starred: false,
        sender: 'Old Project',
        email: 'old@example.com',
        subject: 'Deleted project inquiry',
        preview: "This email was moved to trash...",
        date: '25 Apr',
        labels: ['Lead'],
        archived: false,
        deleted: true,
    },
    {
        id: 7,
        starred: true,
        sender: 'Spam Sender',
        email: 'spam@example.com',
        subject: 'Spam email',
        preview: "This was marked as spam and moved to trash...",
        date: '24 Apr',
        labels: [],
        archived: false,
        deleted: true,
    },
    {
        id: 8,
        starred: false,
        sender: 'You',
        email: 'you@company.com',
        subject: 'Re: Kitchen renovation project inquiry',
        preview: "Thank you for your inquiry about kitchen renovation. We would be happy to schedule a consultation...",
        date: '2 May',
        labels: ['Lead', 'Kitchen'],
        archived: false,
        deleted: false,
        is_sent: true,
    },
    {
        id: 9,
        starred: false,
        sender: 'You',
        email: 'you@company.com',
        subject: 'Project proposal for Cooper project',
        preview: "Please find attached the detailed project proposal for your stone selection project...",
        date: '1 May',
        labels: ['Existing Client', 'Materials'],
        archived: false,
        deleted: false,
        is_sent: true,
    },
    {
        id: 10,
        starred: false,
        sender: 'You',
        email: 'you@company.com',
        subject: 'Timeline update for bathroom renovation',
        preview: "I wanted to update you on the timeline for your bathroom renovation project...",
        date: '30 Apr',
        labels: ['Existing Client'],
        archived: true,
        deleted: false,
        is_sent: true,
    },
    {
        id: 11,
        starred: true,
        sender: 'You',
        email: 'you@company.com',
        subject: 'Thank you for your business',
        preview: "Thank you for choosing our services. We appreciate your business and look forward to working with you...",
        date: '29 Apr',
        labels: ['Existing Client'],
        archived: true,
        deleted: false,
        is_sent: true,
    },
];

// Label colors
const labelColors: Record<string, string> = {
    Lead: 'bg-blue-100 text-blue-800',
    Kitchen: 'bg-emerald-100 text-emerald-800',
    'Existing Client': 'bg-gray-100 text-gray-800',
    Materials: 'bg-amber-100 text-amber-800',
    Design: 'bg-purple-100 text-purple-800',
    Invoice: 'bg-red-100 text-red-800',
    Payment: 'bg-indigo-100 text-indigo-800',
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Email',
        href: '/email',
    },
];

// Available labels with their colors
const labelDefinitions = {
    'Lead': {
        color: 'bg-blue-100 text-blue-800',
        description: 'Potential new clients'
    },
    'Existing Client': {
        color: 'bg-gray-100 text-gray-800',
        description: 'Current active clients'
    },
    'Materials': {
        color: 'bg-amber-100 text-amber-800',
        description: 'Material related communications'
    },
    'Design': {
        color: 'bg-purple-100 text-purple-800',
        description: 'Design discussions and approvals'
    },
    'Invoice': {
        color: 'bg-red-100 text-red-800',
        description: 'Billing and payment related'
    },
    'Kitchen': {
        color: 'bg-emerald-100 text-emerald-800',
        description: 'Kitchen renovation projects'
    },
    'Payment': {
        color: 'bg-indigo-100 text-indigo-800',
        description: 'Payment confirmations'
    }
};

export default function Dashboard() {
    // Set document title
    useEffect(() => {
        document.title = 'Customer Emails - Veranda Pro';
    }, []);
    
    // State
    const [currentFilter, setCurrentFilter] = useState('inbox');
    const [isComposing, setIsComposing] = useState(false);
    const [selectedEmailId, setSelectedEmailId] = useState<number | null>(null);
    const [dynamicEmails, setDynamicEmails] = useState<Email[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
    const [emailStates, setEmailStates] = useState<Record<number, EmailState>>({});
    
    // Mock emails state
    const [mockEmails, setMockEmails] = useState<Email[]>(mockEmailsData);
    
    // Task-related state
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoadingTasks, setIsLoadingTasks] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
    
    // Permanent delete confirmation modal state
    const [showPermanentDeleteModal, setShowPermanentDeleteModal] = useState(false);
    const [emailToPermanentDelete, setEmailToPermanentDelete] = useState<Email | null>(null);
    const [isPermanentlyDeleting, setIsPermanentlyDeleting] = useState(false);

    // Fetch tasks for dropdown
    const fetchTasks = async () => {
        try {
            setIsLoadingTasks(true);
            const response = await apiClient.get('/tasks/dropdown');
            
            if (response.data.success) {
                setTasks(response.data.data);
            } else {
                toast.error('Failed to load tasks');
            }
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            toast.error('Failed to load tasks');
        } finally {
            setIsLoadingTasks(false);
        }
    };

    // Fetch dynamic emails
    const fetchEmails = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.get('/emails', {
                params: {
                    filter: currentFilter,
                }
            });

            setDynamicEmails(response.data);
        } catch (error) {
            console.error('Failed to fetch emails:', error);
            toast.error('Failed to load emails');
        } finally {
            setIsLoading(false);
        }
    };



    useEffect(() => {
        fetchEmails();
        // Force count update when filter changes
        forceCountUpdate();
        // Also recalculate counts when filter changes
        recalculateCounts();
    }, [currentFilter]);

    useEffect(() => {
        fetchTasks();
    }, []);

    // Update counts whenever emails change
    useEffect(() => {
        forceCountUpdate();
    }, [dynamicEmails]);

    // Ensure counts are calculated on component mount
    useEffect(() => {
        recalculateCounts();
    }, []);

    // Update counts when search query changes
    useEffect(() => {
        recalculateCounts();
    }, [searchQuery]);

    // Update counts when selected label changes
    useEffect(() => {
        recalculateCounts();
    }, [selectedLabel]);

    // Update counts when selected task changes
    useEffect(() => {
        recalculateCounts();
    }, [selectedTaskId]);

    // Update counts when composing state changes
    useEffect(() => {
        recalculateCounts();
    }, [isComposing]);

    // Update counts when selected email changes
    useEffect(() => {
        recalculateCounts();
    }, [selectedEmailId]);

    // Update counts when loading state changes
    useEffect(() => {
        recalculateCounts();
    }, [isLoading]);

    // Update counts when tasks loading state changes
    useEffect(() => {
        recalculateCounts();
    }, [isLoadingTasks]);

    // Update counts when tasks change
    useEffect(() => {
        recalculateCounts();
    }, [tasks]);

    // Update counts when email states change
    useEffect(() => {
        recalculateCounts();
    }, [emailStates]);

    // Update counts when mock emails change
    useEffect(() => {
        recalculateCounts();
    }, [mockEmails]);

    // Combine static and dynamic emails based on filter
    const allEmails = (() => {
        let combinedEmails: Email[] = [];

        // Add dynamic emails (from database) - these are already filtered by the backend
        combinedEmails = [...dynamicEmails];

        // Add mock emails for all filters
        combinedEmails = [...combinedEmails, ...mockEmails];

        // Apply frontend filtering for mock emails and any additional filtering needed
        combinedEmails = combinedEmails.filter(email => {
            const state = emailStates[email.id] || {};
            const isDeleted = email.deleted || state.deleted;
            const isArchived = email.archived || state.archived;
            const isStarred = email.starred || state.starred;
            
            // Handle trash filter first
            if (currentFilter === 'trash') {
                return isDeleted;
            }
            
            // For all other filters, exclude deleted emails
            if (isDeleted) {
                return false;
            }
            
            // Apply normal filtering for non-deleted emails
            switch (currentFilter) {
                case 'archive':
                    return isArchived;
                case 'sent':
                    return email.sender === (window as any)?.user?.email;
                case 'starred':
                    return isStarred;
                case 'inbox':
                default:
                    if (Object.keys(labelDefinitions).includes(currentFilter)) {
                        return email.labels?.includes(currentFilter);
                    }
                    return !isArchived &&
                           (!email.snoozedUntil || new Date(email.snoozedUntil) <= new Date());
            }
        });

        // Filter by search query if present
        if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            combinedEmails = combinedEmails.filter((email) => (
                email.subject?.toLowerCase().includes(searchLower) ||
                email.sender?.toLowerCase().includes(searchLower) ||
                email.preview?.toLowerCase().includes(searchLower) ||
                email.labels?.some(label => label.toLowerCase().includes(searchLower))
            ));
        }


        
        // Sort emails by date (newest first)
        return combinedEmails.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return dateB.getTime() - dateA.getTime();
        });
    })();

    // Find selected email from combined list
    const selectedEmail = allEmails.find((email) => email.id === selectedEmailId);

    // Calculate email counts including accurate label counts
    const emailCounts = useMemo(() => {
        // Use complete list of all emails for counting (not filtered)
        const completeEmailList = [...mockEmails, ...dynamicEmails];
        
        // Calculate label counts (only for non-deleted emails)
        const labelCounts = Object.keys(labelDefinitions).reduce((acc, label) => {
            acc[label] = completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                const isDeleted = email.deleted || state.deleted;
                return email.labels?.includes(label) && !isDeleted; // Has this label and not in trash
            }).length;
            return acc;
        }, {} as Record<string, number>);

        // Calculate other counts considering emailStates
        return {
            inbox: completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                const isArchived = email.archived || state.archived;
                const isDeleted = email.deleted || state.deleted;
                return !isArchived && !isDeleted;
            }).length,
            sent: completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                const isDeleted = email.deleted || state.deleted;
                return email.is_sent === true && !isDeleted;
            }).length,
            starred: completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                const isStarred = email.starred || state.starred;
                const isDeleted = email.deleted || state.deleted;
                return isStarred && !isDeleted;
            }).length,
            archive: completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                const isArchived = email.archived || state.archived;
                const isDeleted = email.deleted || state.deleted;
                return isArchived && !isDeleted;
            }).length,
            trash: completeEmailList.filter(email => {
                const state = emailStates[email.id] || {};
                return email.deleted || state.deleted;
            }).length,
            labels: labelCounts
        };
    }, [dynamicEmails, mockEmails, labelDefinitions, emailStates]);

    // Email counts are automatically recalculated via useMemo when dependencies change

    // Function to force re-render of counts
    const forceCountUpdate = () => {
        // Force a re-render by updating a state variable
        setEmailStates(prev => ({ ...prev }));
    };

    // Function to recalculate and update all counts
    const recalculateCounts = () => {
        // This will trigger the useMemo to recalculate
        forceCountUpdate();
    };

    // Handlers
    const handleComposeClick = () => {
        setIsComposing(true);
        setSelectedEmailId(null);
    };

    const handleCloseCompose = () => {
        setIsComposing(false);
    };

    const handleEmailSent = () => {
        fetchEmails();
        forceCountUpdate(); // Update counts when new email is sent
    };

    const handleFilterChange = (filter: string) => {
        setCurrentFilter(filter);
        setSelectedEmailId(null);
        setIsComposing(false);
    };

    const handleEmailSelect = (emailId: number) => {
        setSelectedEmailId(emailId);
        setIsComposing(false);
    };

    const handleBackToList = () => {
        setSelectedEmailId(null);
    };

    const handleStarToggle = async (emailId: number) => {
        // If it's a mock email (id < 1000), handle locally
        if (emailId < 1000) {
            const updatedMockEmails = mockEmails.map(email => 
                email.id === emailId ? { ...email, starred: !email.starred } : email
            );
            // Update the mockEmails state
            setMockEmails(updatedMockEmails);
            // Force a re-render and update counts
            setSelectedEmailId(selectedEmailId);
            forceCountUpdate();
        } else {
            // For dynamic emails, use the API
            try {
                const realId = emailId - 1000; // Convert back to real ID
                await apiClient.post(`/emails/${realId}/toggle-star`);
                fetchEmails();
            } catch (error) {
                console.error('Failed to toggle star:', error);
                toast.error('Failed to update star status');
            }
        }
    };

    const handleArchive = async (emailId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails
                const realId = emailId - 1000;
                const response = await apiClient.post(`/emails/${realId}/archive`);
                const isArchived = response.data.archived;
                const isDeleted = response.data.deleted;
                
                // Update local state
                setEmailStates(prev => ({
                    ...prev,
                    [emailId]: { 
                        ...prev[emailId], 
                        archived: isArchived,
                        deleted: isDeleted
                    }
                }));
                
                // Show success message
                toast.success(response.data.message);
            } else {
                // For mock emails, update local state
                const updatedMockEmails = mockEmails.map(email => {
                    if (email.id === emailId) {
                        let wasInTrash = email.deleted;
                        let finalArchived = false;
                        
                        if (wasInTrash) {
                            // Move from trash to archive
                            return { ...email, deleted: false, archived: true };
                        } else {
                            // Toggle archive status
                            finalArchived = !email.archived;
                            return { ...email, archived: finalArchived, deleted: false };
                        }
                    }
                    return email;
                });
                
                setMockEmails(updatedMockEmails);
                
                const mockEmail = mockEmails.find(email => email.id === emailId);
                let wasInTrash = false;
                let finalArchived = false;
                
                if (mockEmail) {
                    wasInTrash = mockEmail.deleted;
                    if (wasInTrash) {
                        // Move from trash to archive
                        finalArchived = true;
                    } else {
                        // Toggle archive status
                        finalArchived = !mockEmail.archived;
                    }
                }
                
                // Update local state
                setEmailStates(prev => {
                    const currentState = prev[emailId] || {};
                    const wasInTrashState = currentState.deleted || false;
                    
                    if (wasInTrashState) {
                        return {
                            ...prev,
                            [emailId]: { 
                                ...currentState, 
                                archived: true,
                                deleted: false
                            }
                        };
                    } else {
                        return {
                            ...prev,
                            [emailId]: { 
                                ...currentState, 
                                archived: !currentState.archived,
                                deleted: false
                            }
                        };
                    }
                });
                
                const message = wasInTrash ? 'Email moved from trash to archive successfully' : 
                              (finalArchived ? 'Email archived successfully' : 'Email unarchived successfully');
                toast.success(message);
            }

            // Remove from current view
            setSelectedEmailId(null);
            forceCountUpdate(); // Update counts immediately
            fetchEmails();
        } catch (error) {
            console.error('Failed to archive email:', error);
            toast.error('Failed to archive email');
        }
    };

    const handleDelete = async (emailId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails
                const realId = emailId - 1000;
                const response = await apiClient.post(`/emails/${realId}/move-to-trash`);
                const isDeleted = response.data.deleted;
                const isArchived = response.data.archived;
                
                // Update local state
                setEmailStates(prev => ({
                    ...prev,
                    [emailId]: { 
                        ...prev[emailId],
                        deleted: isDeleted,
                        archived: isArchived
                    }
                }));
                
                // Show success message
                toast.success(response.data.message);
            } else {
                // For mock emails, update local state
                const updatedMockEmails = mockEmails.map(email => {
                    if (email.id === emailId) {
                        let wasArchived = email.archived;
                        let finalDeleted = false;
                        
                        if (wasArchived) {
                            // Move from archive to trash
                            return { ...email, archived: false, deleted: true };
                        } else {
                            // Toggle trash status
                            finalDeleted = !email.deleted;
                            return { ...email, deleted: finalDeleted, archived: false };
                        }
                    }
                    return email;
                });
                
                setMockEmails(updatedMockEmails);
                
                const mockEmail = mockEmails.find(email => email.id === emailId);
                let wasArchived = false;
                let finalDeleted = false;
                
                if (mockEmail) {
                    wasArchived = mockEmail.archived;
                    if (wasArchived) {
                        // Move from archive to trash
                        finalDeleted = true;
                    } else {
                        // Toggle trash status
                        finalDeleted = !mockEmail.deleted;
                    }
                }
                
                // Update local state
                setEmailStates(prev => {
                    const currentState = prev[emailId] || {};
                    const wasArchivedState = currentState.archived || false;
                    
                    if (wasArchivedState) {
                        return {
                            ...prev,
                            [emailId]: { 
                                ...currentState,
                                deleted: true,
                                archived: false
                            }
                        };
                    } else {
                        return {
                            ...prev,
                            [emailId]: { 
                                ...currentState,
                                deleted: !currentState.deleted,
                                archived: false
                            }
                        };
                    }
                });
                
                const message = wasArchived ? 'Email moved from archive to trash successfully' : 
                              (finalDeleted ? 'Email moved to trash successfully' : 'Email restored from trash successfully');
                toast.success(message);
            }

            // Remove from current view
            setSelectedEmailId(null);
            
            // Update counts immediately
            forceCountUpdate();
            
            // Immediately refresh emails to update the view
            await fetchEmails();
        } catch (error) {
            console.error('Failed to move email to trash:', error);
            toast.error('Failed to move email to trash');
        }
    };

    const handleMarkAsRead = async (emailId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails
                const realId = emailId - 1000;
                await apiClient.post(`/emails/${realId}/mark-read`);
            }
            
            // Update local state
            setEmailStates(prev => ({
                ...prev,
                [emailId]: { ...prev[emailId], read: true }
            }));

            // Add to starred
            handleStarToggle(emailId);
            toast.success('Email marked as read and starred');
        } catch (error) {
            console.error('Failed to mark email as read:', error);
            toast.error('Failed to mark email as read');
        }
    };

    const handleSnooze = async (emailId: number, snoozeDate: Date) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails
                const realId = emailId - 1000;
                await apiClient.post(`/emails/${realId}/snooze`, {
                    snoozeUntil: snoozeDate.toISOString()
                });
            }
            
            // Update local state
            setEmailStates(prev => ({
                ...prev,
                [emailId]: { ...prev[emailId], snoozedUntil: snoozeDate }
            }));

            // Remove from current view
            setSelectedEmailId(null);
            forceCountUpdate(); // Update counts immediately
            fetchEmails();
            toast.success(`Email snoozed until ${snoozeDate.toLocaleTimeString()}`);
        } catch (error) {
            console.error('Failed to snooze email:', error);
            toast.error('Failed to snooze email');
        }
    };

    const handleRetrySend = async (emailId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails
                const realId = emailId - 1000;
                const response = await apiClient.post(`/emails/${realId}/retry-send`);
                
                if (response.data.smtp_success) {
                    toast.success('Email sent successfully');
                } else {
                    toast.error('Failed to send email. Please check your SMTP configuration.');
                }
            } else {
                // For mock emails, just show a message
                toast.info('Retry functionality is only available for emails from database');
            }
            
            fetchEmails();
        } catch (error) {
            console.error('Failed to retry sending email:', error);
            toast.error('Failed to retry sending email');
        }
    };

    const handlePermanentDelete = (emailId: number) => {
        // Find the email to delete
        const emailToDelete = allEmails.find(email => email.id === emailId);
        if (emailToDelete) {
            setEmailToPermanentDelete(emailToDelete);
            setShowPermanentDeleteModal(true);
        }
    };

    const confirmPermanentDelete = async () => {
        if (!emailToPermanentDelete) return;
        
        try {
            setIsPermanentlyDeleting(true);
            const emailId = emailToPermanentDelete.id;
            
            if (emailId >= 1000) {
                // For dynamic emails - call API to permanently delete from database
                const realId = emailId - 1000;
                const response = await apiClient.delete(`/emails/${realId}/permanent-delete`);
                
                if (response.data.success) {
                    toast.success('Email permanently deleted from database');
                } else {
                    toast.error(response.data.message || 'Failed to permanently delete email');
                    return;
                }
            } else {
                // For mock emails, remove from the array
                const updatedMockEmails = mockEmails.filter(email => email.id !== emailId);
                setMockEmails(updatedMockEmails);
                toast.success('Email permanently deleted');
            }
            
            // Remove from local state
            setEmailStates(prev => {
                const newState = { ...prev };
                delete newState[emailId];
                return newState;
            });

            // Remove from current view
            setSelectedEmailId(null);
            
            // Update counts immediately
            forceCountUpdate();
            
            // Immediately refresh emails to update the view
            await fetchEmails();
            
            // Close modal
            setShowPermanentDeleteModal(false);
            setEmailToPermanentDelete(null);
            
        } catch (error) {
            console.error('Failed to permanently delete email:', error);
            toast.error('Failed to permanently delete email from database');
        } finally {
            setIsPermanentlyDeleting(false);
        }
    };

    const cancelPermanentDelete = () => {
        setShowPermanentDeleteModal(false);
        setEmailToPermanentDelete(null);
    };

    // Task linking functions
    const handleLinkTask = async (emailId: number, taskId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails, update via API
                const realId = emailId - 1000;
                await apiClient.post(`/emails/${realId}/link-task`, { task_id: taskId });
            } else {
                // For mock emails, update locally
                const updatedMockEmails = mockEmails.map(email => 
                    email.id === emailId ? { ...email, task_id: taskId } : email
                );
                setMockEmails(updatedMockEmails);
            }
            
            // Update local state
            setEmailStates(prev => ({
                ...prev,
                [emailId]: { ...prev[emailId], task_id: taskId }
            }));
            
            toast.success('Email linked to task successfully');
            forceCountUpdate(); // Update counts immediately
            fetchEmails(); // Refresh to show updated data
        } catch (error) {
            console.error('Failed to link email to task:', error);
            toast.error('Failed to link email to task');
        }
    };

    const handleUnlinkTask = async (emailId: number) => {
        try {
            if (emailId >= 1000) {
                // For dynamic emails, update via API
                const realId = emailId - 1000;
                await apiClient.post(`/emails/${realId}/unlink-task`);
            } else {
                // For mock emails, update locally
                const updatedMockEmails = mockEmails.map(email => 
                    email.id === emailId ? { ...email, task_id: undefined } : email
                );
                setMockEmails(updatedMockEmails);
            }
            
            // Update local state
            setEmailStates(prev => ({
                ...prev,
                [emailId]: { ...prev[emailId], task_id: undefined }
            }));
            
            toast.success('Email unlinked from task successfully');
            forceCountUpdate(); // Update counts immediately
            fetchEmails(); // Refresh to show updated data
        } catch (error) {
            console.error('Failed to unlink email from task:', error);
            toast.error('Failed to unlink email from task');
        }
    };



    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex flex-col space-y-6 p-6">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight">Customer Emails</h1>
                        <p className="text-muted-foreground">
                            {isLoading ? 'Loading emails...' : (
                                currentFilter === 'trash' 
                                    ? `${allEmails.length} emails in trash`
                                    : Object.keys(labelDefinitions).includes(currentFilter)
                                        ? `${allEmails.length} emails with label "${currentFilter}"`
                                        : `${allEmails.length} emails in ${currentFilter}`
                            )}
                        </p>
                        {Object.keys(labelDefinitions).includes(currentFilter) && (
                            <p className="text-sm text-muted-foreground">
                                {(labelDefinitions as any)[currentFilter]?.description}
                            </p>
                        )}
                    </div>

                    <Button className="gap-2" onClick={handleComposeClick}>
                        <Plus size={18} />
                        Compose Email
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                    {/* Left Sidebar */}
                    <EmailSidebar 
                        onComposeClick={handleComposeClick} 
                        onFilterChange={handleFilterChange} 
                        currentFilter={currentFilter}
                        counts={emailCounts}
                        labelDefinitions={labelDefinitions}
                    />

                    {/* Main Content */}
                    <Card className="p-4 lg:col-span-3">
                        {isComposing ? (
                            <InlineComposeForm onClose={handleCloseCompose} onEmailSent={handleEmailSent} />
                        ) : selectedEmail ? (
                            <EmailDetail
                                email={selectedEmail}
                                onBack={handleBackToList}
                                onStarToggle={handleStarToggle}
                                onDelete={handleDelete}
                                onRetrySend={handleRetrySend}
                            />
                        ) : (
                            <Tabs defaultValue="emails" className="w-full">
                                <div className="mb-4 flex items-center justify-between">
                                    <TabsList>
                                        <TabsTrigger value="emails" className="flex items-center gap-2">
                                            <Mail size={16} />
                                            Emails
                                        </TabsTrigger>
                                        <TabsTrigger value="linked-tasks" className="flex items-center gap-2">
                                            <FileText size={16} />
                                            Linked Tasks
                                        </TabsTrigger>
                                        <TabsTrigger value="history" className="flex items-center gap-2">
                                            <Clock size={16} />
                                            History
                                        </TabsTrigger>
                                    </TabsList>

                                    <div className="relative">
                                        <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
                                        <Input 
                                            type="search" 
                                            placeholder="Search emails..." 
                                            className="w-[250px] pl-8"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <TabsContent value="emails" className="mt-0">
                                    <div className="text-muted-foreground mb-4 text-sm">
                                        {allEmails.length} email{allEmails.length !== 1 ? 's' : ''} in {currentFilter}
                                    </div>

                                    {isLoading ? (
                                        <div className="flex h-40 items-center justify-center">
                                            <p className="text-muted-foreground">Loading emails...</p>
                                        </div>
                                    ) : allEmails.length === 0 ? (
                                        <div className="flex h-40 items-center justify-center">
                                            <div className="text-center">
                                                <Mail className="text-muted-foreground/50 mx-auto mb-4 h-12 w-12" />
                                                <h3 className="mb-2 text-lg font-medium">No emails found</h3>
                                                <p className="text-muted-foreground text-sm">
                                                    {searchQuery ? 'Try adjusting your search' : `Your ${currentFilter} is empty`}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <EmailList
                                            emails={allEmails}
                                            labelColors={labelColors}
                                            selectedEmailId={selectedEmailId}
                                            onEmailSelect={handleEmailSelect}
                                            onStarToggle={handleStarToggle}
                                            onArchive={handleArchive}
                                            onDelete={handleDelete}
                                            onPermanentDelete={handlePermanentDelete}
                                            onMarkAsRead={handleMarkAsRead}
                                            onSnooze={handleSnooze}
                                            onRetrySend={handleRetrySend}
                                            // Task-related props
                                            tasks={tasks}
                                            isLoadingTasks={isLoadingTasks}
                                            onLinkTask={handleLinkTask}
                                            onUnlinkTask={handleUnlinkTask}
                                        />
                                    )}
                                </TabsContent>

                                <TabsContent value="linked-tasks">
                                    <div className="text-muted-foreground mb-4 text-sm">
                                        {allEmails.filter(email => email.task_id).length} email{allEmails.filter(email => email.task_id).length !== 1 ? 's' : ''} linked to tasks
                                    </div>

                                    {allEmails.filter(email => email.task_id).length === 0 ? (
                                        <div className="flex h-60 items-center justify-center">
                                            <div className="text-center">
                                                <FileText className="text-muted-foreground/50 mx-auto mb-4 h-12 w-12" />
                                                <h3 className="mb-2 text-lg font-medium">No linked tasks</h3>
                                                <p className="text-muted-foreground mb-4 text-sm">Tasks linked to emails will appear here</p>
                                                <Button>Create Task</Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <EmailList
                                            emails={allEmails.filter(email => email.task_id)}
                                            labelColors={labelColors}
                                            selectedEmailId={selectedEmailId}
                                            onEmailSelect={handleEmailSelect}
                                            onStarToggle={handleStarToggle}
                                            onArchive={handleArchive}
                                            onDelete={handleDelete}
                                            onPermanentDelete={handlePermanentDelete}
                                            onMarkAsRead={handleMarkAsRead}
                                            onSnooze={handleSnooze}
                                            onRetrySend={handleRetrySend}
                                            // Task-related props
                                            tasks={tasks}
                                            isLoadingTasks={isLoadingTasks}
                                            onLinkTask={handleLinkTask}
                                            onUnlinkTask={handleUnlinkTask}
                                        />
                                    )}
                                </TabsContent>

                                <TabsContent value="history">
                                    <div className="mb-6">
                                        <div className="text-muted-foreground mb-4 text-sm">
                                            Total: {allEmails.length} email{allEmails.length !== 1 ? 's' : ''} in history
                                            {currentFilter !== 'inbox' && (
                                                <span className="ml-2 text-blue-600 font-medium">
                                                    â€¢ Currently viewing: {currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Category Counts */}
                                        <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3 lg:grid-cols-6">
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    currentFilter === 'inbox' 
                                                        ? 'bg-blue-100 border-blue-300 shadow-md' 
                                                        : 'bg-blue-50 hover:bg-blue-100'
                                                }`}
                                                onClick={() => handleFilterChange('inbox')}
                                                title="Click to view Inbox emails"
                                            >
                                                <div className="text-sm font-medium text-blue-900">Inbox</div>
                                                <div className="text-2xl font-bold text-blue-600">{emailCounts.inbox}</div>
                                            </div>
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    currentFilter === 'sent' 
                                                        ? 'bg-green-100 border-green-300 shadow-md' 
                                                        : 'bg-green-50 hover:bg-green-100'
                                                }`}
                                                onClick={() => handleFilterChange('sent')}
                                                title="Click to view Sent emails"
                                            >
                                                <div className="text-sm font-medium text-green-900">Sent</div>
                                                <div className="text-2xl font-bold text-green-600">{emailCounts.sent}</div>
                                            </div>
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    currentFilter === 'starred' 
                                                        ? 'bg-yellow-100 border-yellow-300 shadow-md' 
                                                        : 'bg-yellow-50 hover:bg-yellow-100'
                                                }`}
                                                onClick={() => handleFilterChange('starred')}
                                                title="Click to view Starred emails"
                                            >
                                                <div className="text-sm font-medium text-yellow-900">Starred</div>
                                                <div className="text-2xl font-bold text-yellow-600">{emailCounts.starred}</div>
                                            </div>
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    currentFilter === 'archive' 
                                                        ? 'bg-purple-100 border-purple-300 shadow-md' 
                                                        : 'bg-purple-50 hover:bg-purple-100'
                                                }`}
                                                onClick={() => handleFilterChange('archive')}
                                                title="Click to view Archived emails"
                                            >
                                                <div className="text-sm font-medium text-purple-900">Archive</div>
                                                <div className="text-2xl font-bold text-purple-600">{emailCounts.archive}</div>
                                            </div>
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    currentFilter === 'trash' 
                                                        ? 'bg-red-100 border-red-300 shadow-md' 
                                                        : 'bg-red-50 hover:bg-red-100'
                                                }`}
                                                onClick={() => handleFilterChange('trash')}
                                                title="Click to view Trash emails"
                                            >
                                                <div className="text-sm font-medium text-red-900">Trash</div>
                                                <div className="text-2xl font-bold text-red-600">{emailCounts.trash}</div>
                                            </div>
                                            <div 
                                                className={`p-3 rounded-lg border cursor-pointer transition-colors duration-200 hover:shadow-md ${
                                                    Object.keys(labelDefinitions).includes(currentFilter)
                                                        ? 'bg-gray-100 border-gray-300 shadow-md' 
                                                        : 'bg-gray-50 hover:bg-gray-100'
                                                }`}
                                                onClick={() => {
                                                    // Show all labeled emails by switching to a label view
                                                    const firstLabel = Object.keys(emailCounts.labels).find(label => emailCounts.labels[label] > 0);
                                                    if (firstLabel) {
                                                        handleFilterChange(firstLabel);
                                                    }
                                                }}
                                                title="Click to view Labeled emails"
                                            >
                                                <div className="text-sm font-medium text-gray-900">Labels</div>
                                                <div className="text-2xl font-bold text-gray-600">
                                                    {Object.values(emailCounts.labels).reduce((sum, count) => sum + count, 0)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {isLoading ? (
                                        <div className="flex h-40 items-center justify-center">
                                            <p className="text-muted-foreground">Loading email history...</p>
                                        </div>
                                    ) : allEmails.length === 0 ? (
                                        <div className="flex h-40 items-center justify-center">
                                            <div className="text-center">
                                                <Clock className="text-muted-foreground/50 mx-auto mb-4 h-12 w-12" />
                                                <h3 className="mb-2 text-lg font-medium">No email history</h3>
                                                <p className="text-muted-foreground text-sm">
                                                    {searchQuery ? 'Try adjusting your search' : 'No emails found in history'}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {/* Inbox Emails */}
                                            {allEmails.filter(email => {
                                                const state = emailStates[email.id] || {};
                                                const isArchived = email.archived || state.archived;
                                                const isDeleted = email.deleted || state.deleted;
                                                return !isArchived && !isDeleted;
                                            }).length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                        <h3 className="font-semibold text-blue-900">Inbox Emails</h3>
                                                        <span className="text-sm text-muted-foreground">
                                                            ({allEmails.filter(email => {
                                                                const state = emailStates[email.id] || {};
                                                                const isArchived = email.archived || state.archived;
                                                                const isDeleted = email.deleted || state.deleted;
                                                                return !isArchived && !isDeleted;
                                                            }).length})
                                                        </span>
                                                    </div>
                                                    <EmailList
                                                        emails={allEmails.filter(email => {
                                                            const state = emailStates[email.id] || {};
                                                            const isArchived = email.archived || state.archived;
                                                            const isDeleted = email.deleted || state.deleted;
                                                            return !isArchived && !isDeleted;
                                                        })}
                                                        labelColors={labelColors}
                                                        selectedEmailId={selectedEmailId}
                                                        onEmailSelect={handleEmailSelect}
                                                        onStarToggle={handleStarToggle}
                                                        onArchive={handleArchive}
                                                        onDelete={handleDelete}
                                                        onPermanentDelete={handlePermanentDelete}
                                                        onMarkAsRead={handleMarkAsRead}
                                                        onSnooze={handleSnooze}
                                                        onRetrySend={handleRetrySend}
                                                        tasks={tasks}
                                                        isLoadingTasks={isLoadingTasks}
                                                        onLinkTask={handleLinkTask}
                                                        onUnlinkTask={handleUnlinkTask}
                                                    />
                                                </div>
                                            )}

                                            {/* Sent Emails */}
                                            {allEmails.filter(email => {
                                                const state = emailStates[email.id] || {};
                                                const isDeleted = email.deleted || state.deleted;
                                                return email.sender === (window as any)?.user?.email && !isDeleted;
                                            }).length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                        <h3 className="font-semibold text-green-900">Sent Emails</h3>
                                                        <span className="text-sm text-muted-foreground">
                                                            ({allEmails.filter(email => {
                                                                const state = emailStates[email.id] || {};
                                                                const isDeleted = email.deleted || state.deleted;
                                                                return email.sender === (window as any)?.user?.email && !isDeleted;
                                                            }).length})
                                                        </span>
                                                    </div>
                                                    <EmailList
                                                        emails={allEmails.filter(email => {
                                                            const state = emailStates[email.id] || {};
                                                            const isDeleted = email.deleted || state.deleted;
                                                            return email.sender === (window as any)?.user?.email && !isDeleted;
                                                        })}
                                                        labelColors={labelColors}
                                                        selectedEmailId={selectedEmailId}
                                                        onEmailSelect={handleEmailSelect}
                                                        onStarToggle={handleStarToggle}
                                                        onArchive={handleArchive}
                                                        onDelete={handleDelete}
                                                        onPermanentDelete={handlePermanentDelete}
                                                        onMarkAsRead={handleMarkAsRead}
                                                        onSnooze={handleSnooze}
                                                        onRetrySend={handleRetrySend}
                                                        tasks={tasks}
                                                        isLoadingTasks={isLoadingTasks}
                                                        onLinkTask={handleLinkTask}
                                                        onUnlinkTask={handleUnlinkTask}
                                                    />
                                                </div>
                                            )}

                                            {/* Starred Emails */}
                                            {allEmails.filter(email => {
                                                const state = emailStates[email.id] || {};
                                                const isStarred = email.starred || state.starred;
                                                const isDeleted = email.deleted || state.deleted;
                                                return isStarred && !isDeleted;
                                            }).length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                                        <h3 className="font-semibold text-yellow-900">Starred Emails</h3>
                                                        <span className="text-sm text-muted-foreground">
                                                            ({allEmails.filter(email => {
                                                                const state = emailStates[email.id] || {};
                                                                const isStarred = email.starred || state.starred;
                                                                const isDeleted = email.deleted || state.deleted;
                                                                return isStarred && !isDeleted;
                                                            }).length})
                                                        </span>
                                                    </div>
                                                    <EmailList
                                                        emails={allEmails.filter(email => {
                                                            const state = emailStates[email.id] || {};
                                                            const isStarred = email.starred || state.starred;
                                                            const isDeleted = email.deleted || state.deleted;
                                                            return isStarred && !isDeleted;
                                                        })}
                                                        labelColors={labelColors}
                                                        selectedEmailId={selectedEmailId}
                                                        onEmailSelect={handleEmailSelect}
                                                        onStarToggle={handleStarToggle}
                                                        onArchive={handleArchive}
                                                        onDelete={handleDelete}
                                                        onPermanentDelete={handlePermanentDelete}
                                                        onMarkAsRead={handleMarkAsRead}
                                                        onSnooze={handleSnooze}
                                                        onRetrySend={handleRetrySend}
                                                        tasks={tasks}
                                                        isLoadingTasks={isLoadingTasks}
                                                        onLinkTask={handleLinkTask}
                                                        onUnlinkTask={handleUnlinkTask}
                                                    />
                                                </div>
                                            )}

                                            {/* Archived Emails */}
                                            {allEmails.filter(email => {
                                                const state = emailStates[email.id] || {};
                                                const isArchived = email.archived || state.archived;
                                                const isDeleted = email.deleted || state.deleted;
                                                return isArchived && !isDeleted;
                                            }).length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                                        <h3 className="font-semibold text-purple-900">Archived Emails</h3>
                                                        <span className="text-sm text-muted-foreground">
                                                            ({allEmails.filter(email => {
                                                                const state = emailStates[email.id] || {};
                                                                const isArchived = email.archived || state.archived;
                                                                const isDeleted = email.deleted || state.deleted;
                                                                return isArchived && !isDeleted;
                                                            }).length})
                                                        </span>
                                                    </div>
                                                    <EmailList
                                                        emails={allEmails.filter(email => {
                                                            const state = emailStates[email.id] || {};
                                                            const isArchived = email.archived || state.archived;
                                                            const isDeleted = email.deleted || state.deleted;
                                                            return isArchived && !isDeleted;
                                                        })}
                                                        labelColors={labelColors}
                                                        selectedEmailId={selectedEmailId}
                                                        onEmailSelect={handleEmailSelect}
                                                        onStarToggle={handleStarToggle}
                                                        onArchive={handleArchive}
                                                        onDelete={handleDelete}
                                                        onPermanentDelete={handlePermanentDelete}
                                                        onMarkAsRead={handleMarkAsRead}
                                                        onSnooze={handleSnooze}
                                                        onRetrySend={handleRetrySend}
                                                        tasks={tasks}
                                                        isLoadingTasks={isLoadingTasks}
                                                        onLinkTask={handleLinkTask}
                                                        onUnlinkTask={handleUnlinkTask}
                                                    />
                                                </div>
                                            )}

                                            {/* Trash Emails */}
                                            {allEmails.filter(email => {
                                                const state = emailStates[email.id] || {};
                                                return email.deleted || state.deleted;
                                            }).length > 0 && (
                                                <div>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                        <h3 className="font-semibold text-red-900">Trash Emails</h3>
                                                        <span className="text-sm text-muted-foreground">
                                                            ({allEmails.filter(email => {
                                                                const state = emailStates[email.id] || {};
                                                                return email.deleted || state.deleted;
                                                            }).length})
                                                        </span>
                                                    </div>
                                                    <EmailList
                                                        emails={allEmails.filter(email => {
                                                            const state = emailStates[email.id] || {};
                                                            return email.deleted || state.deleted;
                                                        })}
                                                        labelColors={labelColors}
                                                        selectedEmailId={selectedEmailId}
                                                        onEmailSelect={handleEmailSelect}
                                                        onStarToggle={handleStarToggle}
                                                        onArchive={handleArchive}
                                                        onDelete={handleDelete}
                                                        onPermanentDelete={handlePermanentDelete}
                                                        onMarkAsRead={handleMarkAsRead}
                                                        onSnooze={handleSnooze}
                                                        onRetrySend={handleRetrySend}
                                                        tasks={tasks}
                                                        isLoadingTasks={isLoadingTasks}
                                                        onLinkTask={handleLinkTask}
                                                        onUnlinkTask={handleUnlinkTask}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        )}
                    </Card>
                </div>
            </div>

            {/* Permanent Delete Confirmation Modal */}
            {showPermanentDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                            <h2 className="text-lg font-semibold">Confirm Permanent Delete</h2>
                        </div>
                        
                        <p className="text-gray-600 mb-4">
                            Are you sure you want to permanently delete this email? This action cannot be undone and will remove the email from the database completely.
                        </p>
                        
                        {emailToPermanentDelete && (
                            <div className="bg-gray-50 p-4 rounded-lg border mb-4">
                                <div className="font-medium text-sm text-gray-900 mb-1">Email Details:</div>
                                <div className="text-sm text-gray-700">
                                    <div><strong>From:</strong> {emailToPermanentDelete.sender}</div>
                                    <div><strong>Subject:</strong> {emailToPermanentDelete.subject}</div>
                                    <div><strong>Date:</strong> {emailToPermanentDelete.date}</div>
                                </div>
                            </div>
                        )}
                        
                        <div className="flex gap-2 justify-end">
                            <Button 
                                variant="outline" 
                                onClick={cancelPermanentDelete}
                                disabled={isPermanentlyDeleting}
                            >
                                Cancel
                            </Button>
                            <Button 
                                variant="destructive" 
                                onClick={confirmPermanentDelete}
                                disabled={isPermanentlyDeleting}
                                className="gap-2"
                            >
                                {isPermanentlyDeleting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4" />
                                        Yes, Delete Permanently
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

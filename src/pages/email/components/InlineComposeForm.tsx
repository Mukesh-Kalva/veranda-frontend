import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Link2, Paperclip, X, Plus, Search, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

// Configure axios defaults
axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['X-CSRF-TOKEN'] = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

interface InlineComposeFormProps {
    onClose: () => void;
    onEmailSent?: () => void;
}

interface Attachment {
    id: string;
    name: string;
    size: string;
    file: File;
}

interface Link {
    id: string;
    url: string;
    text: string;
}

// Available email labels
const availableLabels = [
    'Lead',
    'Existing Client',
    'Materials',
    'Design',
    'Invoice',
    'Kitchen',
    'Payment'
];

// Task-related state and functions will be added dynamically

// Allowed file types
const allowedFileTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
];

// Task interface for dropdown
interface Task {
    id: number;
    title: string;
    project: string;
    project_id?: number; // Add project_id for backend compatibility
    status: string;
    priority: string;
}

// New task interface for creation
interface NewTask {
    title: string;
    description: string;
    project_id: number;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Completed Tasks' | 'Archive Tasks';
    start_date: string;
    due_date: string;
}

export function InlineComposeForm({ onClose, onEmailSent }: InlineComposeFormProps) {
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [links, setLinks] = useState<Link[]>([]);
    const [selectedLabel, setSelectedLabel] = useState<string>('');
    const [selectedTask, setSelectedTask] = useState<string>('');
    const [recipient, setRecipient] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
    const [newLinkUrl, setNewLinkUrl] = useState('');
    const [newLinkText, setNewLinkText] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Task-related state
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoadingTasks, setIsLoadingTasks] = useState(false);
    const [taskSearchQuery, setTaskSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
    
    // New task creation state
    const [isCreateTaskDialogOpen, setIsCreateTaskDialogOpen] = useState(false);
    const [isCreatingTask, setIsCreatingTask] = useState(false);
    const [newTask, setNewTask] = useState<NewTask>({
        title: '',
        description: '',
        project_id: 0,
        priority: 'Medium',
        status: 'Open Tasks',
        start_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    
    // Projects for new task creation
    const [projects, setProjects] = useState<Array<{id: number, title: string}>>([]);
    const [isLoadingProjects, setIsLoadingProjects] = useState(false);

    // Enhanced search functionality with debouncing
    const debouncedSearch = useCallback((query: string) => {
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        const timeout = setTimeout(() => {
            setIsSearching(true);
            // Simulate search delay for better UX
            setTimeout(() => {
                setIsSearching(false);
            }, 300);
        }, 300);
        
        setSearchTimeout(timeout);
    }, [searchTimeout]);

    // Handle search input change
    const handleSearchChange = (query: string) => {
        setTaskSearchQuery(query);
        debouncedSearch(query);
    };

    // Filtered tasks based on search query with improved logic
    const filteredTasks = tasks.filter(task => {
        if (!taskSearchQuery.trim()) return true; // Show all tasks if no search query
        
        const searchTerm = taskSearchQuery.toLowerCase().trim();
        const title = (task.title || '').toLowerCase();
        const project = (task.project || '').toLowerCase();
        const status = (task.status || '').toLowerCase();
        const priority = (task.priority || '').toLowerCase();
        
        // Check if any field contains the search term
        return title.includes(searchTerm) || 
               project.includes(searchTerm) || 
               status.includes(searchTerm) ||
               priority.includes(searchTerm);
    });

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleAttachFile = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        Array.from(files).forEach(file => {
            // Check if file type is allowed
            if (!allowedFileTypes.includes(file.type)) {
                toast.error('File type not allowed. Please upload PDF, images, or office documents.');
                return;
            }

            // Check if file size is less than 10MB
            if (file.size > 10 * 1024 * 1024) {
                toast.error('File size should be less than 10MB');
                return;
            }

            const newAttachment: Attachment = {
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: formatFileSize(file.size),
                file: file
            };

            setAttachments(prev => [...prev, newAttachment]);
        });

        // Reset file input
        event.target.value = '';
    };

    const handleRemoveAttachment = (id: string) => {
        setAttachments(prev => prev.filter(attachment => attachment.id !== id));
    };

    const handleInsertLink = () => {
        setIsLinkDialogOpen(true);
    };

    const handleAddLink = () => {
        if (!newLinkUrl.trim() || !newLinkText.trim()) {
            toast.error('Please enter both URL and link text');
            return;
        }

        // Validate URL format
        try {
            new URL(newLinkUrl);
        } catch {
            toast.error('Please enter a valid URL');
            return;
        }

        const newLink: Link = {
            id: Math.random().toString(36).substr(2, 9),
            url: newLinkUrl,
            text: newLinkText
        };

        setLinks(prev => [...prev, newLink]);
        setNewLinkUrl('');
        setNewLinkText('');
        setIsLinkDialogOpen(false);
        toast.success('Link added successfully');
    };

    // Fetch tasks for dropdown with search capability
    const fetchTasks = async (searchQuery?: string) => {
        try {
            setIsLoadingTasks(true);
            console.log('Fetching tasks from /api/tasks/dropdown...');
            
            let url = '/api/tasks/dropdown';
            if (searchQuery && searchQuery.trim()) {
                url += `?search=${encodeURIComponent(searchQuery.trim())}`;
            }
            
            const response = await axios.get(url);
            console.log('Tasks response:', response.data);
            
            if (response.data.success) {
                console.log('Setting tasks:', response.data.data);
                setTasks(response.data.data);
            } else {
                console.error('Failed to load tasks:', response.data);
                toast.error('Failed to load tasks');
            }
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            toast.error('Failed to load tasks');
        } finally {
            setIsLoadingTasks(false);
        }
    };

    // Fetch projects for new task creation
    const fetchProjects = async () => {
        try {
            setIsLoadingProjects(true);
            const response = await axios.get('/api/projects');
            
            if (response.data.success) {
                setProjects(response.data.projects);
            } else {
                toast.error('Failed to load projects');
            }
        } catch (error) {
            console.error('Failed to fetch projects:', error);
            toast.error('Failed to load projects');
        } finally {
            setIsLoadingProjects(false);
        }
    };

    const handleTaskSelect = (taskId: string) => {
        setSelectedTask(taskId);
        const task = tasks.find(t => t.id === parseInt(taskId));
        if (task) {
            const taskLink: Link = {
                id: `task-${taskId}`,
                url: `/tasks/${taskId}`,
                text: task.title
            };
            
            // Check if this task link already exists
            const existingLink = links.find(link => link.id === `task-${taskId}`);
            if (!existingLink) {
                setLinks(prev => [...prev, taskLink]);
            }
        }
    };

    // Create new task
    const handleCreateTask = async () => {
        if (!newTask.title.trim() || !newTask.description.trim() || newTask.project_id === 0) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            setIsCreatingTask(true);
            console.log('Creating task with data:', newTask);
            
            const response = await axios.post('/api/tasks', newTask);
            console.log('Task creation response:', response.data);
            
            if (response.data.success) {
                toast.success('Task created successfully!');
                setIsCreateTaskDialogOpen(false);
                
                // Reset form
                setNewTask({
                    title: '',
                    description: '',
                    project_id: 0,
                    priority: 'Medium',
                    status: 'Open Tasks',
                    start_date: new Date().toISOString().split('T')[0],
                    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                });
                
                // Refresh tasks list and wait for it to complete
                console.log('Refreshing tasks list...');
                await fetchTasks();
                console.log('Tasks list refreshed');
                
                // Auto-select the newly created task
                const newTaskId = response.data.data.id;
                console.log('Auto-selecting new task with ID:', newTaskId);
                
                // Set the selected task and force a re-render
                setSelectedTask(newTaskId.toString());
                
                // Verify the task is in the list and selected
                setTimeout(() => {
                    console.log('Current selected task:', newTaskId.toString());
                    console.log('Available tasks after creation:', tasks);
                    
                    // Double-check if the task is in the list
                    const createdTask = tasks.find(t => t.id === newTaskId);
                    if (createdTask) {
                        console.log('Created task found in list:', createdTask);
                    } else {
                        console.log('Created task not found in list yet, refreshing again...');
                        fetchTasks();
                    }
                }, 200);
                
            } else {
                toast.error('Failed to create task');
            }
        } catch (error) {
            console.error('Failed to create task:', error);
            toast.error('Failed to create task');
        } finally {
            setIsCreatingTask(false);
        }
    };

    const handleRemoveLink = (id: string) => {
        setLinks(prev => prev.filter(link => link.id !== id));
    };

    const formatMessageWithLinks = (originalMessage: string): string => {
        let formattedMessage = originalMessage;
        
        // Add links to the message
        links.forEach(link => {
            const linkMarkdown = `[${link.text}](${link.url})`;
            // Add links at the end of the message
            formattedMessage += `\n\n${linkMarkdown}`;
        });

        return formattedMessage;
    };

    // Enhanced search with API call
    const performSearch = async (query: string) => {
        if (query.trim().length >= 2) { // Only search if query has 2+ characters
            await fetchTasks(query);
        } else if (query.trim().length === 0) {
            // If search is cleared, fetch all tasks
            await fetchTasks();
        }
    };

    // Update search handler to use API search
    const handleSearchChangeWithAPI = (query: string) => {
        setTaskSearchQuery(query);
        
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        const timeout = setTimeout(() => {
            performSearch(query);
        }, 500); // Increased debounce time for API calls
        
        setSearchTimeout(timeout);
    };

    // Fetch data when component mounts
    useEffect(() => {
        fetchTasks();
        fetchProjects();
    }, []);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
        };
    }, [searchTimeout]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!recipient || !subject || !message) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSending(true);

        try {
            const formData = new FormData();
            formData.append('recipient', recipient);
            formData.append('subject', subject);
            
            // Format message with links
            const messageWithLinks = formatMessageWithLinks(message);
            formData.append('message', messageWithLinks);
            
            if (selectedLabel) {
                formData.append('label', selectedLabel);
            }

            // Add task and project information
            if (selectedTask) {
                formData.append('task_id', selectedTask);
                // Get the project_id from the selected task
                const selectedTaskData = tasks.find(t => t.id === parseInt(selectedTask));
                if (selectedTaskData) {
                    // Since backend returns project as string, we need to find project by name
                    // For now, we'll just send the task_id and let backend handle project_id
                    // The backend can extract project_id from the task relationship
                }
            }

            // Add links data
            if (links.length > 0) {
                formData.append('links', JSON.stringify(links));
            }

            // Add attachments
            attachments.forEach(attachment => {
                formData.append('attachments[]', attachment.file);
            });

            const response = await axios.post('/api/emails/send', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                withCredentials: true
            });

            // Handle response based on SMTP success
            if (response.data.smtp_success) {
                toast.success('Email sent successfully');
            } else {
                toast.success('Email saved successfully', {
                    description: 'Email was saved to database but SMTP delivery failed. You can retry sending later.'
                });
            }
            
            onEmailSent?.();
            onClose();
        } catch (error) {
            console.error('Failed to send email:', error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                toast.error('Please log in to send emails');
            } else {
                toast.error('Failed to send email. Please try again.');
            }
        } finally {
            setIsSending(false);
        }
    };

    return (
        <>
        <div className="border-b pb-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Compose Email</h2>
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                    <X className="h-4 w-4" />
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="recipient">To</Label>
                    <Input 
                        id="recipient" 
                        placeholder="recipient@example.com" 
                        className="w-full"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        required 
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input 
                        id="subject" 
                        placeholder="Enter subject" 
                        className="w-full"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required 
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="label">Label</Label>
                    <Select value={selectedLabel} onValueChange={setSelectedLabel}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a label..." />
                        </SelectTrigger>
                        <SelectContent>
                            {availableLabels.map((label) => (
                                <SelectItem key={label} value={label}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea 
                        id="message" 
                        placeholder="Write your message..." 
                        className="min-h-[200px] w-full"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required 
                    />
                </div>

                {/* Hidden file input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                    multiple
                    accept={allowedFileTypes.join(',')}
                />

                {/* Attachments section */}
                {attachments.length > 0 && (
                    <div className="space-y-2">
                        <Label>Attachments</Label>
                        <div className="space-y-2">
                            {attachments.map((attachment) => (
                                <div key={attachment.id} className="flex items-center justify-between rounded-md border p-2">
                                    <div className="flex items-center gap-2">
                                        <Paperclip className="h-4 w-4" />
                                        <span>{attachment.name}</span>
                                        <span className="text-muted-foreground text-sm">{attachment.size}</span>
                                    </div>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8"
                                        onClick={() => handleRemoveAttachment(attachment.id)}
                                        type="button"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Links section */}
                {(links.length > 0 || selectedTask) && (
                    <div className="space-y-2">
                        <Label>Links</Label>
                        <div className="space-y-2">
                            {links.map((link) => (
                                <div key={link.id} className="flex items-center justify-between rounded-md border p-2">
                                    <div className="flex items-center gap-2">
                                        <Link2 className="h-4 w-4" />
                                        <div className="flex flex-col">
                                            <span className="font-medium">{link.text}</span>
                                            <span className="text-muted-foreground text-sm">{link.url}</span>
                                        </div>
                                    </div>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8"
                                        onClick={() => handleRemoveLink(link.id)}
                                        type="button"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <Label htmlFor="link-task">Link to Task (Optional)</Label>
                        <div className="space-y-3">
                            {/* Enhanced Search Input */}
                            <div className="relative">
                                <Input
                                    placeholder="Search tasks by title, project, status, or priority..."
                                    className="w-full pr-10"
                                    value={taskSearchQuery}
                                    onChange={(e) => handleSearchChangeWithAPI(e.target.value)}
                                />
                                <div className="absolute right-2 top-2.5 flex items-center">
                                    {isSearching ? (
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    ) : (
                                        <Search className="h-4 w-4 text-muted-foreground" />
                                    )}
                                </div>
                            </div>
                            
                            {/* Enhanced Task Dropdown */}
                            <div className="flex gap-2">
                    <Select value={selectedTask} onValueChange={handleTaskSelect}>
                                    <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Select a task..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                                        {isLoadingTasks ? (
                                            <div className="px-2 py-1.5 text-sm text-muted-foreground flex items-center gap-2">
                                                <Loader2 className="h-3 w-3 animate-spin" />
                                                Loading tasks...
                                            </div>
                                        ) : filteredTasks.length === 0 ? (
                                            <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                                {taskSearchQuery ? (
                                                    <div className="text-center">
                                                        <p>No tasks found matching "{taskSearchQuery}"</p>
                                                        <p className="text-xs mt-1">Try different keywords or create a new task</p>
                                                    </div>
                                                ) : (
                                                    'No tasks available'
                                                )}
                                            </div>
                                        ) : (
                                            <>
                                                {taskSearchQuery && (
                                                    <div className="px-2 py-1.5 text-xs text-muted-foreground border-b">
                                                        Found {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} matching "{taskSearchQuery}"
                                                    </div>
                                                )}
                                                {filteredTasks.map((task) => (
                                                    <SelectItem key={task.id} value={task.id.toString()}>
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">{task.title || 'Untitled Task'}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {task.project || 'No Project'} • {task.status || 'No Status'} • {task.priority || 'No Priority'}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </>
                                        )}
                        </SelectContent>
                    </Select>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setIsCreateTaskDialogOpen(true)}
                                    title="Create New Task"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                </div>

                <div className="flex justify-between">
                    <div className="flex gap-2">
                        <Button variant="outline" className="gap-2" onClick={handleAttachFile} type="button">
                            <Paperclip className="h-4 w-4" />
                            Attach File
                        </Button>
                        
                        <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="gap-2" type="button">
                                    <Link2 className="h-4 w-4" />
                                    Insert Link
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Insert Link</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="link-text">Link Text</Label>
                                        <Input
                                            id="link-text"
                                            placeholder="Enter link text..."
                                            value={newLinkText}
                                            onChange={(e) => setNewLinkText(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="link-url">URL</Label>
                                        <Input
                                            id="link-url"
                                            placeholder="https://example.com"
                                            value={newLinkUrl}
                                            onChange={(e) => setNewLinkUrl(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button 
                                            variant="outline" 
                                            onClick={() => setIsLinkDialogOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button onClick={handleAddLink}>
                                            Add Link
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose} type="button">
                            Discard
                        </Button>
                        <Button type="submit" disabled={isSending}>
                            {isSending ? 'Sending...' : 'Send Email'}
                        </Button>
                    </div>
                </div>
            </form>
        </div>

        {/* Create New Task Dialog */}
        <Dialog open={isCreateTaskDialogOpen} onOpenChange={setIsCreateTaskDialogOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Create New Task</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="task-title">Task Title *</Label>
                            <Input
                                id="task-title"
                                placeholder="Enter task title..."
                                value={newTask.title}
                                onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="task-project">Project *</Label>
                            <Select value={newTask.project_id.toString()} onValueChange={(value) => setNewTask(prev => ({ ...prev, project_id: parseInt(value) }))}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select project..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {isLoadingProjects ? (
                                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                            Loading projects...
                                        </div>
                                    ) : projects.length === 0 ? (
                                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                            No projects available
                                        </div>
                                    ) : (
                                        projects.map((project) => (
                                            <SelectItem key={project.id} value={project.id.toString()}>
                                                {project.title}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="task-description">Description *</Label>
                        <Textarea
                            id="task-description"
                            placeholder="Enter task description..."
                            value={newTask.description}
                            onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                            rows={3}
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="task-priority">Priority</Label>
                            <Select value={newTask.priority} onValueChange={(value: any) => setNewTask(prev => ({ ...prev, priority: value }))}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Low">Low</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="task-status">Status</Label>
                            <Select value={newTask.status} onValueChange={(value: any) => setNewTask(prev => ({ ...prev, status: value }))}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Open Tasks">Open</SelectItem>
                                    <SelectItem value="Active Tasks">Active</SelectItem>
                                    <SelectItem value="Completed Tasks">Completed</SelectItem>
                                    <SelectItem value="Archive Tasks">Archive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="task-start-date">Start Date</Label>
                            <Input
                                id="task-start-date"
                                type="date"
                                value={newTask.start_date}
                                onChange={(e) => setNewTask(prev => ({ ...prev, start_date: e.target.value }))}
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="task-due-date">Due Date</Label>
                            <Input
                                id="task-due-date"
                                type="date"
                                value={newTask.due_date}
                                onChange={(e) => setNewTask(prev => ({ ...prev, due_date: e.target.value }))}
                            />
                        </div>
                    </div>
                </div>
                
                <div className="flex justify-end gap-2">
                    <Button
                        variant="outline"
                        onClick={() => setIsCreateTaskDialogOpen(false)}
                        disabled={isCreatingTask}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreateTask}
                        disabled={isCreatingTask}
                        className="gap-2"
                    >
                        {isCreatingTask ? 'Creating...' : 'Create Task'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
        </>
    );
}

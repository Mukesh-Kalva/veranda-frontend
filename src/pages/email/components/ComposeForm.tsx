import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Link2, Paperclip, Search, Plus, Loader2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

interface ComposeFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface Attachment {
    id: string;
    name: string;
    size: string;
}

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

export function ComposeForm({ open, onOpenChange }: ComposeFormProps) {
    const [attachments, setAttachments] = useState<Attachment[]>([{ id: '1', name: 'document-3.pdf', size: '(1.2 MB)' }]);
    const [selectedTask, setSelectedTask] = useState<string>('');
    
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

    const handleAttachFile = () => {
        // This would normally open a file picker
        console.log('Attach file clicked');
    };

    const handleInsertLink = () => {
        // This would normally show a link insertion dialog
        console.log('Insert link clicked');
    };

    // Fetch data when component mounts
    useEffect(() => {
        if (open) {
            fetchTasks();
            fetchProjects();
        }
    }, [open]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
        };
    }, [searchTimeout]);

    return (
        <>
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Compose Email</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="recipient">To</Label>
                        <Input id="recipient" placeholder="recipient@example.com" className="w-full" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input id="subject" placeholder="Enter subject" className="w-full" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" placeholder="Write your message..." className="min-h-[200px] w-full" />
                    </div>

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
                                
                                {/* Task Dropdown */}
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

                        <div className="space-y-2">
                            <Label>Attachments</Label>
                            <div className="space-y-2">
                                {attachments.map((attachment) => (
                                    <div key={attachment.id} className="flex items-center justify-between rounded-lg border p-3">
                                        <div className="flex items-center gap-2">
                                            <Paperclip className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm font-medium">{attachment.name}</span>
                                            <span className="text-sm text-muted-foreground">{attachment.size}</span>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setAttachments(prev => prev.filter(a => a.id !== attachment.id))}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleAttachFile}
                                    className="w-full"
                                >
                                    <Paperclip className="mr-2 h-4 w-4" />
                                    Attach File
                                </Button>
                            </div>
                        </div>

                    <div className="space-y-2">
                            <Label>Quick Actions</Label>
                        <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleInsertLink}
                                    className="gap-2"
                                >
                                <Link2 className="h-4 w-4" />
                                Insert Link
                            </Button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => onOpenChange(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Send Email</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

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

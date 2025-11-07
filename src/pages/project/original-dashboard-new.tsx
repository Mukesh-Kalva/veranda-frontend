import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Plus, Upload, Settings, Flag, Filter, MoreVertical, Heart, MessageCircle, ChevronDown, ChevronRight, LayoutDashboard } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Project {
    id: number;
    title: string;
    status: 'Unqualified' | 'Under Progress' | 'Win' | 'Lost' | 'Archived';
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
    customRequests?: string;
    customFields?: Array<{ label: string; value: string }>;
    clientCustomFields?: Array<{ label: string; value: string }>;
    tasks: Array<{
        id: number;
        title: string;
        status: string;
        assignee?: string;
    }>;
    addedCustomFields?: Array<{ label: string; value: string }>;
}

interface Activity {
    id: number;
    type: 'email' | 'completion' | 'update' | 'schedule';
    title: string;
    user: string;
    task?: string;
    timestamp: string;
}

// Mock data for demonstration
const mockProjects: Project[] = [
    {
        id: 1,
        title: 'Modern Hamptons Kitchen',
        status: 'Under Progress',
        client: {
            name: 'John Smith',
            email: 'john.smith@example.com',
            phone: '+61 432 123 456',
            address: '123 Main St, Sydney NSW',
        },
        description: 'Modern Hamptons style kitchen renovation with custom cabinetry, stone countertops, and high-end appliances.',
        type: 'Kitchen Remodel',
        startDate: '2023-04-15',
        endDate: '2023-06-30',
        customRequests: 'White shaker cabinets, marble countertops, and brass fixtures. Wants a large island with seating for 4.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Email' }],
        tasks: [
            { id: 1, title: 'Site measurement', status: 'Completed', assignee: 'Jane Smith' },
            { id: 2, title: 'Initial client consultation', status: 'Completed', assignee: 'John Doe' },
            { id: 3, title: 'Prepare quote', status: 'In Progress', assignee: 'John Smith' },
        ],
    },
    {
        id: 2,
        title: 'Contemporary Bathroom Renovation',
        status: 'Win',
        client: {
            name: 'Sarah Johnson',
            email: 'sarah.j@example.com',
            phone: '+61 456 789 012',
            address: '456 Oak Ave, Melbourne VIC',
        },
        description: 'Complete bathroom renovation with modern fixtures, walk-in shower, and custom vanity.',
        type: 'Bathroom Renovation',
        startDate: '2023-05-01',
        endDate: '2023-07-15',
        customRequests: 'Large walk-in shower with rainfall head, double vanity, and heated towel rail.',
        customFields: [{ label: 'Budget Range', value: '$25,000 - $35,000' }],
        clientCustomFields: [{ label: 'Timeline Preference', value: 'Flexible' }],
        tasks: [
            { id: 4, title: 'Design consultation', status: 'Completed', assignee: 'Mike Wilson' },
            { id: 5, title: 'Material selection', status: 'Completed', assignee: 'Sarah Johnson' },
            { id: 6, title: 'Construction planning', status: 'In Progress', assignee: 'Mike Wilson' },
        ],
    },
];

const mockActivities: Activity[] = [
    {
        id: 1,
        type: 'email',
        title: 'Sent quote confirmation email',
        user: 'Jane Smith',
        task: 'Site measurement',
        timestamp: '28/4/2023, 10:30:00 am',
    },
    {
        id: 2,
        type: 'completion',
        title: 'Completed initial consultation',
        user: 'John Doe',
        task: 'Initial client consultation',
        timestamp: '30/4/2023, 3:45:00 pm',
    },
];

const mockFiles = [
    { name: 'Project_Quote.pdf', size: '2.3 MB', date: '2023-04-28', folder: 'Documents', tasks: 'Site measurement' },
    { name: 'Site_Photos.zip', size: '15.7 MB', date: '2023-04-29', folder: 'Photos', tasks: 'Site measurement' },
];

// Helper function to generate breadcrumbs
function generateBreadcrumbs(project: Project): BreadcrumbItem[] {
    return [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Projects',
            href: '/projects',
        },
        {
            title: project.title,
            href: `/projects/${project.id}`,
        },
    ];
}

export default function ProjectDashboard() {
    const [selectedProject, setSelectedProject] = useState<Project | null>(mockProjects[0]);
    const [isKanbanView, setIsKanbanView] = useState(false);
    
    // Task filtering state
    const [taskSearch, setTaskSearch] = useState('');
    const [taskStatusFilter, setTaskStatusFilter] = useState('');
    const [isTaskFilterModalOpen, setIsTaskFilterModalOpen] = useState(false);
    const [taskFilterCriteria, setTaskFilterCriteria] = useState({
        search: '',
        status: '',
        assignee: '',
    });

    // File upload state
    const [uploadedFiles, setUploadedFiles] = useState<any[]>(mockFiles);

    const breadcrumbs = selectedProject ? generateBreadcrumbs(selectedProject) : [];

    // Filter tasks based on search and status
    const filteredTasks = selectedProject?.tasks.filter((task) => {
        const matchesSearch = taskSearch === '' || 
            task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
            (task.assignee && task.assignee.toLowerCase().includes(taskSearch.toLowerCase()));
        
        const matchesStatus = taskStatusFilter === '' || 
            task.status.toLowerCase() === taskStatusFilter.toLowerCase();
        
        return matchesSearch && matchesStatus;
    }) || [];

    if (!selectedProject) {
        return (
            <AppLayout>
                <div className="flex items-center justify-center h-64">
                    <p className="text-muted-foreground">No project selected</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${selectedProject.title} - Project Dashboard`} />
            <div className="space-y-8 p-5 bg-background">
                {/* Header */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">
                            {selectedProject.title}
                        </h1>
                        <p className="mt-1 text-muted-foreground">Project Dashboard</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge
                            variant="outline"
                            className={`${
                                selectedProject.status === 'Win'
                                    ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                                    : selectedProject.status === 'Under Progress'
                                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                                    : selectedProject.status === 'Lost'
                                    ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300'
                                    : 'bg-muted text-foreground'
                            }`}
                        >
                            {selectedProject.status}
                        </Badge>
                    </div>
                </div>

                {/* Main Content */}
                <Tabs defaultValue="details" className="space-y-6">
                    <TabsList className="mb-6">
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="tasks">Tasks</TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                        <TabsTrigger value="files">Files</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            <div className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Project Information</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Project Type</Label>
                                            <p className="text-sm text-foreground">{selectedProject.type}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                                            <p className="text-sm text-foreground">{selectedProject.startDate}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">End Date</Label>
                                            <p className="text-sm text-foreground">{selectedProject.endDate}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                                            <p className="text-sm text-foreground">{selectedProject.description}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Client Information</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Name</Label>
                                            <p className="text-sm text-foreground">{selectedProject.client.name}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Email</Label>
                                            <p className="text-sm text-foreground">{selectedProject.client.email}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Phone</Label>
                                            <p className="text-sm text-foreground">{selectedProject.client.phone}</p>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                                            <p className="text-sm text-foreground">{selectedProject.client.address}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="tasks" className="space-y-6">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Project Tasks</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Manage and track tasks for this project</p>
                            </div>
                        </div>
                        
                        {/* Controls row: search, filter, status, kanban */}
                        <div className="flex flex-col sm:flex-row gap-2 items-center mb-2">
                            <Input 
                                className="w-full sm:w-64" 
                                placeholder="search tasks" 
                                value={taskSearch}
                                onChange={(e) => setTaskSearch(e.target.value)}
                            />
                            <Button 
                                variant="outline" 
                                className="flex items-center gap-2 border-border bg-background text-foreground hover:bg-accent"
                                onClick={() => setIsTaskFilterModalOpen(true)}
                            >
                                <Filter className="h-4 w-4" />
                                Filter
                            </Button>
                            <select 
                                className="rounded border px-2 py-1 text-sm bg-background dark:bg-muted border-border text-foreground"
                                value={taskStatusFilter}
                                onChange={(e) => setTaskStatusFilter(e.target.value)}
                            >
                                <option value="">Status</option>
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Archived">Archived</option>
                            </select>
                            <Button
                                variant={isKanbanView ? 'default' : 'outline'}
                                className="flex items-center gap-2"
                                onClick={() => setIsKanbanView((v) => !v)}
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Kanban
                            </Button>
                        </div>
                        
                        <div className="rounded-lg border border-border">
                            <div className="grid grid-cols-4 gap-4 border-b border-border bg-muted p-4 font-medium text-foreground">
                                <div>Task</div>
                                <div>Status</div>
                                <div>Assignee</div>
                                <div>Actions</div>
                            </div>
                            <div className="divide-y divide-border">
                                {filteredTasks.map((task) => (
                                    <div key={task.id} className="grid grid-cols-4 gap-4 p-4">
                                        <div className="text-sm font-medium text-foreground">{task.title}</div>
                                        <div>
                                            <Badge
                                                variant="outline"
                                                className={`${
                                                    task.status === 'Completed'
                                                        ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                                                        : task.status === 'In Progress'
                                                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                                                        : 'bg-muted text-foreground'
                                                }`}
                                            >
                                                {task.status}
                                            </Badge>
                                        </div>
                                        <div className="text-sm text-foreground">{task.assignee || 'Unassigned'}</div>
                                        <div className="flex items-center space-x-2">
                                            <Button variant="ghost" size="sm" className="h-8 w-8 rounded-full p-0">
                                                <MessageSquare className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" className="h-8 w-8 rounded-full p-0">
                                                <Upload className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="activity" className="space-y-6">
                        <div>
                            <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Activity Feed</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Recent activities and updates for this project</p>
                        </div>
                        <div className="space-y-4">
                            {mockActivities.map((activity) => (
                                <div key={activity.id} className="flex items-start space-x-3">
                                    <div className="mt-1 text-blue-600">
                                        <MessageSquare className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <p className="text-sm font-medium text-foreground">{activity.title}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {activity.user} • {activity.timestamp}
                                        </p>
                                        {activity.task && (
                                            <p className="text-xs text-muted-foreground">Task: {activity.task}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="files" className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-medium text-foreground">Project Files</h3>
                            <Button className="flex items-center gap-2">
                                <Upload className="h-4 w-4" />
                                Upload Files
                            </Button>
                        </div>
                        <div className="rounded-lg border border-border">
                            <div className="grid grid-cols-5 gap-4 border-b border-border bg-muted p-4 font-medium text-foreground">
                                <div>Name</div>
                                <div>Size</div>
                                <div>Date</div>
                                <div>Folder</div>
                                <div>Task</div>
                            </div>
                            <ScrollArea className="h-64">
                                <div className="divide-y divide-border">
                                    {uploadedFiles.map((file, index) => (
                                        <div key={index} className="grid grid-cols-5 gap-4 p-4">
                                            <div className="text-sm font-medium text-foreground">{file.name}</div>
                                            <div className="text-sm text-muted-foreground">{file.size}</div>
                                            <div className="text-sm text-muted-foreground">{file.date}</div>
                                            <div className="text-sm text-muted-foreground">{file.folder}</div>
                                            <div className="text-sm text-muted-foreground">{file.tasks}</div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}

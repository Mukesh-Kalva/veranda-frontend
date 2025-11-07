import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Calendar, Edit, Eye, Grid, List, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import apiClient from '@/api/client';

interface Project {
    id: number;
    dbId?: number;
    title: string;
    name?: string;
    client: string;
    customerName?: string;
    type: string;
    projectType?: string;
    dueDate: string;
    due_date?: string;
    startDate?: string;
    progress: number;
    status: string;
    stage: string;
    teamSize: number;
    budget: string;
    assignee: string;
    assignTo?: string;
    tasks: number;
    completedTasks: number;
    priority: string;
    description?: string;
    address?: string;
    lastModified?: string;
    image?: string;
    customFields?: Array<{ label: string; value: string }>;
    addedCustomFields?: Array<{ label: string; value: string }>;
    member?: {
        id: number;
        name: string;
        email: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Projects',
        href: '/projects',
    },
];

export default function Projects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<string>('all');

    // Fetch projects from backend
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get('/project/list');
                if (response.data.success) {
                    setProjects(response.data.projects);
                } else {
                    setError('Failed to fetch projects');
                }
            } catch (err) {
                console.error('Error fetching projects:', err);
                setError('Failed to load projects from server');
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const handleDeleteProject = async (id: number) => {
        if (confirm('Are you sure you want to delete this project?')) {
            try {
                // Note: You'll need to add a delete endpoint to your backend
                // await axios.delete(`/project/${id}`);
                setProjects(projects.filter((p) => p.id !== id));
            } catch (err) {
                console.error('Error deleting project:', err);
                alert('Failed to delete project');
            }
        }
    };

    const handleSortByDueDate = () => {
        const sortedProjects = [...projects].sort((a, b) => {
            const dateA = new Date(a.dueDate || a.due_date || '').getTime();
            const dateB = new Date(b.dueDate || b.due_date || '').getTime();
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
        setProjects(sortedProjects);
        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    };

    const filteredProjects = projects.filter((project) => {
        const matchesSearch = (project.title || project.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (project.client || project.customerName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (project.assignee || project.assignTo || '').toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = selectedStatus === 'all' || (project.status || '').toLowerCase() === selectedStatus.toLowerCase();
        const matchesType = selectedType === 'all' || (project.type || project.projectType || '').toLowerCase() === selectedType.toLowerCase();
        
        return matchesSearch && matchesStatus && matchesType;
    });

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'completed':
                return 'bg-green-500/20 text-green-400 border border-green-500/30';
            case 'in progress':
                return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
            case 'pending':
                return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
            case 'planning':
                return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
            default:
                return 'bg-muted text-muted-foreground border border-border';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority.toLowerCase()) {
            case 'high':
                return 'bg-red-500/20 text-red-400 border border-red-500/30';
            case 'medium':
                return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
            case 'low':
                return 'bg-green-500/20 text-green-400 border border-green-500/30';
            default:
                return 'bg-muted text-muted-foreground border border-border';
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="space-y-8 p-5 bg-background">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-muted-foreground">Loading projects...</p>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (error) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="space-y-8 p-5 bg-background">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <p className="text-red-500 mb-2">{error}</p>
                            <Button onClick={() => window.location.reload()}>Retry</Button>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Design Studio Projects</h1>
                        <p className="mt-1 text-muted-foreground">Manage and track your veranda design projects</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                            {filteredProjects.length} of {projects.length} projects
                        </span>
                    </div>
                </div>

                {/* Controls: Search, Sort, and View Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <Input
                            placeholder="Search projects..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-64"
                        />
                        
                        {/* Status Filter */}
                        <select 
                            value={selectedStatus} 
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-32 px-3 py-2 border border-border rounded-md bg-background text-foreground"
                        >
                            <option value="all">All Status</option>
                            <option value="planning">Planning</option>
                            <option value="in progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="pending">Pending</option>
                        </select>

                        {/* Type Filter */}
                        <select 
                            value={selectedType} 
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="w-32 px-3 py-2 border border-border rounded-md bg-background text-foreground"
                        >
                            <option value="all">All Types</option>
                            <option value="residential">Residential</option>
                            <option value="commercial">Commercial</option>
                            <option value="renovation">Renovation</option>
                        </select>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleSortByDueDate}
                                variant="outline"
                                className="border-border bg-background text-foreground hover:bg-accent"
                            >
                                <Calendar className="mr-2 h-4 w-4" />
                                Sort by Due Date {sortOrder === 'asc' ? '↑' : '↓'}
                            </Button>
                            <Button
                                onClick={() => setViewMode('list')}
                                variant={viewMode === 'list' ? 'default' : 'outline'}
                                className={
                                    viewMode === 'list'
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'border-border bg-background text-foreground hover:bg-accent'
                                }
                            >
                                <List className="mr-2 h-4 w-4" />
                                List
                            </Button>
                            <Button
                                onClick={() => setViewMode('grid')}
                                variant={viewMode === 'grid' ? 'default' : 'outline'}
                                className={
                                    viewMode === 'grid'
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'border-border bg-background text-foreground hover:bg-accent'
                                }
                            >
                                <Grid className="mr-2 h-4 w-4" />
                                Grid
                            </Button>
                        </div>
                    </div>
                    <Button
                        onClick={() => {
                            window.location.href = '/design-studio/new';
                        }}
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        Add New Project
                    </Button>
                </div>

                {/* Project Display */}
                {viewMode === 'list' ? (
                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Projects Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-[60px_2fr_1fr_120px_120px_100px_100px_200px] gap-4 px-4 py-2 font-medium text-muted-foreground">
                                <div>No</div>
                                <div>Project Name</div>
                                <div>Assign To</div>
                                <div>Progress</div>
                                <div>Due Date</div>
                                <div>Status</div>
                                <div>Priority</div>
                                <div>Action</div>
                            </div>
                            {filteredProjects.map((project) => (
                                <div
                                    key={project.id}
                                    className="grid grid-cols-[60px_2fr_1fr_120px_120px_100px_100px_200px] gap-4 border-t border-border px-4 py-4 transition-colors hover:bg-accent"
                                >
                                    <div className="text-foreground">{project.id}</div>
                                    <div className="font-medium text-foreground">{project.title || project.name}</div>
                                    <div className="text-muted-foreground">{project.assignee || project.assignTo || 'Unassigned'}</div>
                                    <div className="flex items-center gap-2">
                                        <Progress value={project.progress} className="h-2 w-16" />
                                        <span className="text-sm text-gray-600 dark:text-gray-400">{project.progress}%</span>
                                    </div>
                                    <div className="text-gray-700 dark:text-gray-300">{project.dueDate || project.due_date || 'N/A'}</div>
                                    <div>
                                        <span
                                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                                                project.status,
                                            )}`}
                                        >
                                            {project.status}
                                        </span>
                                    </div>
                                    <div>
                                        <span
                                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getPriorityColor(
                                                project.priority,
                                            )}`}
                                        >
                                            {project.priority}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                            className="h-8 border-gray-200 bg-white px-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            <a href={`/design-studio/canvas?projectId=${project.id}`}>
                                                <Eye className="h-4 w-4" />
                                            </a>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                            className="h-8 border-gray-200 bg-white px-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            <a href={`/design-studio/${project.id}/edit`}>
                                                <Edit className="h-4 w-4" />
                                            </a>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDeleteProject(project.id)}
                                            className="h-8 bg-red-600 px-2 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredProjects.map((project) => (
                            <Card
                                key={project.id}
                                className="border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                            >
                                <CardHeader className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">Project #{project.id}</span>
                                        <div className="flex gap-1">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusColor(project.status)}`}
                                            >
                                                {project.status}
                                            </span>
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getPriorityColor(project.priority)}`}
                                            >
                                                {project.priority}
                                            </span>
                                        </div>
                                    </div>
                                    <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">{project.title || project.name}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Customer</p>
                                                <p className="text-gray-900 dark:text-white">{project.client || project.customerName}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Type</p>
                                                <p className="text-gray-900 dark:text-white">{project.type || project.projectType}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Due Date</p>
                                                <p className="text-gray-900 dark:text-white">{project.dueDate || project.due_date || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Progress</p>
                                                <div className="mt-1.5 flex items-center gap-2">
                                                    <Progress value={project.progress} className="h-2 flex-1" />
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{project.progress}%</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="relative aspect-square overflow-hidden rounded-lg">
                                            <img src={project.image || 'images/product.png'} alt={project.title || project.name} className="absolute inset-0 h-full w-full object-cover" />
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                            className="flex-1 border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            <a href={`/design-studio/canvas?projectId=${project.id}`}>
                                                <Eye className="mr-2 h-4 w-4" />
                                                View
                                            </a>
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                            className="flex-1 border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                        >
                                            <a href={`/design-studio/${project.id}/edit`}>
                                                <Edit className="mr-2 h-4 w-4" />
                                                Edit
                                            </a>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDeleteProject(project.id)}
                                            className="flex-1 bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Last Modified: {project.lastModified || 'N/A'}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {filteredProjects.length === 0 && !loading && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No projects found matching your criteria.</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

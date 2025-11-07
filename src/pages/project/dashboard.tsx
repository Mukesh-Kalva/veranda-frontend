﻿﻿﻿import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { BarChart3, Box, Calendar, CheckCircle2, Clock, Eye, LayoutDashboard, List, Plus, Settings, Users, Printer, Download, Grid, ChevronDown, ChevronRight, Filter, Search, ArrowUpDown, Edit3, RefreshCw, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ProjectFilters, ProjectSettingsModal, WorkflowTemplateModal, workflowTemplates } from './workflowTemplates';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem } from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import apiClient from '@/api/client';
import { EnhancedActivityLog } from '@/components/EnhancedActivityLog';


// Project interface comit
interface Project {
    id: number;
    dbId?: number;
    title: string;
    client: string;
    type: string;
    startDate?: string;
    dueDate: string;
    progress: number;
    status: string;
    stage: string;
    teamSize: number;
    budget: string;
    assignee: string;
    tasks: number;
    completedTasks: number;
    priority: string;
    customFields?: Array<{ label: string; value: string }>;
    addedCustomFields?: Array<{ label: string; value: string }>;
}



// Activity interface
interface Activity {
    id: number;
    type: 'email' | 'completion' | 'update' | 'schedule';
    title: string;
    user: string;
    task?: string;
    timestamp: string;
}

// AutomationRule interface (used in workflows feature)
export interface AutomationRule {
    id: number;
    name: string;
    description: string;
    trigger: string;
    action: string;
    enabled: boolean;
    conditions: string[];
}

// AutomationHistory interface (used in workflows feature)
export interface AutomationHistory {
    id: number;
    rule: string;
    task: string;
    action: string;
    timestamp: string;
    success: boolean;
}



// GanttChartView with Shadcn Gantt component
const GanttChartView = ({ projects }: { projects: Project[] }) => {
    // Sort projects by start date
    const sortedProjects = [...projects].sort((a, b) => {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    // Calculate the date range for the Gantt chart
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 7); // One week ago

    const endDate = new Date(now);
    endDate.setDate(startDate.getDate() + 30); // 30 days from now

    const totalDays = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    // Generate array of dates for the header
    const dateRange = Array.from({ length: totalDays }, (_, i) => {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        return date;
    });

    // Function to calculate position and width for project bars
    const getProjectBarStyle = (project: Project) => {
        const projectStart = new Date(project.dueDate);
        projectStart.setDate(projectStart.getDate() - Math.round(project.tasks * 0.8)); // Approximate start date

        const projectEnd = new Date(project.dueDate);

        // Calculate position
        const startDiff = Math.max(0, Math.round((projectStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
        const duration = Math.max(1, Math.round((projectEnd.getTime() - projectStart.getTime()) / (1000 * 60 * 60 * 24)));

        return {
            left: `${(startDiff / totalDays) * 100}%`,
            width: `${(duration / totalDays) * 100}%`,
        };
    };

    // Function to format date for display
    const formatDate = (date: Date) => {
        return `${date.getDate()}/${date.getMonth() + 1}`;
    };

    return (

        <Card className="border-border bg-card">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-foreground">
                    <BarChart3 className="mr-2 h-5 w-5 text-blue-600 dark:text-blue-400" />
                    Gantt Chart View
                </CardTitle>
                <CardDescription className="text-muted-foreground">Visual timeline of all projects</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
                <div className="min-w-[800px]">
                    {/* Date header */}
                    <div className="mb-2 flex border-b border-border">
                        <div className="w-1/4 p-2 font-medium text-foreground">Project</div>
                        <div className="flex w-3/4">
                            {dateRange.map((date, index) => (
                                <div
                                    key={index}
                                    className={`flex-1 p-1 text-center text-xs text-foreground ${date.getDay() === 0 || date.getDay() === 6 ? 'bg-muted/50' : ''}`}
                                >
                                    {index % 3 === 0 ? formatDate(date) : ''}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Project rows */}
                    <div className="space-y-1">
                        {sortedProjects.map((project) => (
                            <div key={project.id} className="flex items-center">
                                <div className="w-1/4 truncate p-2">
                                    <div className="font-medium text-foreground">{project.title}</div>
                                    <div className="text-xs text-muted-foreground">{project.client}</div>
                                </div>
                                <div className="relative flex h-8 w-3/4">
                                    {/* Timeline background */}
                                    <div className="absolute inset-0 flex">
                                        {dateRange.map((date, index) => (
                                            <div
                                                key={index}
                                                className={`flex-1 border-r border-border ${date.getDay() === 0 || date.getDay() === 6 ? 'bg-muted/30' : ''}`}
                                            />
                                        ))}
                                    </div>

                                    {/* Today marker */}
                                    <div className="absolute top-0 bottom-0 z-10 w-px bg-red-500" style={{ left: `${(7 / totalDays) * 100}%` }} />

                                    {/* Project bar */}
                                    <div
                                        className={`absolute top-1 h-6 rounded ${
                                            project.status === 'Completed'
                                                ? 'border border-green-500 bg-green-500/20 text-green-700 dark:text-green-300'
                                                : project.status === 'Review'
                                                  ? 'border border-yellow-500 bg-yellow-500/20 text-yellow-700 dark:text-yellow-300'
                                                  : 'border border-blue-500 bg-blue-500/20 text-blue-700 dark:text-blue-300'
                                        }`}
                                        style={getProjectBarStyle(project)}
                                    >
                                        <div className="flex h-full items-center justify-center px-2 text-xs font-medium">{project.progress}%</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>

        </Card>
    );
};

// Custom Fields Modal component
const CustomFieldsModal = ({
    isOpen,
    onClose,
    selectedProject,
    onSaveFields
}: {
    isOpen: boolean;
    onClose: () => void;
    selectedProject: Project | null;
    onSaveFields: (projectId: number, fields: Array<{ label: string; value: string }>) => void;
}) => {
    const [tempFields, setTempFields] = useState<Array<{ label: string; value: string }>>([]);
    const [newField, setNewField] = useState({ label: '', value: '' });

    const addTempField = () => {
        if (newField.label && newField.value) {
            setTempFields([...tempFields, newField]);
            setNewField({ label: '', value: '' });
        }
    };

    const removeTempField = (index: number) => {
        setTempFields(tempFields.filter((_, i) => i !== index));
    };

    const saveAllFields = () => {
        if (selectedProject && tempFields.length > 0) {
            // Save fields to the project
            onSaveFields(selectedProject.id, tempFields);

            // Redirect to project data page with custom fields data
            const fieldsParam = encodeURIComponent(JSON.stringify(tempFields));
            const projectId = selectedProject.dbId || selectedProject.id;
            window.location.href = `/projectdata/${projectId}?customFields=${fieldsParam}`;
        }
    };

    const handleClose = () => {
        setTempFields([]);
        setNewField({ label: '', value: '' });
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="bg-card dark:bg-card max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        Add Custom Fields to {selectedProject?.title}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="field-label">Field Label</Label>
                            <Input
                                id="field-label"
                                placeholder="e.g., Budget, Timeline, Special Requirements"
                                value={newField.label}
                                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="field-value">Field Value</Label>
                            <Input
                                id="field-value"
                                placeholder="Enter the value for this field"
                                value={newField.value}
                                onChange={(e) => setNewField({ ...newField, value: e.target.value })}
                            />
                        </div>
                    </div>

                    <Button onClick={addTempField} variant="outline" className="w-full">
                        Add to List
                    </Button>

                    {/* Temporary fields list */}
                    {tempFields.length > 0 && (
                        <div className="space-y-2">
                            <Label>Fields to be added:</Label>
                            <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                                {tempFields.map((field, index) => (
                                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium">{field.label}</div>
                                            <div className="text-xs text-muted-foreground">{field.value}</div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeTempField(index)}
                                            className="h-6 w-6 p-0"
                                        >
                                            Ã—
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <Button onClick={saveAllFields} className="w-full">
                                Save & Go to Project Details ({tempFields.length} fields)
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

// Global Custom Fields Modal component
const GlobalCustomFieldsModal = ({
    isOpen,
    onClose,
    onSaveFields,
    projects
}: {
    isOpen: boolean;
    onClose: () => void;
    onSaveFields: (projectId: number, fields: Array<{ label: string; value: string }>) => void;
    projects: Project[];
}) => {
    const [tempFields, setTempFields] = useState<Array<{ label: string; value: string }>>([]);
    const [newField, setNewField] = useState({ label: '', value: '' });
    const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
    const [applyMode, setApplyMode] = useState<'all' | 'specific'>('all');

    const addTempField = () => {
        if (newField.label && newField.value) {
            setTempFields([...tempFields, newField]);
            setNewField({ label: '', value: '' });
        }
    };

    const removeTempField = (index: number) => {
        setTempFields(tempFields.filter((_, i) => i !== index));
    };

    const saveAllFields = () => {
        if (tempFields.length > 0) {
            if (applyMode === 'all') {
                // Add fields to all projects (using project ID 0 to indicate global)
                onSaveFields(0, tempFields);
            } else {
                // Add fields to specific project
                const projectId = parseInt(selectedProjectId);
                if (projectId > 0) {
                    onSaveFields(projectId, tempFields);
                }
            }
            // Close the modal automatically after saving
            handleClose();
        }
    };

    const handleClose = () => {
        setTempFields([]);
        setNewField({ label: '', value: '' });
        setSelectedProjectId('all');
        setApplyMode('all');
        onClose();
    };

    const getSelectedProjectName = () => {
        if (selectedProjectId === 'all') return 'All Projects';
        const project = projects.find(p => p.id === parseInt(selectedProjectId));
        return project ? project.title : 'Select Project';
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="bg-card dark:bg-card max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        Add Custom Fields 2 to Projects
                    </DialogTitle>
                    <DialogDescription>
                        Add custom fields 2 to all projects or select a specific project.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    {/* Apply Mode Selection */}
                    <div className="space-y-2">
                        <Label>Apply to:</Label>
                        <div className="flex gap-4">
                            <div className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    id="all-projects"
                                    name="apply-mode"
                                    checked={applyMode === 'all'}
                                    onChange={() => setApplyMode('all')}
                                    className="h-4 w-4"
                                />
                                <Label htmlFor="all-projects">All Projects</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="radio"
                                    id="specific-project"
                                    name="apply-mode"
                                    checked={applyMode === 'specific'}
                                    onChange={() => setApplyMode('specific')}
                                    className="h-4 w-4"
                                />
                                <Label htmlFor="specific-project">Specific Project</Label>
                            </div>
                        </div>
                    </div>

                    {/* Project Selection Dropdown */}
                    {applyMode === 'specific' && (
                        <div className="space-y-2">
                            <Label htmlFor="project-select">Select Project</Label>
                            <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a project" />
                                </SelectTrigger>
                                <SelectContent>
                                    {projects.map((project) => (
                                        <SelectItem key={project.id} value={project.id.toString()}>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{project.title}</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {project.client} (ID: {project.id})
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Field Input */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="field-label">Field Label</Label>
                            <Input
                                id="field-label"
                                placeholder="e.g., Budget, Timeline, Special Requirements"
                                value={newField.label}
                                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="field-value">Field Value</Label>
                            <Input
                                id="field-value"
                                placeholder="Enter the value for this field"
                                value={newField.value}
                                onChange={(e) => setNewField({ ...newField, value: e.target.value })}
                            />
                        </div>
                    </div>

                    <Button onClick={addTempField} variant="outline" className="w-full">
                        Add to List
                    </Button>

                    {/* Temporary fields list */}
                    {tempFields.length > 0 && (
                        <div className="space-y-2">
                            <Label>Custom Fields 2 to be added to {applyMode === 'all' ? 'all projects' : getSelectedProjectName()}:</Label>
                            <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                                {tempFields.map((field, index) => (
                                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium">{field.label}</div>
                                            <div className="text-xs text-muted-foreground">{field.value}</div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeTempField(index)}
                                            className="h-6 w-6 p-0"
                                        >
                                            Ã—
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <Button 
                                onClick={saveAllFields} 
                                className="w-full"
                                disabled={applyMode === 'specific' && selectedProjectId === 'all'}
                            >
                                {applyMode === 'all' 
                                    ? `Add Custom Fields 2 to All Projects (${tempFields.length} fields)`
                                    : `Add Custom Fields 2 to ${getSelectedProjectName()} (${tempFields.length} fields)`
                                }
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};



// New Project Modal component
const NewProjectModal = ({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (project: Omit<Project, 'id'>) => void }) => {
    const [projectTitle, setProjectTitle] = useState('');
    const [projectType, setProjectType] = useState('renovation');
    const [address, setAddress] = useState('');
    const [assignees, setAssignees] = useState<string[]>([]);
    const [assigneeInput, setAssigneeInput] = useState('');
    const [showMembersDropdown, setShowMembersDropdown] = useState(false);
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [stage, setStage] = useState('Open/Lead');
    const [selectedMember, setSelectedMember] = useState<string>('');
    const [memberInput, setMemberInput] = useState('');
    const [showMemberDropdown, setShowMemberDropdown] = useState(false);
    // Fetch team members for dropdown
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    // Fetch members for dropdown
    const [members, setMembers] = useState<any[]>([]);
    
    useEffect(() => {
        // Fetch team members
        apiClient.get('/team-members').then(res => {
            if (res.data.success) {
                setTeamMembers(res.data.team_members);
            }
        }).catch(err => {
            console.error('Error fetching team members:', err);
        });

        // Fetch members
        apiClient.get('/members').then(res => {
            if (res.data.success) {
                setMembers(res.data.members);
            }
        }).catch(err => {
            console.error('Error fetching members:', err);
        });
    }, []);

    const handleSubmit = async () => {
        if (!projectTitle) {
            // Simple validation
            alert('Please fill out all required fields');
            return;
        }

        setIsSubmitting(true);

        try {
            // Create project data for API
            const projectData: any = {
                title: projectTitle,
                client: selectedMember ? members.find(m => m.id.toString() === selectedMember)?.name || 'No Client' : 'No Client',
                member_id: selectedMember || null,
                type: projectType,
                progress: 0,
                stage: stage,
                team_size: assignees.length,
                budget: '',
                assignee: assignees.length > 0 ? assignees[0] : 'Unassigned',
                tasks: 0,
                completed_tasks: 0,
                priority: priority,
                custom_fields: []
            };



            // Make API call to backend using axios
            const response = await apiClient.post('/project/store', projectData);
            const result = response.data;

            if (result.success) {
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Project Created Successfully!</p>
                            <p class="text-sm">${result.message}</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);

                // Remove notification after 3 seconds
                setTimeout(() => {
                    notification.remove();
                }, 3000);

                // Create new project object for frontend
                const newProject: Omit<Project, 'id'> = {
                    title: projectTitle,
                    client: selectedMember ? members.find(m => m.id.toString() === selectedMember)?.name || 'No Client' : 'No Client',
                    type: projectType,
                    dueDate: '',
                    progress: 0,
                    status: stage,
                    stage: stage,
                    teamSize: assignees.length,
                    budget: '',
                    assignee: assignees.length > 0 ? assignees[0] : 'Unassigned',
                    tasks: 0,
                    completedTasks: 0,
                    priority: priority,
                };

                onSave(newProject);
                resetForm();
                onClose();
            } else {
                throw new Error(result.message || 'Failed to create project');
            }
        } catch (error) {
            console.error('Error creating project:', error);

            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error!</p>
                        <p class="text-sm">Failed to create project. Please try again.</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);

            // Remove notification after 3 seconds
            setTimeout(() => {
                notification.remove();
            }, 3000);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setProjectTitle('');
        setProjectType('renovation');
        setAddress('');
        setAssignees([]);
        setAssigneeInput('');
        setShowMembersDropdown(false);
        setDescription('');
        setPriority('medium');
        setStage('Open/Lead');
        setSelectedMember('');
        setMemberInput('');
        setShowMemberDropdown(false);
    };





    if (!isOpen) return null;

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="sm:max-w-[500px] bg-card border-border">
                    <DialogHeader>
                        <DialogTitle className="text-foreground dark:text-[rgb(43,127,255)]">Create New Project</DialogTitle>
                        <DialogDescription className="text-muted-foreground">Add a new project to your portfolio</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="title" className="text-right text-foreground">Reference/Title</Label>
                            <Input id="title" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className="col-span-3" placeholder="Enter project title" />
                            </div>

                        {/* Stage dropdown */}
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="stage" className="text-right text-foreground">Stage</Label>
                          <Select value={stage} onValueChange={setStage}>
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select stage" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Open/Lead">Open/Lead</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="Complete">Complete</SelectItem>
                              <SelectItem value="Archived">Archived</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="address" className="text-right text-foreground">Address</Label>
                            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="col-span-3" placeholder="Enter project address" />
                            </div>

                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="priority" className="text-right text-foreground">Priority</Label>
                            <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                </SelectContent>
                            </Select>
                            </div>

                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="member" className="text-right text-foreground">Client/Member</Label>
                            <div className="col-span-3 relative">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Search and select a member as client..."
                                        value={memberInput}
                                        onChange={(e) => setMemberInput(e.target.value)}
                                        onFocus={() => setShowMemberDropdown(true)}
                                        onBlur={() => setTimeout(() => setShowMemberDropdown(false), 200)}
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-2 text-xs"
                                        onClick={() => {
                                            window.open('/users', '_blank');
                                        }}
                                        title="Manage members"
                                    >
                                        Manage
                                    </Button>
                                </div>
                                {showMemberDropdown && (
                                    <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                                        {members
                                            .filter((member) =>
                                                member.name.toLowerCase().includes(memberInput.toLowerCase())
                                            )
                                            .map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="flex items-center justify-between p-2 hover:bg-muted cursor-pointer"
                                                    onClick={() => {
                                                        setSelectedMember(member.id.toString());
                                                        setMemberInput(member.name);
                                                        setShowMemberDropdown(false);
                                                    }}
                                                >
                                                    <div className="flex flex-col">
                                                        <span className="text-sm text-foreground">{member.name}</span>
                                                        {member.email && (
                                                            <span className="text-xs text-muted-foreground">{member.email}</span>
                                                        )}
                                                    </div>
                                                    {selectedMember === member.id.toString() && (
                                                        <span className="text-xs text-green-600">âœ“ Selected</span>
                                                    )}
                                                </div>
                                            ))}
                                        {members.filter((member) =>
                                            member.name.toLowerCase().includes(memberInput.toLowerCase())
                                        ).length === 0 && (
                                            <div className="p-2 text-sm text-muted-foreground text-center">
                                                No members found. Click "Manage" to add members.
                                            </div>
                                        )}
                                    </div>
                                )}
                                {selectedMember && (
                                    <div className="mt-2">
                                        <Badge variant="secondary" className="text-xs">
                                            {members.find(m => m.id.toString() === selectedMember)?.name}
                                            <button
                                                onClick={() => {
                                                    setSelectedMember('');
                                                    setMemberInput('');
                                                }}
                                                className="ml-1 hover:text-red-500"
                                            >
                                                Ã—
                                            </button>
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="assignees" className="text-right text-foreground">Team Members</Label>
                            <div className="col-span-3 relative">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Search and select team members..."
                                        value={assigneeInput}
                                        onChange={(e) => setAssigneeInput(e.target.value)}
                                        onFocus={() => setShowMembersDropdown(true)}
                                        onBlur={() => setTimeout(() => setShowMembersDropdown(false), 200)}
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-2 text-xs"
                                        onClick={() => {
                                            window.open('/users', '_blank');
                                        }}
                                        title="Manage team members"
                                    >
                                        Manage
                                    </Button>
                                </div>
                                {showMembersDropdown && (
                                    <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                                        {teamMembers
                                            .filter((member) =>
                                                member.name.toLowerCase().includes(assigneeInput.toLowerCase())
                                            )
                                            .map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="flex items-center justify-between p-2 hover:bg-muted cursor-pointer"
                                                    onClick={() => {
                                                        if (!assignees.includes(member.name)) {
                                                            setAssignees([...assignees, member.name]);
                                                        }
                                                        setAssigneeInput('');
                                                    }}
                                                >
                                                    <div className="flex flex-col">
                                                        <span className="text-sm text-foreground">{member.name}</span>
                                                        {member.role && (
                                                            <span className="text-xs text-muted-foreground">{member.role}</span>
                                                        )}
                                                    </div>
                                                    {assignees.includes(member.name) && (
                                                        <span className="text-xs text-green-600">âœ“ Added</span>
                                                    )}
                                                </div>
                                            ))}
                                        {teamMembers.filter((member) =>
                                            member.name.toLowerCase().includes(assigneeInput.toLowerCase())
                                        ).length === 0 && (
                                            <div className="p-2 text-sm text-muted-foreground text-center">
                                                No team members found. Click "Manage" to add team members.
                                            </div>
                                        )}
                                    </div>
                                )}
                                {assignees.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {assignees.map((assignee, index) => (
                                            <Badge
                                                key={index}
                                                variant="secondary"
                                                className="text-xs"
                                            >
                                                {assignee}
                                                <button
                                                    onClick={() => setAssignees(assignees.filter((_, i) => i !== index))}
                                                    className="ml-1 hover:text-red-500"
                                                >
                                                    Ã—
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right text-foreground">Description</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3 min-h-[80px]" placeholder="Project description" />
        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Project'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </>
    );
};

// ClickUp-style Filter Modal Content
const ClickUpFilterModalContent = ({
    projects,
    activeFilters,
    setActiveFilters,
    onClose
}: {
    projects: Project[];
    activeFilters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>;
    setActiveFilters: (filters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>) => void;
    onClose: () => void;
}) => {
    const [selectedField, setSelectedField] = useState('title');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'title', label: 'Project Title' },
        { value: 'client', label: 'Client' },
        { value: 'type', label: 'Project Type' },
        { value: 'status', label: 'Status' },
        { value: 'priority', label: 'Priority' },
        { value: 'assignee', label: 'Assignee' },
        { value: 'progress', label: 'Progress' },
        { value: 'teamSize', label: 'Team Size' },
        { value: 'budget', label: 'Budget' },
        { value: 'dueDate', label: 'Due Date' }
    ];

    const operators = [
        { value: 'is', label: 'is' },
        { value: 'is not', label: 'is not' },
        { value: 'contains', label: 'contains' },
        { value: 'does not contain', label: 'does not contain' },
        { value: 'is empty', label: 'is empty' },
        { value: 'is not empty', label: 'is not empty' },
        { value: 'greater than', label: 'greater than' },
        { value: 'less than', label: 'less than' }
    ];

    const addFilter = () => {
        if (filterValue.trim()) {
            const newFilter = {
                id: `filter-${Date.now()}`,
                field: selectedField,
                operator: selectedOperator,
                value: filterValue
            };
            setActiveFilters([...activeFilters, newFilter]);
            setFilterValue('');
        }
    };

    const removeFilter = (filterId: string) => {
        setActiveFilters(activeFilters.filter(f => f.id !== filterId));
    };

    const clearAllFilters = () => {
        setActiveFilters([]);
    };

    return (
        <div className="space-y-4">
            {/* Filter Builder */}
            <div className="border border-border rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-medium">Add Filter Condition</h3>
                <div className="flex items-center gap-2">
                    <Select value={selectedField} onValueChange={setSelectedField}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {availableFields.map(field => (
                                <SelectItem key={field.value} value={field.value}>
                                    {field.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {operators.map(op => (
                                <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {!['is empty', 'is not empty'].includes(selectedOperator) && (
                        <FilterValueInput
                            field={selectedField}
                            value={filterValue}
                            onChange={setFilterValue}
                            projects={projects}
                        />
                    )}

                    <Button onClick={addFilter} disabled={!filterValue.trim()}>
                        Add
                    </Button>
                </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Active Filters</h3>
                        <Button variant="outline" size="sm" onClick={clearAllFilters}>
                            Clear All
                        </Button>
                    </div>
                    <div className="space-y-2">
                        {activeFilters.map((filter) => {
                            const fieldLabel = availableFields.find(f => f.value === filter.field)?.label;
                            return (
                                <div key={filter.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <span className="text-sm">
                                        <span className="font-medium">{fieldLabel}</span>
                                        <span className="mx-2">{filter.operator}</span>
                                        <span className="font-medium">"{filter.value}"</span>
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFilter(filter.id)}
                                    >
                                        Ã—
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {activeFilters.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No filters applied. Add a filter condition above.</p>
                </div>
            )}

            <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={onClose}>
                    Apply Filters ({activeFilters.length} conditions)
                </Button>
            </DialogFooter>
        </div>
    );
};

// ClickUp-style Filter Value Input Component
const FilterValueInput = ({
    field,
    value,
    onChange,
    projects
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    projects: Project[];
}) => {
    const [searchValue, setSearchValue] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Get unique values for the selected field
    const getFieldValues = () => {
        const values = new Set<string>();
        projects.forEach(project => {
            const fieldValue = (project as any)[field];
            if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                values.add(fieldValue.toString());
            }
        });
        return Array.from(values).sort();
    };

    const fieldValues = getFieldValues();
    const filteredValues = fieldValues.filter(val =>
        val.toLowerCase().includes(searchValue.toLowerCase())
    );

    const handleSelect = (selectedValue: string) => {
        onChange(selectedValue);
        setSearchValue('');
        setShowDropdown(false);
    };

    return (
        <div className="relative flex-1">
            <Input
                placeholder="Enter value or search..."
                value={searchValue}
                onChange={(e) => {
                    setSearchValue(e.target.value);
                    setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                className="w-full"
            />
            {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                    <div className="p-2 border-b border-border">
                        <div className="text-sm font-medium text-foreground">Available Values</div>
                    </div>
                    {filteredValues.length > 0 ? (
                        filteredValues.map((val) => (
                            <div
                                key={val}
                                className="p-2 hover:bg-muted cursor-pointer text-sm"
                                onClick={() => handleSelect(val)}
                            >
                                {val}
                            </div>
                        ))
                    ) : (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                            No values found
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Dashboard Card Component with Custom Fields
const DashboardCard = ({
    title,
    count,
    icon: Icon,
    projects,
    onSaveCustomFields,
    onStatusFilter,
    onOpenStatusModal,
    isLoading = false
}: {
    title: string;
    count: number;
    icon: any;
    projects: Project[];
    onSaveCustomFields: (projectId: number, fields: Array<{ label: string; value: string }>) => void;
    onStatusFilter?: (status: string) => void;
    onOpenStatusModal?: () => void;
    isLoading?: boolean;
}) => {
    const [showCustomFieldsModal, setShowCustomFieldsModal] = useState(false);

    const handleCustomFieldsClick = () => {
        setShowCustomFieldsModal(true);
    };

    const handleProjectStatusClick = () => {
        if (onOpenStatusModal) {
            onOpenStatusModal();
        }
    };

    const handleCardClick = () => {
        if (onStatusFilter) {
            // Map card titles to status filter values
            let statusFilter = 'all';
            switch (title) {
                case 'Open Projects/Leads':
                    statusFilter = 'open-projects-leads';
                    break;
                case 'Active/In Progress':
                    statusFilter = 'active-in-progress';
                    break;
                case 'Completed':
                    statusFilter = 'completed';
                    break;
                case 'Archive':
                    statusFilter = 'archive';
                    break;
            }
            onStatusFilter(statusFilter);
        }
    };

    return (
        <>
            <Card className="shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={handleCardClick}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">{title}</CardTitle>
                    <div className="flex items-center gap-1">
                        <Icon className="text-muted-foreground h-3 w-3" />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="ml-1 rounded p-1 hover:bg-accent" onClick={(e) => e.stopPropagation()}><MoreVertical className="h-4 w-4" /></button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={handleCustomFieldsClick}>
                                    Custom Fields
                                </DropdownMenuItem>
                                <DropdownMenuItem>Automations</DropdownMenuItem>
                                <DropdownMenuItem onClick={handleProjectStatusClick}>
                                    Project Status
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-foreground">{isLoading ? '...' : count}</div>
                    <p className="text-muted-foreground mt-1 text-xs">+2 from last month</p>
                </CardContent>
            </Card>

            {/* Global Custom Fields Modal */}
            <GlobalCustomFieldsModal
                isOpen={showCustomFieldsModal}
                onClose={() => setShowCustomFieldsModal(false)}
                onSaveFields={onSaveCustomFields}
                projects={projects}
            />
        </>
    );
};

export default function Project() {
    // Set document title
    useEffect(() => {
        document.title = 'Project Dashboard - Veranda Pro';
    }, []);

    const [viewMode, setViewMode] = useState<'list' | 'grid' | 'kanban' | 'calendar' | 'gantt'>('list');
    const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null);
    const [showWorkflowModal, setShowWorkflowModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [showNewProjectModal, setShowNewProjectModal] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [projectCounts, setProjectCounts] = useState({
        openProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        archivedProjects: 0
    });
    const [countsLoading, setCountsLoading] = useState(true);
    const [groupBy, setGroupBy] = useState<'none' | 'status' | 'stage'>('none');
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
    const [customColumns, setCustomColumns] = useState<string[]>([]);
    
    // Print & Export data state
    const [printExportData, setPrintExportData] = useState({
        projects: [] as any[],
        teamMembers: [] as any[],
        financialSummary: {
            totalRevenue: 0,
            completedRevenue: 0,
            inProgressRevenue: 0
        },
        projectStats: {
            total: 0,
            completed: 0,
            inProgress: 0,
            review: 0,
            planning: 0
        },
        teamPerformance: [] as any[],
        milestones: [] as any[]
    });
    const [printExportLoading, setPrintExportLoading] = useState(false);
    const [printExportError, setPrintExportError] = useState<string | null>(null);
    
    // PDF Export functionality
    const exportToPDF = async () => {
        try {
            setPrintExportLoading(true);
            
            // Create PDF content
            const pdfContent = generatePDFContent();
            
            // Create and download PDF
            const element = document.createElement('a');
            const file = new Blob([pdfContent], { type: 'text/html' });
            element.href = URL.createObjectURL(file);
            element.download = `Project-Report-${new Date().toISOString().split('T')[0]}.html`;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
            
            // Also trigger browser print for PDF
            setTimeout(() => {
                window.print();
            }, 1000);
            
        } catch (error) {
            console.error('Error exporting PDF:', error);
            setPrintExportError('Failed to export PDF');
        } finally {
            setPrintExportLoading(false);
        }
    };
    
    // Alternative PDF export using browser print
    const exportToPDFPrint = () => {
        try {
            // Create a new window with the PDF content
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(generatePDFContent());
                printWindow.document.close();
                
                // Wait for content to load then print
                printWindow.onload = () => {
                    setTimeout(() => {
                        printWindow.print();
                        printWindow.close();
                    }, 500);
                };
            }
        } catch (error) {
            console.error('Error with print PDF:', error);
            setPrintExportError('Failed to print PDF');
        }
    };
    
    // Generate PDF content
    const generatePDFContent = () => {
        const currentDate = new Date().toLocaleDateString();
        const currentTime = new Date().toLocaleTimeString();
        
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Project Report - ${currentDate}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007bff; padding-bottom: 20px; }
        .header h1 { color: #007bff; margin: 0; }
        .header p { color: #666; margin: 5px 0; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #007bff; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
        .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px; }
        .summary-card { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; }
        .summary-card h3 { margin: 0 0 10px 0; color: #007bff; }
        .summary-card .value { font-size: 24px; font-weight: bold; color: #333; }
        .summary-card .label { color: #666; font-size: 14px; }
        .project-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        .project-table th, .project-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .project-table th { background-color: #007bff; color: white; }
        .project-table tr:nth-child(even) { background-color: #f8f9fa; }
        .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .status-completed { background-color: #d4edda; color: #155724; }
        .status-progress { background-color: #cce5ff; color: #004085; }
        .status-review { background-color: #fff3cd; color: #856404; }
        .status-planning { background-color: #f8d7da; color: #721c24; }
        .priority-high { background-color: #f8d7da; color: #721c24; }
        .priority-medium { background-color: #fff3cd; color: #856404; }
        .priority-low { background-color: #d4edda; color: #155724; }
        .progress-bar { width: 100%; height: 20px; background-color: #e9ecef; border-radius: 10px; overflow: hidden; }
        .progress-fill { height: 100%; background-color: #007bff; transition: width 0.3s ease; }
        .team-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; }
        .team-card { background: #f8f9fa; padding: 15px; border-radius: 8px; }
        .milestone-item { background: #f8f9fa; padding: 15px; margin-bottom: 10px; border-radius: 8px; border-left: 4px solid #007bff; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        @media print { body { margin: 0; } .no-print { display: none; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>Project Management Report</h1>
        <p>Generated on ${currentDate} at ${currentTime}</p>
        <p>Comprehensive overview of all projects and team performance</p>
    </div>

    <div class="section">
        <h2>Executive Summary</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <h3>Total Projects</h3>
                <div class="value">${printExportData.projectStats.total}</div>
                <div class="label">Active Projects</div>
            </div>
            <div class="summary-card">
                <h3>Total Budget</h3>
                <div class="value">$${printExportData.financialSummary.totalRevenue.toLocaleString()}</div>
                <div class="label">Combined Budget</div>
            </div>
            <div class="summary-card">
                <h3>Team Members</h3>
                <div class="value">${printExportData.teamMembers.length}</div>
                <div class="label">Active Team</div>
            </div>
            <div class="summary-card">
                <h3>Completed</h3>
                <div class="value">${printExportData.projectStats.completed}</div>
                <div class="label">Projects</div>
            </div>
            <div class="summary-card">
                <h3>In Progress</h3>
                <div class="value">${printExportData.projectStats.inProgress}</div>
                <div class="label">Projects</div>
            </div>
            <div class="summary-card">
                <h3>Revenue</h3>
                <div class="value">$${printExportData.financialSummary.completedRevenue.toLocaleString()}</div>
                <div class="label">Completed Revenue</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>Project Details</h2>
        <table class="project-table">
            <thead>
                <tr>
                    <th>Project</th>
                    <th>Client</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>Budget</th>
                    <th>Assignee</th>
                    <th>Tasks</th>
                    <th>Due Date</th>
                    <th>Priority</th>
                </tr>
            </thead>
            <tbody>
                ${printExportData.projects.map(project => `
                    <tr>
                        <td>
                            <strong>${project.title}</strong><br>
                            <small>${project.type}</small>
                        </td>
                        <td>${project.client}</td>
                        <td>${project.type}</td>
                        <td>
                            <span class="status-badge status-${project.status.toLowerCase().replace(' ', '-')}">
                                ${project.status}
                            </span>
                        </td>
                        <td>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${project.progress}%"></div>
                            </div>
                            <small>${project.progress}%</small>
                        </td>
                        <td>${project.budget}</td>
                        <td>${project.assignee}</td>
                        <td>
                            ${project.completedTasks}/${project.tasksCount}<br>
                            <small>${project.completionRate}% complete</small>
                        </td>
                        <td>
                            ${project.dueDate}<br>
                            ${project.daysRemaining !== null ? 
                                (project.daysRemaining < 0 ? 
                                    '<small style="color: red;">Overdue</small>' : 
                                    `<small>${project.daysRemaining} days left</small>`
                                ) : ''
                            }
                        </td>
                        <td>
                            <span class="status-badge priority-${project.priority.toLowerCase()}">
                                ${project.priority}
                            </span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Financial Summary</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <h3>Total Revenue</h3>
                <div class="value">$${printExportData.financialSummary.totalRevenue.toLocaleString()}</div>
            </div>
            <div class="summary-card">
                <h3>Completed Revenue</h3>
                <div class="value">$${printExportData.financialSummary.completedRevenue.toLocaleString()}</div>
            </div>
            <div class="summary-card">
                <h3>In Progress Revenue</h3>
                <div class="value">$${printExportData.financialSummary.inProgressRevenue.toLocaleString()}</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>Project Status Distribution</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <h3>Completed</h3>
                <div class="value">${printExportData.projectStats.completed}</div>
                <div class="label">Projects</div>
            </div>
            <div class="summary-card">
                <h3>In Progress</h3>
                <div class="value">${printExportData.projectStats.inProgress}</div>
                <div class="label">Projects</div>
            </div>
            <div class="summary-card">
                <h3>Review</h3>
                <div class="value">${printExportData.projectStats.review}</div>
                <div class="label">Projects</div>
            </div>
            <div class="summary-card">
                <h3>Planning</h3>
                <div class="value">${printExportData.projectStats.planning}</div>
                <div class="label">Projects</div>
            </div>
        </div>
    </div>

    ${printExportData.teamPerformance.length > 0 ? `
    <div class="section">
        <h2>Team Performance</h2>
        <div class="team-grid">
            ${printExportData.teamPerformance.map(member => `
                <div class="team-card">
                    <h3>${member.name}</h3>
                    <p><strong>Role:</strong> ${member.role}</p>
                    <p><strong>Active Projects:</strong> ${member.activeProjects}</p>
                </div>
            `).join('')}
        </div>
    </div>
    ` : ''}

    ${printExportData.milestones.length > 0 ? `
    <div class="section">
        <h2>Recent Milestones</h2>
        ${printExportData.milestones.map(milestone => `
            <div class="milestone-item">
                <h3>${milestone.title}</h3>
                <p><strong>Date:</strong> ${new Date(milestone.date).toLocaleDateString()}</p>
                <p><strong>Status:</strong> ${milestone.status}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}

    <div class="footer">
        <p>This report was generated automatically by the Project Management System</p>
        <p>For questions or support, please contact your system administrator</p>
    </div>
</body>
</html>
        `;
    };
    const [visibleColumns, setVisibleColumns] = useState<string[]>([
        'Project',
        'Client',
        'Type',
        'Assignee',
        'Progress',
        'Priority',
        'Status'
    ]);
    const [showColumnModal, setShowColumnModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showClickUpFilter, setShowClickUpFilter] = useState(false);
    const [showGlobalCustomFieldsModal, setShowGlobalCustomFieldsModal] = useState(false);
    const [advancedFilters, setAdvancedFilters] = useState({
        priority: 'all',
        assignee: 'all',
        budget: 'all',
        dueDate: 'all',
        teamSize: 'all',
        progress: 'all'
    });
    const [filterValueSearch, setFilterValueSearch] = useState('');
    const [showFilterValueDropdown, setShowFilterValueDropdown] = useState<string | null>(null);
    const [activeFilters, setActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [customStatuses, setCustomStatuses] = useState<string[]>([]);

    // Fetch project counts from database
    const fetchProjectCounts = async () => {
        try {
            setCountsLoading(true);
            
            // Try the API endpoint first
            try {
                const response = await apiClient.get('/project/counts');
                
                if (response.data.success) {
                    setProjectCounts({
                        openProjects: Number(response.data.counts.open_projects) || 0,
                        activeProjects: Number(response.data.counts.active_projects) || 0,
                        completedProjects: Number(response.data.counts.completed_projects) || 0,
                        archivedProjects: Number(response.data.counts.archived_projects) || 0
                    });
                    return;
                }
            } catch (apiError) {
                // API endpoint not available, using local counting
            }
            
            // Fallback to local counting
            const localCounts = {
                // Open Projects/Leads: Planning, Open/Lead, Open Project/Lead
                openProjects: projects.filter((p) => {
                    const stage = (p.stage || '').toLowerCase();
                    return stage.includes('open') || stage.includes('lead') || stage.includes('planning');
                }).length,
                
                // Active/In Progress: Active/In Progress, In Progress, Development
                activeProjects: projects.filter((p) => {
                    const stage = (p.stage || '').toLowerCase();
                    return stage.includes('active') || stage.includes('progress') || stage.includes('development');
                }).length,
                
                // Completed: Complete, Completed
                completedProjects: projects.filter((p) => {
                    const stage = (p.stage || '').toLowerCase();
                    return stage.includes('complete');
                }).length,
                
                // Archive: Archive, On Hold
                archivedProjects: projects.filter((p) => {
                    const stage = (p.stage || '').toLowerCase();
                    return stage.includes('archive') || stage.includes('hold');
                }).length
            };
            
            setProjectCounts(localCounts);
            
        } catch (error) {
            console.error('Error in fetchProjectCounts:', error);
            // Final fallback
            setProjectCounts({
                openProjects: 0,
                activeProjects: 0,
                completedProjects: 0,
                archivedProjects: 0
            });
        } finally {
            setCountsLoading(false);
        }
    };

    // Fetch projects from database
    const fetchProjects = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/project/list');
            const result = response.data;

            let allProjects = [...mockProjects]; // Start with static mock data

            if (result.success && result.projects) {
                // Transform database format to frontend format
                const transformedProjects = result.projects.map((dbProject: any) => {
                    // Calculate progress from custom_fields_2 if available
                    let calculatedProgress = dbProject.progress || 0;
                    if (dbProject.custom_fields_2 && Array.isArray(dbProject.custom_fields_2)) {
                        const progressFields = dbProject.custom_fields_2.filter((field: any) => 
                            field.label.toLowerCase().includes('progress') || 
                            field.label.toLowerCase().includes('completion') ||
                            field.label.toLowerCase().includes('status') ||
                            field.value.includes('%') ||
                            !isNaN(parseFloat(field.value))
                        );
                        
                        if (progressFields.length > 0) {
                            // Calculate average progress from all progress fields
                            let totalProgress = 0;
                            let validFields = 0;
                            
                            progressFields.forEach((field: any) => {
                                const percentageMatch = field.value.match(/(\d+)%/);
                                if (percentageMatch) {
                                    totalProgress += parseInt(percentageMatch[1]);
                                    validFields++;
                                } else if (!isNaN(parseFloat(field.value))) {
                                    totalProgress += Math.min(100, Math.max(0, parseFloat(field.value)));
                                    validFields++;
                                }
                            });
                            
                            if (validFields > 0) {
                                calculatedProgress = Math.round(totalProgress / validFields);
                            }
                        }
                    }
                    
                    return {
                        id: dbProject.id + 1000, // keep separate visual id
                        dbId: dbProject.id,
                        title: dbProject.title,
                        client: dbProject.client,
                        type: dbProject.type || '',
                        dueDate: formatDate(dbProject.due_date) || '',
                        progress: calculatedProgress,
                        status: dbProject.status || 'Planning',
                        stage: dbProject.stage || 'Open Project/Lead', // Add missing stage field
                        teamSize: dbProject.team_size || 0,
                        budget: dbProject.budget || '',
                        assignee: dbProject.assignee || 'Unassigned',
                        tasks: dbProject.tasks || 0,
                        completedTasks: dbProject.completed_tasks || 0,
                        priority: dbProject.priority || 'Medium',
                        customFields: dbProject.custom_fields || [],
                        addedCustomFields: dbProject.custom_fields_2 || [] // Use custom_fields_2 from database
                    };
                });

                // Combine database projects with mock projects
                allProjects = [...allProjects, ...transformedProjects];
            }

            setProjects(allProjects);
        } catch (error) {
            console.error('Error fetching projects:', error);
            // Fallback to mock data if API fails
            setProjects(mockProjects);
        } finally {
            setLoading(false);
        }
    };

    // Fetch Print & Export data
    const fetchPrintExportData = async () => {
        try {
            setPrintExportLoading(true);
            setPrintExportError(null);
            
            console.log('ðŸ”„ Fetching Print & Export data...');
            
            // First try to fetch projects using the same endpoint as main projects list
            let projectsData: any[] = [];
            try {
                const projectsResponse = await apiClient.get('/project/list');
                const result = projectsResponse.data;
                
                if (result.success && result.projects) {
                // Use the same transformation as main projects
                projectsData = result.projects.map((dbProject: any) => {
                    // Calculate progress from custom_fields_2 if available
                    let calculatedProgress = dbProject.progress || 0;
                    if (dbProject.custom_fields_2 && Array.isArray(dbProject.custom_fields_2)) {
                        const progressField = dbProject.custom_fields_2.find((field: any) => 
                            field.label && field.label.toLowerCase().includes('progress')
                        );
                        if (progressField && progressField.value) {
                            calculatedProgress = parseInt(progressField.value) || 0;
                        }
                    }
                    
                    return {
                        id: dbProject.id,
                        dbId: dbProject.id,
                        title: dbProject.title,
                        name: dbProject.title,
                        client: dbProject.client,
                        customerName: dbProject.client,
                        type: dbProject.type || 'Residential',
                        projectType: dbProject.type || 'Residential',
                        dueDate: dbProject.due_date ? dbProject.due_date : null,
                        due_date: dbProject.due_date ? dbProject.due_date : null,
                        startDate: dbProject.start_date ? dbProject.start_date : null,
                        start_date: dbProject.start_date ? dbProject.start_date : null,
                        progress: calculatedProgress,
                        status: dbProject.status || 'Planning',
                        stage: dbProject.stage || 'Open Project/Lead',
                        teamSize: dbProject.team_size || 0,
                        team_size: dbProject.team_size || 0,
                        budget: dbProject.budget || '',
                        assignee: dbProject.assignee || 'Unassigned',
                        assignTo: dbProject.assignee || 'Unassigned',
                        tasksCount: dbProject.tasks || 0,
                        tasks: dbProject.tasks || 0,
                        completedTasks: dbProject.completed_tasks || 0,
                        completed_tasks: dbProject.completed_tasks || 0,
                        priority: dbProject.priority || 'Medium',
                        description: dbProject.description || '',
                        address: dbProject.address || '',
                        lastModified: dbProject.updated_at ? dbProject.updated_at : '',
                        custom_fields_2: dbProject.custom_fields_2 || []
                    };
                });
                }
            } catch (projectError) {
                console.warn('âš ï¸ Failed to fetch projects from API, using existing projects state:', projectError);
                // Fallback to existing projects state
                projectsData = projects.map(project => ({
                    id: project.id,
                    dbId: project.dbId || project.id,
                    title: project.title,
                    name: project.title,
                    client: project.client,
                    customerName: project.client,
                    type: project.type || 'Residential',
                    projectType: project.type || 'Residential',
                    dueDate: project.dueDate,
                    due_date: project.dueDate,
                    startDate: (project as any).startDate || '',
                    start_date: (project as any).startDate || '',
                    progress: project.progress || 0,
                    status: project.status || 'Planning',
                    stage: project.stage || 'Open Project/Lead',
                    teamSize: project.teamSize || 0,
                    team_size: project.teamSize || 0,
                    budget: project.budget || '',
                    assignee: project.assignee || 'Unassigned',
                    assignTo: project.assignee || 'Unassigned',
                    tasksCount: project.tasks || 0,
                    tasks: project.tasks || 0,
                    completedTasks: project.completedTasks || 0,
                    completed_tasks: project.completedTasks || 0,
                    priority: project.priority || 'Medium',
                    description: '',
                    address: '',
                    lastModified: '',
                    custom_fields_2: []
                }));
            }
            
            // If no projects found, use mock data as fallback
            if (projectsData.length === 0) {
                console.warn('âš ï¸ No projects found, using mock data as fallback');
                projectsData = mockProjects.map(project => ({
                    id: project.id,
                    dbId: project.id,
                    title: project.title,
                    name: project.title,
                    client: project.client,
                    customerName: project.client,
                    type: project.type || 'Residential',
                    projectType: project.type || 'Residential',
                    dueDate: project.dueDate,
                    due_date: project.dueDate,
                    startDate: (project as any).startDate || '',
                    start_date: (project as any).startDate || '',
                    progress: project.progress || 0,
                    status: project.status || 'Planning',
                    stage: project.stage || 'Open Project/Lead',
                    teamSize: 0,
                    team_size: 0,
                    budget: project.budget || '',
                    assignee: project.assignee || 'Unassigned',
                    assignTo: project.assignee || 'Unassigned',
                    tasksCount: 0,
                    tasks: 0,
                    completedTasks: 0,
                    completed_tasks: 0,
                    priority: project.priority || 'Medium',
                    description: '',
                    address: '',
                    lastModified: '',
                    custom_fields_2: []
                }));
            }
            
            const firstProjectId = projectsData && projectsData.length > 0 ? projectsData[0].id : 1;
            console.log('âœ… Projects fetched:', projectsData.length);
            
            // Fetch remaining data in parallel with error handling
            let teamMembersData: any[] = [];
            let milestonesData: any[] = [];
            
            try {
                const [teamMembersResponse, financialResponse, milestonesResponse] = await Promise.all([
                    apiClient.get('/task-data/team-members').catch(() => ({ data: { success: false, data: [] } })),
                    apiClient.get('/task-data/projects').catch(() => ({ data: { success: false, data: [] } })),
                    apiClient.get(`/design-changes?project_id=${firstProjectId}`).catch(() => ({ data: { success: false, data: [] } }))
                ]);

                // Process team members data
                teamMembersData = teamMembersResponse.data.success && teamMembersResponse.data.data ? teamMembersResponse.data.data : [];
                
                // Process milestones data
                milestonesData = milestonesResponse.data.success && milestonesResponse.data.data ? milestonesResponse.data.data : [];
                
                console.log('âœ… Team members fetched:', teamMembersData.length);
                console.log('âœ… Milestones fetched:', milestonesData.length);
            } catch (apiError) {
                console.warn('âš ï¸ Some API calls failed, using fallback data:', apiError);
                // Use fallback data
                teamMembersData = [];
                milestonesData = [];
            }
            
            // Calculate financial summary
            const totalRevenue = (projectsData || []).reduce((sum: number, project: any) => {
                const budget = parseFloat(project.budget?.replace(/[^0-9.-]+/g, '') || '0');
                return sum + budget;
            }, 0);
            
            const completedRevenue = (projectsData || [])
                .filter((project: any) => project.status === 'Win' || project.progress === 100)
                .reduce((sum: number, project: any) => {
                    const budget = parseFloat(project.budget?.replace(/[^0-9.-]+/g, '') || '0');
                    return sum + budget;
                }, 0);
            
            const inProgressRevenue = totalRevenue - completedRevenue;
            
            // Calculate project statistics
            const projectStats = {
                total: (projectsData || []).length,
                completed: (projectsData || []).filter((p: any) => p.status === 'Win' || p.progress === 100).length,
                inProgress: (projectsData || []).filter((p: any) => p.status === 'Under Progress').length,
                review: (projectsData || []).filter((p: any) => p.status === 'Review').length,
                planning: (projectsData || []).filter((p: any) => p.status === 'Planning').length
            };
            
            // Process team performance
            const teamPerformance = (teamMembersData || []).map((member: any) => ({
                name: member.name || 'Unknown',
                role: member.role || 'Team Member',
                activeProjects: (projectsData || []).filter((p: any) => p.assignee === member.name).length
            }));
            
            // Process milestones (from design changes)
            const milestones = (milestonesData || []).slice(0, 5).map((milestone: any) => ({
                title: milestone.description || milestone.change_type || 'Design Change',
                date: milestone.change_timestamp || milestone.created_at,
                status: milestone.status || 'Completed'
            }));

            // Helper function to calculate days remaining
            const calculateDaysRemaining = (dueDate: string) => {
                if (!dueDate) return null;
                const due = new Date(dueDate).getTime();
                const now = new Date().getTime();
                return Math.ceil((due - now) / 86400000);
            };

            // Enhanced project details processing
            const enhancedProjectsData = (projectsData || []).map((project: any) => ({
                // Basic Info
                id: project.id,
                title: project.title || project.name || 'Untitled Project',
                client: project.client || project.customerName || 'Unknown Client',
                type: project.type || project.projectType || 'Residential',
                
                // Dates
                startDate: (project as any).startDate || project.start_date || 'Not Set',
                dueDate: project.dueDate || project.due_date || 'Not Set',
                lastModified: project.lastModified || 'Not Set',
                
                // Progress & Status
                progress: project.progress || 0,
                status: project.status || 'Planning',
                stage: project.stage || 'Open Project/Lead',
                priority: project.priority || 'Medium',
                
                // Financial
                budget: project.budget || '$0',
                teamSize: project.teamSize || project.team_size || 0,
                
                // Team & Tasks
                assignee: project.assignee || project.assignTo || 'Unassigned',
                tasksCount: project.tasksCount || project.tasks || 0,
                completedTasks: project.completedTasks || project.completed_tasks || 0,
                
                // Additional Details
                description: project.description || 'No description available',
                address: project.address || 'Address not specified',
                
                // Calculated Fields
                completionRate: (project.tasksCount || 0) > 0 ? Math.round(((project.completedTasks || 0) / (project.tasksCount || 1)) * 100) : 0,
                isOverdue: project.dueDate && new Date(project.dueDate) < new Date(),
                daysRemaining: calculateDaysRemaining(project.dueDate)
            }));

            setPrintExportData({
                projects: enhancedProjectsData,
                teamMembers: teamMembersData,
                financialSummary: {
                    totalRevenue,
                    completedRevenue,
                    inProgressRevenue
                },
                projectStats,
                teamPerformance,
                milestones
            });
            
        } catch (error) {
            console.error('Error fetching print export data:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            setPrintExportError(`Failed to load data for print/export: ${errorMessage}`);
            
            // Set default empty data to prevent crashes
            setPrintExportData({
                projects: [],
                teamMembers: [],
                financialSummary: {
                    totalRevenue: 0,
                    completedRevenue: 0,
                    inProgressRevenue: 0
                },
                projectStats: {
                    total: 0,
                    completed: 0,
                    inProgress: 0,
                    review: 0,
                    planning: 0
                },
                teamPerformance: [],
                milestones: []
            });
        } finally {
            setPrintExportLoading(false);
        }
    };

    // Load projects on component mount
    useEffect(() => {
        fetchProjects();
        fetchProjectCounts();
        loadCustomStatuses();
        loadUpdatedProjects();
        fetchPrintExportData();
    }, []);

    // Update counts when projects change
    useEffect(() => {
        if (projects.length > 0) {
            fetchProjectCounts();
        }
    }, [projects]);


    // Add event listener for global custom fields modal
    useEffect(() => {
        const handleGlobalCustomFields = () => {
            setShowGlobalCustomFieldsModal(true);
        };

        window.addEventListener('openGlobalCustomFields', handleGlobalCustomFields);
        return () => {
            window.removeEventListener('openGlobalCustomFields', handleGlobalCustomFields);
        };
    }, []);

    // No longer subscribing to global custom fields store changes
    // Projects will only show their own custom fields

    // Safely try to access the sidebar context
    const sidebarToggle = () => {
        // Try to get the sidebar trigger button through DOM
        const sidebarTrigger = document.querySelector('[data-sidebar="trigger"]') as HTMLButtonElement;
        if (sidebarTrigger) {
            sidebarTrigger.click();
        }
    };

    // Handler for adding a new project
    const handleAddProject = async (newProject: Omit<Project, 'id'>) => {
        // Refresh projects from database after creating new project
        await fetchProjects();
        // Also refresh counts
        await fetchProjectCounts();
    };

    // Handler for saving custom fields
    const handleSaveCustomFields = async (projectId: number, fields: Array<{ label: string; value: string }>) => {
        try {
            // Convert visual ID back to database ID if needed
            let dbProjectId = projectId;
            if (projectId > 1000) {
                // This is a visual ID, convert to database ID
                dbProjectId = projectId - 1000;
            }
            
            // Call the API to save custom fields to database
            console.log('Making API request to:', '/api/project/custom-fields-save');
            console.log('Request data:', { project_id: dbProjectId, custom_fields_2: fields });
            
            const response = await apiClient.post('/project/custom-fields-save', {
                project_id: dbProjectId,
                custom_fields_2: fields  // Save as custom_fields_2 instead of custom_fields
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Update local state
                if (projectId === 0) {
                    // Global custom fields - store in localStorage for project details page
                    const existingGlobalFields = JSON.parse(localStorage.getItem('globalCustomFields') || '[]');
                    const newFields = fields.filter(f => !existingGlobalFields.some((e: any) => e.label === f.label));
                    const updatedGlobalFields = [...existingGlobalFields, ...newFields];
                    localStorage.setItem('globalCustomFields', JSON.stringify(updatedGlobalFields));

                    // Refresh projects from database to get updated custom fields
                    await fetchProjects();
                    // Also refresh counts
                    await fetchProjectCounts();
                } else {
                    // Individual project custom fields
                    setProjects(projects =>
                        projects.map(project =>
                            project.id === projectId
                                ? { ...project, addedCustomFields: fields }
                                : project
                        )
                    );
                }

                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Custom Fields 2 Saved Successfully!</p>
                            <p class="text-sm">${response.data.message}</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(response.data.message || 'Failed to save custom fields');
            }
        } catch (error: any) {
            console.error('Error saving custom fields:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Saving Custom Fields 2!</p>
                        <p class="text-sm">${(error as any).response?.data?.message || (error as any).message || 'Failed to save custom fields to database.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    // Handle status filter from dashboard cards
    const handleStatusFilter = (status: string) => {
        setTypeFilter(status);
        // Show notification about the filter
        const notification = document.createElement('div');
        notification.className = 'fixed bottom-4 right-4 bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded shadow-md z-50';
        notification.innerHTML = `
            <div class="flex items-center">
                <div class="py-1"><svg class="h-6 w-6 text-blue-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
                </svg></div>
                <div>
                    <p class="font-bold">Filter Applied</p>
                    <p class="text-sm">Projects filtered by status: ${status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                </div>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.remove();
        }, 3000);
    };

    // Handle status click from project list
    const handleStatusClick = (status: string) => {
        setSelectedStatuses(prev => {
            if (prev.includes(status)) {
                // Remove if already selected
                const newStatuses = prev.filter(s => s !== status);
                return newStatuses;
            } else {
                // Add if not selected
                return [...prev, status];
            }
        });
        
        // Show notification
        const notification = document.createElement('div');
        notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
        notification.innerHTML = `
            <div class="flex items-center">
                <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg></div>
                <div>
                    <p class="font-bold">Status Added to Filter</p>
                    <p class="text-sm">Status "${status}" has been added to your filter options</p>
                </div>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.remove();
        }, 3000);
    };

    // Handle status management
    const handleSaveStatuses = async (statuses: string[]) => {
        try {
            // Save to localStorage for now (you can implement backend API later)
            localStorage.setItem('customProjectStatuses', JSON.stringify(statuses));
            setCustomStatuses(statuses);
            
            // Show success message
            const notification = document.createElement('div');
            notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
            notification.innerHTML = `
                <div class="flex items-center gap-2">
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                    </svg>
                    <span>Statuses saved successfully!</span>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 3000);
        } catch (error) {
            console.error('Error saving statuses:', error);
        }
    };

    // Load custom statuses from localStorage
    const loadCustomStatuses = () => {
        try {
            const saved = localStorage.getItem('customProjectStatuses');
            if (saved) {
                setCustomStatuses(JSON.parse(saved));
            }
        } catch (error) {
            console.error('Error loading custom statuses:', error);
        }
    };

    // Load updated projects from localStorage
    const loadUpdatedProjects = () => {
        try {
            const saved = localStorage.getItem('updatedProjects');
            if (saved) {
                const updatedProjects = JSON.parse(saved);
                setProjects(updatedProjects);
            }
        } catch (error) {
            console.error('Error loading updated projects:', error);
        }
    };

    // Handle project status update from project list
    const handleUpdateProjectStatus = (projectId: number, newStatus: string) => {
        setProjects(prev => {
            const updatedProjects = prev.map(project => 
                project.id === projectId ? { ...project, stage: newStatus } : project
            );
            // Save to localStorage
            localStorage.setItem('updatedProjects', JSON.stringify(updatedProjects));
            return updatedProjects;
        });
        
        // Show success notification
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50';
        notification.innerHTML = `
            <div class="flex items-center gap-2">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                </svg>
                <span>Project status updated!</span>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    };

    // Apply ClickUp-style filters
    const applyClickUpFilters = (project: Project) => {
        if (activeFilters.length === 0) return true;

        return activeFilters.every(filter => {
            const fieldValue = (project as any)[filter.field];
            const conditionValue = filter.value;

            switch (filter.operator) {
                case 'is':
                    return fieldValue?.toString().toLowerCase() === conditionValue.toString().toLowerCase();
                case 'is not':
                    return fieldValue?.toString().toLowerCase() !== conditionValue.toString().toLowerCase();
                case 'contains':
                    return fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'does not contain':
                    return !fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'is empty':
                    return !fieldValue || fieldValue.toString().trim() === '';
                case 'is not empty':
                    return fieldValue && fieldValue.toString().trim() !== '';
                case 'greater than':
                    return Number(fieldValue) > Number(conditionValue);
                case 'less than':
                    return Number(fieldValue) < Number(conditionValue);
                default:
                    return true;
            }
        });
    };

    // Apply filters to projects
    const filteredProjects = projects.filter((project) => {
        // Apply search filter
        const matchesSearch =
            searchQuery === '' ||
            project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.client.toLowerCase().includes(searchQuery.toLowerCase());

        // Apply stage filter (first dropdown - labeled as "Stage")
        const matchesStage = (() => {
            if (typeFilter === 'all') return true;

            // Add null safety check for stage
            const stage = project.stage || '';

            // First check if it's a custom status
            if (customStatuses.includes(typeFilter)) {
                return stage === typeFilter;
            }

            switch (typeFilter) {
                case 'open-projects-leads':
                    return stage.toLowerCase().includes('open') ||
                           stage.toLowerCase().includes('lead');
                case 'active-in-progress':
                    return stage.toLowerCase().includes('active') ||
                           stage.toLowerCase().includes('progress');
                case 'completed':
                    return stage.toLowerCase().includes('complete');
                case 'archive':
                    return stage.toLowerCase().includes('archive');
                default:
                    return true;
            }
        })();

        // Apply status filter (second dropdown - labeled as "Statuses")
        const matchesStatus = (() => {
            if (statusFilter === 'all') return true;

            // Add null safety check for stage
            const stage = project.stage || '';

            // First check if it's a custom status
            if (customStatuses.includes(statusFilter)) {
                return stage === statusFilter;
            }

            switch (statusFilter) {
                case 'to-do':
                    return stage.toLowerCase().includes('open') || stage.toLowerCase().includes('lead');
                case 'in-progress':
                    return stage.toLowerCase().includes('active') || stage.toLowerCase().includes('progress');
                case 'review':
                    return stage.toLowerCase().includes('review') ||
                           (project.progress >= 75 && project.progress < 100);
                case 'completed':
                    return stage.toLowerCase().includes('complete') || project.progress === 100;
                default:
                    // Handle custom columns
                    if (customColumns.includes(statusFilter)) {
                        return stage.toLowerCase() === statusFilter.toLowerCase();
                    }
                    return true;
            }
        })();

        // Apply advanced filters
        const matchesPriority = advancedFilters.priority === 'all' || project.priority.toLowerCase() === advancedFilters.priority.toLowerCase();
        const matchesAssignee = advancedFilters.assignee === 'all' || project.assignee.toLowerCase().includes(advancedFilters.assignee.toLowerCase());
        const matchesTeamSize = advancedFilters.teamSize === 'all' || project.teamSize.toString() === advancedFilters.teamSize;
        const matchesProgress = advancedFilters.progress === 'all' || project.progress.toString() === advancedFilters.progress;

        // Apply ClickUp-style filters
        const matchesClickUpFilters = applyClickUpFilters(project);

        // Apply selected statuses filter
        const matchesSelectedStatuses = selectedStatuses.length === 0 || selectedStatuses.includes(project.stage);

        return matchesSearch && matchesStage && matchesStatus && matchesPriority && matchesAssignee && matchesTeamSize && matchesProgress && matchesClickUpFilters && matchesSelectedStatuses;
    });

    // Toggle group collapse/expand
    const toggleGroup = (groupName: string) => {
        const newCollapsedGroups = new Set(collapsedGroups);
        if (newCollapsedGroups.has(groupName)) {
            newCollapsedGroups.delete(groupName);
        } else {
            newCollapsedGroups.add(groupName);
        }
        setCollapsedGroups(newCollapsedGroups);
    };

    // Expand all groups
    const expandAllGroups = () => {
        setCollapsedGroups(new Set());
    };

    // Collapse all groups
    const collapseAllGroups = () => {
        const groupedProjects = getGroupedProjects();
        const allGroupNames = Object.keys(groupedProjects);
        setCollapsedGroups(new Set(allGroupNames));
    };

    // Load custom fields from localStorage
    const [projectCustomFields, setProjectCustomFields] = useState<Array<{ label: string; value: string; projectId: number; projectTitle: string }>>([]);

    // Load custom fields on component mount and listen for changes
    useEffect(() => {
        const loadCustomFields = () => {
            const storedCustomFields = localStorage.getItem('projectCustomFields');
            if (storedCustomFields) {
                try {
                    const customFields = JSON.parse(storedCustomFields);
                    setProjectCustomFields(customFields);
                } catch (error) {
                    console.error('Error parsing project custom fields:', error);
                }
            }
        };

        // Load initially
        loadCustomFields();

        // Listen for storage changes
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'projectCustomFields') {
                loadCustomFields();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        // Also listen for custom events (for same-tab updates)
        const handleCustomFieldsUpdate = () => {
            loadCustomFields();
        };

        window.addEventListener('customFieldsUpdated', handleCustomFieldsUpdate);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('customFieldsUpdated', handleCustomFieldsUpdate);
        };
    }, []);

    // Add custom column
    const addCustomColumn = (columnName: string) => {
        if (columnName.trim() && !customColumns.includes(columnName.trim())) {
            setCustomColumns([...customColumns, columnName.trim()]);
        }
        setShowColumnModal(false);
    };

    // Toggle column visibility
    const toggleColumn = (columnName: string, isVisible: boolean) => {
        if (isVisible) {
            setVisibleColumns(prev => [...prev, columnName]);
        } else {
            setVisibleColumns(prev => prev.filter(col => col !== columnName));
        }
    };

    // Remove custom column
    const removeCustomColumn = (columnName: string) => {
        setCustomColumns(customColumns.filter(col => col !== columnName));
    };

    // Update advanced filters
    const updateAdvancedFilter = (filterType: string, value: string) => {
        setAdvancedFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
    };

    // Group projects based on groupBy setting
    const getGroupedProjects = () => {
        if (groupBy === 'none') {
            return { 'All Projects': filteredProjects };
        }

        if (groupBy === 'status') {
            const groups: { [key: string]: Project[] } = {
                'To Do': [],
                'In Progress': [],
                'Review': [],
                'Complete': []
            };

            // Add custom statuses as groups
            customStatuses.forEach(status => {
                groups[status] = [];
            });

            filteredProjects.forEach(project => {
                // Check if project has a custom status first
                if (customStatuses.includes(project.stage)) {
                    groups[project.stage].push(project);
                } else if (project.progress < 25) {
                    groups['To Do'].push(project);
                } else if (project.progress < 75) {
                    groups['In Progress'].push(project);
                } else if (project.progress < 100) {
                    groups['Review'].push(project);
                } else {
                    groups['Complete'].push(project);
                }
            });

            return groups;
        }

        if (groupBy === 'stage') {
            const groups: { [key: string]: Project[] } = {
                'Archive': [],
                'Open Project/Lead': [],
                'Active/In Progress': [],
                'Complete': []
            };

            // Add custom statuses as groups
            customStatuses.forEach(status => {
                groups[status] = [];
            });

            filteredProjects.forEach(project => {
                // Add null safety check for stage
                const stage = project.stage || '';

                // Check if project has a custom status first
                if (customStatuses.includes(stage)) {
                    groups[stage].push(project);
                } else if (stage.toLowerCase().includes('archive')) {
                    groups['Archive'].push(project);
                } else if (stage.toLowerCase().includes('open') || stage.toLowerCase().includes('lead')) {
                    groups['Open Project/Lead'].push(project);
                } else if (stage.toLowerCase().includes('active') || stage.toLowerCase().includes('progress')) {
                    groups['Active/In Progress'].push(project);
                } else if (stage.toLowerCase().includes('complete')) {
                    groups['Complete'].push(project);
                } else {
                    groups['Open Project/Lead'].push(project); // Default fallback
                }
            });

            return groups;
        }

        return { 'All Projects': filteredProjects };
    };

    // Function to render the appropriate view based on viewMode
    const renderProjectView = () => {
        const groupedProjects = getGroupedProjects();

        const renderGroupedView = (projects: Project[]) => {
        switch (viewMode) {
            case 'grid':
                return (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
                            {projects.map((project) => (
                            <ProjectCard 
                                key={project.id} 
                                project={project} 
                                onStatusClick={handleStatusClick}
                                selectedStatuses={selectedStatuses}
                                customStatuses={customStatuses}
                                onUpdateProjectStatus={handleUpdateProjectStatus}
                            />
                        ))}
                    </div>
                );
            case 'list':
                return <ProjectListTable
                    projects={projects}
                    customColumns={customColumns}
                    visibleColumns={visibleColumns}
                    onRemoveColumn={removeCustomColumn}
                    projectCustomFields={projectCustomFields}
                    onStatusClick={handleStatusClick}
                    selectedStatuses={selectedStatuses}
                    customStatuses={customStatuses}
                    onUpdateProjectStatus={handleUpdateProjectStatus}
                />;
            default:
                return (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
                            {projects.map((project) => (
                            <ProjectCard 
                                key={project.id} 
                                project={project} 
                                onStatusClick={handleStatusClick}
                                selectedStatuses={selectedStatuses}
                                customStatuses={customStatuses}
                                onUpdateProjectStatus={handleUpdateProjectStatus}
                            />
                        ))}
                    </div>
                );
        }
        };

        // For kanban, calendar, and gantt views, don't apply grouping
        if (viewMode === 'kanban') {
            return <KanbanBoardView projects={filteredProjects} customColumns={customColumns} />;
        }
        if (viewMode === 'calendar') {
            return <CalendarView projects={filteredProjects} />;
        }
        if (viewMode === 'gantt') {
            return <GanttChartView projects={filteredProjects} />;
        }

        // For grid and list views, apply grouping
        if (groupBy === 'none') {
            return renderGroupedView(filteredProjects);
        }

        return (
            <div className="space-y-6">
                {Object.entries(groupedProjects).map(([groupName, groupProjects]) => (
                    groupProjects.length > 0 && (
                        <div key={groupName} className="space-y-4">
                            <div
                                className="flex items-center justify-between cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                                onClick={() => toggleGroup(groupName)}
                            >
                                <div className="flex items-center gap-2">
                                    {collapsedGroups.has(groupName) ? (
                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                    )}
                                    <h3 className="text-lg font-semibold text-foreground">{groupName}</h3>
                                </div>
                                <Badge variant="secondary" className="text-sm">
                                    {groupProjects.length} {groupProjects.length === 1 ? 'project' : 'projects'}
                                </Badge>
                            </div>
                            {!collapsedGroups.has(groupName) && (
                                <div className="pl-6">
                                    {renderGroupedView(groupProjects)}
                                </div>
                            )}
                        </div>
                    )
                ))}
            </div>
        );
    };

    // Apply workflow template function
    const applyWorkflowTemplate = () => {
        // Find the selected workflow template
        const selectedTemplate = workflowTemplates.find((template) => template.id === selectedWorkflow);

        if (selectedTemplate) {
            // For UI-level functionality, show a success notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Workflow Applied</p>
                        <p class="text-sm">${selectedTemplate.name} template has been applied successfully.</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);

            // Remove notification after 3 seconds
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }

        // Close the modal
        setShowWorkflowModal(false);
        // Reset selected workflow
        setSelectedWorkflow(null);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                                        <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Project Dashboard</h1>
                        <p className="mt-1 text-muted-foreground">Monitor and manage all your projects in one place</p>

                    </div>
                    <div className="mb-13 flex items-end gap-2">
                        {/* <Button variant="outline" onClick={() => setShowWorkflowModal(true)}>
                            <LayoutDashboard className="mr-1 h-3 w-3" />
                            Workflows
                        </Button> */}
                        <Button
                            variant="outline"
                            onClick={() => {
                                window.location.href = '/users';
                            }}
                        >
                            <Users className="mr-1 h-3 w-3" />
                            Team Members
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => {
                                // Open global custom fields modal directly
                                const event = new CustomEvent('openGlobalCustomFields');
                                window.dispatchEvent(event);
                            }}
                        >
                            <Settings className="mr-1 h-3 w-3" />
                            Global Custom Fields
                        </Button>
                        <Button variant="outline" onClick={() => setShowSettingsModal(true)}>
                            <Settings className="mr-1 h-3 w-3" />
                            Settings
                        </Button>
                        <Button onClick={() => setShowNewProjectModal(true)}>
                            <Plus className="mr-1 h-3 w-3" />
                            New Project
                        </Button>
                    </div>
                </div>



                {/* Stats overview with improved spacing and tablet responsiveness */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-4">

                    <DashboardCard
                        title="Open Projects/Leads"
                        count={projectCounts.openProjects}
                        icon={Box}
                        projects={projects.filter((p) => (p.stage || '') === 'Open Project/Lead')}
                        onSaveCustomFields={handleSaveCustomFields}
                        onStatusFilter={handleStatusFilter}
                        onOpenStatusModal={() => setShowStatusModal(true)}
                        isLoading={countsLoading}
                    />

                    <DashboardCard
                        title="Active/In Progress"
                        count={projectCounts.activeProjects}
                        icon={Clock}
                        projects={projects.filter((p) => (p.stage || '') === 'Active/In Progress')}
                        onSaveCustomFields={handleSaveCustomFields}
                        onStatusFilter={handleStatusFilter}
                        onOpenStatusModal={() => setShowStatusModal(true)}
                        isLoading={countsLoading}
                    />

                    <DashboardCard
                        title="Completed"
                        count={projectCounts.completedProjects}
                        icon={CheckCircle2}
                        projects={projects.filter((p) => (p.stage || '') === 'Complete')}
                        onSaveCustomFields={handleSaveCustomFields}
                        onStatusFilter={handleStatusFilter}
                        onOpenStatusModal={() => setShowStatusModal(true)}
                        isLoading={countsLoading}
                    />

                    <DashboardCard
                        title="Archive"
                        count={projectCounts.archivedProjects}
                        icon={Users}
                        projects={projects.filter((p) => (p.stage || '') === 'Archive')}
                        onSaveCustomFields={handleSaveCustomFields}
                        onStatusFilter={handleStatusFilter}
                        onOpenStatusModal={() => setShowStatusModal(true)}
                        isLoading={countsLoading}
                    />

                </div>


                {/* Main content tabs with improved spacing */}
                <Tabs defaultValue="projects" className="max-w-full overflow-hidden rounded-lg bg-card p-4 shadow-sm md:p-6">
                    <TabsList className="mb-4 flex w-full overflow-x-auto md:mb-6">
                        <TabsTrigger value="projects">Projects</TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                        <TabsTrigger value="print-export">Print & Export</TabsTrigger>
                    </TabsList>

                    {/* Projects tab */}

                    <TabsContent value="projects" className="space-y-4 overflow-x-auto md:space-y-6">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Project Overview</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Manage and track all your renovation and construction projects</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="rounded-md border">
                                    <Button
                                        variant={viewMode === 'list' ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('list')}
                                        className="rounded-none rounded-l-md"
                                    >
                                        <List className="h-4 w-4 mr-2" />
                                        List
                                    </Button>
                                    <Button
                                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('grid')}
                                        className="rounded-none"
                                    >
                                        <Grid className="h-4 w-4 mr-2" />
                                        Grid
                                    </Button>
                                    <Button
                                        variant={viewMode === 'kanban' ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('kanban')}
                                        className="rounded-none"
                                    >
                                        <LayoutDashboard className="h-4 w-4 mr-2" />
                                        Kanban
                                    </Button>
                                    <Button
                                        variant={viewMode === 'calendar' ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('calendar')}
                                        className="rounded-none"
                                    >
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Calendar
                                    </Button>
                                    <Button
                                        variant={viewMode === 'gantt' ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setViewMode('gantt')}
                                        className="rounded-none rounded-r-md"
                                    >
                                        <BarChart3 className="h-4 w-4 mr-2" />
                                        Gantt
                                    </Button>
                                </div>
                            </div>
                        </div>


                        {/* Project filters with improved spacing */}
                        <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                            <ProjectFilters
                                statusFilter={statusFilter}
                                setStatusFilter={setStatusFilter}
                                typeFilter={typeFilter}
                                setTypeFilter={setTypeFilter}
                                searchQuery={searchQuery}
                                setSearchQuery={setSearchQuery}
                                onColumnClick={() => setShowColumnModal(true)}
                                onFilterClick={() => setShowClickUpFilter(true)}
                                customColumns={customColumns}
                                onAddColumn={addCustomColumn}
                                onToggleColumn={toggleColumn}
                                visibleColumns={visibleColumns}
                                viewMode={viewMode}
                                customStatuses={customStatuses}
                            />
                        </div>

                        {/* Selected Status Filters */}
                        {selectedStatuses.length > 0 && (
                            <div className="rounded-lg border bg-blue-50 p-3 md:p-4 dark:bg-blue-900/20">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100">Active Status Filters</h3>
                                    <button
                                        onClick={() => setSelectedStatuses([])}
                                        className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                                    >
                                        Clear All
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedStatuses.map((status) => (
                                        <Badge
                                            key={status}
                                            variant="outline"
                                            className="bg-blue-100 text-blue-800 border-blue-300 cursor-pointer hover:bg-blue-200 transition-colors"
                                            onClick={() => handleStatusClick(status)}
                                        >
                                            {status} Ã—
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Group By Controls - Only show for grid and list views */}
                        {(viewMode === 'grid' || viewMode === 'list') && (
                            <div className="flex flex-wrap items-center gap-3 mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-foreground">Group by:</span>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" size="sm">
                                                {groupBy === 'none' ? 'None' : groupBy === 'status' ? 'Status' : 'Stage'}
                                                <ChevronDown className="ml-2 h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="start">
                                            <DropdownMenuItem onClick={() => setGroupBy('none')}>
                                                None
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setGroupBy('status')}>
                                                Status
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setGroupBy('stage')}>
                                                Stage
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                {/* Expand/Collapse All buttons - Only show when grouping is active */}
                                {groupBy !== 'none' && (
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={expandAllGroups}
                                            className="text-xs"
                                        >
                                            Expand All
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={collapseAllGroups}
                                            className="text-xs"
                                        >
                                            Collapse All
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Project view */}
                        <div className="mt-4 md:mt-6">
                            {loading ? (
                                <div className="flex items-center justify-center py-8">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                        <p className="mt-2 text-muted-foreground">Loading projects...</p>
                                    </div>
                                </div>
                            ) : (
                                renderProjectView()
                            )}
                        </div>
                    </TabsContent>

                    {/* Activity tab with enhanced functionality */}
                    <TabsContent value="activity" className="space-y-6 overflow-x-auto">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Project Activity</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Track all actions, comments, and updates across projects</p>
                            </div>
                            <Select>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="All Activities" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Activities</SelectItem>
                                    <SelectItem value="updates">Updates</SelectItem>
                                    <SelectItem value="comments">Comments</SelectItem>
                                    <SelectItem value="uploads">Uploads</SelectItem>
                                    <SelectItem value="completions">Completions</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Enhanced Activity Log Component */}
                        <EnhancedActivityLog 
                            activities={recentActivities} 
                            project={{
                                id: 1,
                                title: 'Sample Project',
                                status: 'Under Progress' as const,
                                stage: 'Active',
                                client: {
                                    name: 'Sample Client',
                                    email: 'client@example.com',
                                    phone: '+1-555-0123',
                                    address: '123 Main St, City, State'
                                },
                                description: 'Sample project description',
                                type: 'Renovation',
                                startDate: '2024-01-01',
                                endDate: '2024-06-30'
                            }}
                        />
                    </TabsContent>

                    {/* Print & Export tab */}
                    <TabsContent value="print-export" className="space-y-6 overflow-x-auto">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Print & Export</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Generate reports and export project data</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Button variant="outline" onClick={fetchPrintExportData} disabled={printExportLoading}>
                                    <RefreshCw className={`mr-2 h-4 w-4 ${printExportLoading ? 'animate-spin' : ''}`} />
                                    {printExportLoading ? 'Loading...' : 'Refresh Data'}
                                </Button>
                                <Button variant="outline" onClick={() => window.print()}>
                                    <Printer className="mr-2 h-4 w-4" />
                                    Print
                                </Button>
                                <Button onClick={exportToPDF} disabled={printExportLoading}>
                                    <Download className="mr-2 h-4 w-4" />
                                    {printExportLoading ? 'Generating PDF...' : 'Export PDF'}
                                </Button>
                                <Button variant="outline" onClick={exportToPDFPrint}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Print PDF
                                </Button>
                            </div>
                        </div>

                        {/* Error Display */}
                        {printExportError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
                                <div className="flex items-center">
                                    <div className="text-red-800 dark:text-red-200">
                                        <strong>Error:</strong> {printExportError}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Project Report Preview */}
                        <Card className="shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Project Report Preview</CardTitle>
                                <CardDescription className="text-muted-foreground">Comprehensive overview of all projects and their status</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Project Summary */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                        <h3 className="font-semibold text-foreground">Total Projects</h3>
                                        <p className="text-2xl font-bold text-foreground">
                                            {printExportLoading ? '...' : printExportData.projectStats.total}
                                        </p>
                                        <p className="text-sm text-muted-foreground">Active projects</p>
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                        <h3 className="font-semibold text-foreground">Total Budget</h3>
                                        <p className="text-2xl font-bold text-foreground">
                                            {printExportLoading ? '...' : `$${printExportData.financialSummary.totalRevenue.toLocaleString()}`}
                                        </p>
                                        <p className="text-sm text-muted-foreground">Combined budget</p>
                                    </div>
                                    <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                        <h3 className="font-semibold text-foreground">Team Members</h3>
                                        <p className="text-2xl font-bold text-foreground">
                                            {printExportLoading ? '...' : printExportData.teamMembers.length}
                                        </p>
                                        <p className="text-sm text-muted-foreground">Active team</p>
                                    </div>
                                </div>

                                {/* Enhanced Project Summary */}
                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-foreground">Project Summary</h3>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                        {printExportData.projects.slice(0, 6).map((project: any) => (
                                            <div key={project.id} className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                                <div className="flex items-start justify-between mb-2">
                                                    <h4 className="font-semibold text-foreground text-sm">{project.title}</h4>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                        project.status === 'Win' ? 'bg-green-100 text-green-800' :
                                                        project.status === 'Under Progress' ? 'bg-blue-100 text-blue-800' :
                                                        project.status === 'Review' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {project.status}
                                                    </span>
                                                </div>
                                                <div className="space-y-1 text-xs text-muted-foreground">
                                                    <div><strong>Client:</strong> {project.client}</div>
                                                    <div><strong>Type:</strong> {project.type}</div>
                                                    <div><strong>Budget:</strong> {project.budget}</div>
                                                    <div><strong>Assignee:</strong> {project.assignee}</div>
                                                    <div><strong>Tasks:</strong> {project.completedTasks}/{project.tasksCount} ({project.completionRate}%)</div>
                                                    <div><strong>Due:</strong> {project.dueDate}</div>
                                                    {project.daysRemaining !== null && (
                                                        <div className={`${project.daysRemaining < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                                            <strong>Status:</strong> {project.daysRemaining < 0 ? 'Overdue' : `${project.daysRemaining} days left`}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="mt-3">
                                                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                                        <span>Progress</span>
                                                        <span>{project.progress}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className={`h-2 rounded-full transition-all duration-300 ${
                                                                project.progress === 100 ? 'bg-green-500' :
                                                                project.progress >= 70 ? 'bg-blue-500' :
                                                                project.progress >= 40 ? 'bg-yellow-500' : 'bg-gray-500'
                                                            }`}
                                                            style={{ width: `${project.progress}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Project Details Table */}
                                            <div>
                                    <h3 className="mb-4 text-lg font-semibold text-foreground">Detailed Project Information</h3>
                                    <div className="overflow-x-auto rounded-lg border border-border">
                                        <table className="w-full min-w-max" style={{ minWidth: `${1200 + (visibleColumns.filter(col => !['Project', 'Client', 'Type', 'Assignee', 'Progress', 'Priority', 'Status', 'Custom Fields 2'].includes(col)).length * 150)}px` }}>
                                            <thead>
                                                <tr className="border-b border-border bg-muted">
                                                    <th className="p-4 text-left font-medium text-foreground">Project</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Client</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Type</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Status</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Progress</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Budget</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Assignee</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Tasks</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Due Date</th>
                                                    <th className="p-4 text-left font-medium text-foreground">Priority</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {printExportLoading ? (
                                                    <tr>
                                                        <td colSpan={10} className="p-4 text-center text-muted-foreground">
                                                            Loading project data...
                                                        </td>
                                                    </tr>
                                                ) : printExportData.projects.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={10} className="p-4 text-center text-muted-foreground">
                                                            No projects found
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    printExportData.projects.map((project: any) => (
                                                        <tr key={project.id}>
                                                            <td className="p-4 text-sm font-medium text-foreground">
                                                                <div>
                                                                    <div className="font-semibold">{project.title}</div>
                                                                    <div className="text-xs text-muted-foreground">{project.type}</div>
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-foreground">{project.client}</td>
                                                            <td className="p-4 text-sm text-foreground">{project.type}</td>
                                                            <td className="p-4">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                    project.status === 'Win' ? 'bg-green-100 text-green-800' :
                                                                    project.status === 'Under Progress' ? 'bg-blue-100 text-blue-800' :
                                                                    project.status === 'Review' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                    {project.status}
                                                                </span>
                                                            </td>
                                                            <td className="p-4">
                                                                <div className="flex items-center space-x-2">
                                                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                                                        <div
                                                                            className={`h-2 rounded-full transition-all duration-300 ${
                                                                                project.progress === 100 ? 'bg-green-500' :
                                                                                project.progress >= 70 ? 'bg-blue-500' :
                                                                                project.progress >= 40 ? 'bg-yellow-500' : 'bg-gray-500'
                                                                            }`}
                                                                            style={{ width: `${project.progress}%` }}
                                                                        />
                                                                    </div>
                                                                    <span className="text-xs text-muted-foreground w-8">{project.progress}%</span>
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-foreground">{project.budget}</td>
                                                            <td className="p-4 text-sm text-foreground">{project.assignee}</td>
                                                            <td className="p-4 text-sm text-foreground">
                                                                <div>
                                                                    <div>{project.completedTasks}/{project.tasksCount}</div>
                                                                    <div className="text-xs text-muted-foreground">{project.completionRate}% complete</div>
                                                                </div>
                                                            </td>
                                                            <td className="p-4 text-sm text-foreground">
                                                                <div>
                                                                    <div>{project.dueDate}</div>
                                                                    {project.daysRemaining !== null && (
                                                                        <div className={`text-xs ${project.daysRemaining < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                                                            {project.daysRemaining < 0 ? 'Overdue' : `${project.daysRemaining} days left`}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="p-4">
                                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                                    project.priority === 'High' ? 'bg-red-100 text-red-800' :
                                                                    project.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-green-100 text-green-800'
                                                                }`}>
                                                                    {project.priority}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                        </div>
                                    </div>

                                {/* Financial Summary */}
                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-foreground">Financial Summary</h3>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                            <h4 className="font-medium text-foreground">Revenue Overview</h4>
                                            <div className="mt-2 space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">Total Revenue</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `$${printExportData.financialSummary.totalRevenue.toLocaleString()}`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">Completed Projects</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `$${printExportData.financialSummary.completedRevenue.toLocaleString()}`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">In Progress</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `$${printExportData.financialSummary.inProgressRevenue.toLocaleString()}`}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                            <h4 className="font-medium text-foreground">Project Status Distribution</h4>
                                            <div className="mt-2 space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">Completed</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `${printExportData.projectStats.completed} projects`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">In Progress</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `${printExportData.projectStats.inProgress} projects`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">Review</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `${printExportData.projectStats.review} projects`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-sm text-muted-foreground">Planning</span>
                                                    <span className="text-sm font-medium text-foreground">
                                                        {printExportLoading ? '...' : `${printExportData.projectStats.planning} projects`}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Team Performance */}
                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-foreground">Team Performance</h3>
                                    <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                                        {printExportLoading ? (
                                            <div className="text-center text-muted-foreground">Loading team data...</div>
                                        ) : printExportData.teamPerformance.length === 0 ? (
                                            <div className="text-center text-muted-foreground">No team members found</div>
                                        ) : (
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                                {printExportData.teamPerformance.slice(0, 6).map((member: any, index: number) => (
                                                    <div key={index}>
                                                        <h4 className="font-medium text-foreground">{member.name}</h4>
                                                        <p className="text-sm text-muted-foreground">{member.role}</p>
                                                        <p className="text-sm font-medium text-foreground">{member.activeProjects} active projects</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Recent Milestones */}
                                <div>
                                    <h3 className="mb-4 text-lg font-semibold text-foreground">Recent Milestones</h3>
                                    <div className="space-y-3">
                                        {printExportLoading ? (
                                            <div className="text-center text-muted-foreground">Loading milestones...</div>
                                        ) : printExportData.milestones.length === 0 ? (
                                            <div className="text-center text-muted-foreground">No milestones found</div>
                                        ) : (
                                            printExportData.milestones.map((milestone: any, index: number) => (
                                                <div key={index} className="flex items-center justify-between rounded-lg border border-border bg-muted p-3 dark:bg-slate-700/50">
                                                    <div>
                                                        <p className="font-medium text-foreground">{milestone.title}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {milestone.status === 'Completed' ? 'Completed' : 'Started'} on {new Date(milestone.date).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <Badge variant="outline" className={
                                                        milestone.status === 'Completed' 
                                                            ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                                                            : 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                                                    }>
                                                        {milestone.status}
                                                    </Badge>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Modals */}
            <WorkflowTemplateModal
                isOpen={showWorkflowModal}
                onClose={() => setShowWorkflowModal(false)}
                templates={workflowTemplates}
                selectedTemplate={selectedWorkflow}
                setSelectedTemplate={setSelectedWorkflow}
                onApply={applyWorkflowTemplate}
            />

            <ProjectSettingsModal isOpen={showSettingsModal} onClose={() => setShowSettingsModal(false)} />

            <NewProjectModal isOpen={showNewProjectModal} onClose={() => setShowNewProjectModal(false)} onSave={handleAddProject} />

            <GlobalCustomFieldsModal
                isOpen={showGlobalCustomFieldsModal}
                onClose={() => setShowGlobalCustomFieldsModal(false)}
                onSaveFields={handleSaveCustomFields}
                projects={projects}
            />

            {/* Custom Column Modal */}
            <Dialog open={showColumnModal} onOpenChange={setShowColumnModal}>
                <DialogContent className="bg-card border-border">
                    <DialogHeader>
                        <DialogTitle className="text-foreground">Add Custom Column</DialogTitle>

                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="columnName" className="text-foreground">Column Name</Label>
                            <Input
                                id="columnName"
                                placeholder="Enter column name..."
                                className="bg-background border-border text-foreground"
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        const input = e.target as HTMLInputElement;
                                        addCustomColumn(input.value);
                                    }
                                }}
                            />
                        </div>
                        {customColumns.length > 0 && (
                            <div>
                                <Label className="text-foreground">Existing Custom Columns</Label>
                                <div className="space-y-2">
                                    {customColumns.map((column) => (
                                        <div key={column} className="flex items-center justify-between rounded-md border border-border bg-muted p-2">
                                            <span className="text-foreground">{column}</span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeCustomColumn(column)}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowColumnModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={() => {
                            const input = document.getElementById('columnName') as HTMLInputElement;
                            addCustomColumn(input?.value || '');
                        }}>
                            Add Column
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ClickUp-style Filter Modal */}
            <Dialog open={showClickUpFilter} onOpenChange={setShowClickUpFilter}>
                <DialogContent className="max-w-4xl bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle> Filters</DialogTitle>

                    </DialogHeader>
                    <ClickUpFilterModalContent
                        projects={projects}
                        activeFilters={activeFilters}
                        setActiveFilters={setActiveFilters}
                        onClose={() => setShowClickUpFilter(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Advanced Filter Modal */}
            <Dialog open={showFilterModal} onOpenChange={setShowFilterModal}>
                <DialogContent className="max-w-2xl bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle>Advanced Filters</DialogTitle>
                        <DialogDescription>
                            Apply additional filters to narrow down your project list.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                            <Label htmlFor="priority">Priority</Label>
                            <Select value={advancedFilters.priority} onValueChange={(value) => updateAdvancedFilter('priority', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Priorities</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="assignee">Assignee</Label>
                            <Select value={advancedFilters.assignee} onValueChange={(value) => updateAdvancedFilter('assignee', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Assignees</SelectItem>
                                    <SelectItem value="john">John Smith</SelectItem>
                                    <SelectItem value="sarah">Sarah Johnson</SelectItem>
                                    <SelectItem value="mike">Mike Davis</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="teamSize">Team Size</Label>
                            <Select value={advancedFilters.teamSize} onValueChange={(value) => updateAdvancedFilter('teamSize', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select team size" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Sizes</SelectItem>
                                    <SelectItem value="1">1 person</SelectItem>
                                    <SelectItem value="2">2 people</SelectItem>
                                    <SelectItem value="3">3 people</SelectItem>
                                    <SelectItem value="4">4+ people</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="progress">Progress</Label>
                            <Select value={advancedFilters.progress} onValueChange={(value) => updateAdvancedFilter('progress', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select progress" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Progress</SelectItem>
                                    <SelectItem value="0">0%</SelectItem>
                                    <SelectItem value="25">25%</SelectItem>
                                    <SelectItem value="50">50%</SelectItem>
                                    <SelectItem value="75">75%</SelectItem>
                                    <SelectItem value="100">100%</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setAdvancedFilters({
                                priority: 'all',
                                assignee: 'all',
                                budget: 'all',
                                dueDate: 'all',
                                teamSize: 'all',
                                progress: 'all'
                            });
                        }}>
                            Clear All
                        </Button>
                        <Button onClick={() => setShowFilterModal(false)}>
                            Apply Filters
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <StatusManagementModal 
                isOpen={showStatusModal} 
                onClose={() => setShowStatusModal(false)} 
                onSaveStatuses={handleSaveStatuses}
                existingStatuses={customStatuses}
            />
        </AppLayout>
    );
}

// Kanban Board View with enhanced tablet responsiveness
const KanbanBoardView = ({ projects, customColumns = [] }: { projects: Project[]; customColumns?: string[] }) => {
    const [draggedProject, setDraggedProject] = useState<Project | null>(null);
    const [projectStates, setProjectStates] = useState<Project[]>(projects);
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

    // Update columns to match the top summary cards
    const columns = [
        'Open Projects/Leads',
        'Active/In Progress',
        'Completed',
        'Archive',
        ...customColumns
    ];

    // Update project states when props change
    useEffect(() => {
        setProjectStates(projects);
    }, [projects]);

    // Update logic to match summary cards
    const getColumnProjects = (columnId: string) => {
        switch (columnId) {
            case 'Open Projects/Leads':
                return projectStates.filter(
                    (p) =>
                        p.stage === 'Open Project/Lead'
                );
            case 'Active/In Progress':
                return projectStates.filter(
                    (p) =>
                        p.stage === 'Active/In Progress'
                );
            case 'Completed':
                return projectStates.filter((p) => p.stage === 'Complete');
            case 'Archive':
                return projectStates.filter(
                    (p) => p.stage === 'Archive'
                );
            default:
                if (customColumns.includes(columnId)) {
                    return projectStates.filter(
                        (p) => (p.stage || '').toLowerCase() === columnId.toLowerCase()
                    );
                }
                return [];
        }
    };

    const handleDragStart = (e: React.DragEvent, project: Project) => {
        setDraggedProject(project);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', project.id.toString());
    };

    const handleDragOver = (e: React.DragEvent, column: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverColumn(column);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOverColumn(null);
    };

    const handleDrop = (e: React.DragEvent, targetColumn: string) => {
        e.preventDefault();
        setDragOverColumn(null);

        if (!draggedProject) return;

        // Set stage according to new column
        let newStage = draggedProject.stage;
        switch (targetColumn) {
            case 'Open Projects/Leads':
                newStage = 'Open Project/Lead';
                break;
            case 'Active/In Progress':
                newStage = 'Active/In Progress';
                break;
            case 'Completed':
                newStage = 'Complete';
                break;
            case 'Archive':
                newStage = 'Archive';
                break;
            default:
                if (customColumns.includes(targetColumn)) {
                    newStage = targetColumn;
                }
        }

        // Update the project's stage
        const updatedProjects = projectStates.map(project =>
            project.id === draggedProject.id
                ? { ...project, stage: newStage }
                : project
        );

        setProjectStates(updatedProjects);
        setDraggedProject(null);
    };

    const handleDragEnd = () => {
        setDraggedProject(null);
        setDragOverColumn(null);
    };

    return (
        <div className="overflow-x-auto pb-4">
            {/* Dynamic flex layout for kanban columns */}
            <div className="flex gap-4 min-w-max">
                {columns.map((column) => {
                    const columnProjects = getColumnProjects(column);
                    const isDragOver = dragOverColumn === column;

                    return (
                        <div
                            key={column}
                            className={`flex flex-col w-full transition-all duration-200 ${
                                isDragOver ? 'rounded-lg p-2 bg-blue-50 dark:bg-white/10' : ''
                            }`}
                            onDragOver={(e) => handleDragOver(e, column)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, column)}
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-gray-500 md:text-base">
                                    {column} ({columnProjects.length})
                                </h3>
                                <Button variant="ghost" size="sm" className="md:p-2">
                                    <Plus className="h-4 w-4 md:h-5 md:w-5" />
                                </Button>
                            </div>
                            <div className={`flex flex-col space-y-2 min-h-[200px] transition-all duration-200 ${
                                isDragOver ? 'rounded-lg p-2 bg-blue-100 dark:bg-white/10' : ''
                            }`}>
                                {columnProjects.map((project) => {
                                    // Get custom fields 2 from project data (database)
                                    const allCustomFields = project.addedCustomFields || [];

                                    return (
                                        <Card
                                            key={project.id}
                                            className={`shadow-sm transition-all duration-200 hover:shadow-md cursor-move ${
                                                draggedProject?.id === project.id ? 'opacity-50 scale-95' : ''
                                            }`}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, project)}
                                            onDragEnd={handleDragEnd}
                                            onClick={(e) => {
                                                // Only navigate if not dragging
                                                if (!draggedProject) {
                                                    const projectId = project.dbId || project.id;
                                                    window.location.href = `/projectdata/${projectId}`;
                                                }
                                            }}
                                        >
                                            <CardHeader className="p-3 pb-0 md:p-4 md:pb-0">
                                                <div className="flex items-center justify-between">
                                                    <CardTitle className="line-clamp-2 text-sm md:text-base">{project.title}</CardTitle>
                                                    <PriorityIndicator priority={project.priority} />
                                                </div>
                                                <CardDescription className="text-xs md:text-sm">{project.client}</CardDescription>
                                            </CardHeader>
                                            <CardContent className="p-3 pt-2 md:p-4 md:pt-2">
                                                <div className="mb-2 flex justify-between text-xs md:text-sm">
                                                    <span className="text-gray-500">Progress</span>
                                                    <span className="font-medium">{project.progress}%</span>
                                                </div>
                                                <div className="h-1.5 w-full rounded-full bg-gray-100 md:h-2">
                                                    <div
                                                        className={`h-1.5 rounded-full transition-all duration-300 md:h-2 ${
                                                            project.progress === 100
                                                                ? 'bg-green-500'
                                                                : project.progress >= 70
                                                                  ? 'bg-blue-500'
                                                                  : project.progress >= 40
                                                                    ? 'bg-yellow-500'
                                                                    : 'bg-gray-500'
                                                        }`}
                                                        style={{ width: `${project.progress}%` }}
                                                    />
                                                </div>

                                                {/* Custom Fields 2 Section for Kanban */}
                                                {allCustomFields.length > 0 && (
                                                    <div className="mt-3 pt-2 border-t border-gray-200">
                                                        <div className="mb-1">
                                                            <span className="text-xs font-medium text-gray-600">Custom Fields 2</span>
                                                        </div>
                                                        <div className="space-y-1">
                                                            {allCustomFields.slice(0, 2).map((field, index) => {
                                                                // Check if the field value contains a percentage or numeric value
                                                                const isProgressField = field.label.toLowerCase().includes('progress') || 
                                                                                      field.label.toLowerCase().includes('completion') ||
                                                                                      field.label.toLowerCase().includes('status') ||
                                                                                      field.value.includes('%') ||
                                                                                      !isNaN(parseFloat(field.value));
                                                                
                                                                let progressValue = 0;
                                                                let displayValue = field.value;
                                                                
                                                                if (isProgressField) {
                                                                    // Extract percentage from value
                                                                    const percentageMatch = field.value.match(/(\d+)%/);
                                                                    if (percentageMatch) {
                                                                        progressValue = parseInt(percentageMatch[1]);
                                                                        displayValue = `${progressValue}%`;
                                                                    } else if (!isNaN(parseFloat(field.value))) {
                                                                        // If it's a number, treat it as percentage
                                                                        progressValue = Math.min(100, Math.max(0, parseFloat(field.value)));
                                                                        displayValue = `${Math.round(progressValue)}%`;
                                                                    }
                                                                }
                                                                
                                                                return (
                                                                    <div key={index} className="space-y-1">
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="text-xs text-gray-500 truncate max-w-[50%]">{field.label}</span>
                                                                            <span className="text-xs font-medium text-gray-700 truncate max-w-[50%] ml-1">{displayValue}</span>
                                                                        </div>
                                                                        {isProgressField && progressValue > 0 && (
                                                                            <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
                                                                                <div
                                                                                    className={`h-full rounded-full transition-all duration-300 ${
                                                                                        progressValue === 100
                                                                                            ? 'bg-green-500'
                                                                                            : progressValue >= 70
                                                                                              ? 'bg-blue-500'
                                                                                              : progressValue >= 40
                                                                                                ? 'bg-yellow-500'
                                                                                                : 'bg-gray-500'
                                                                                    }`}
                                                                                    style={{ width: `${progressValue}%` }}
                                                                                />
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                            {allCustomFields.length > 2 && (
                                                                <div className="text-xs text-gray-500 text-center">
                                                                    +{allCustomFields.length - 2} more
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                                {columnProjects.length === 0 && (
                                    <div className={`flex h-32 items-center justify-center rounded-lg border-2 border-dashed transition-all duration-200 ${
                                        isDragOver
                                            ? 'border-blue-400 bg-blue-50 text-blue-600'
                                            : 'border-gray-300 text-gray-500'
                                    }`}>
                                        <p className="text-sm">
                                            {isDragOver ? 'Drop here!' : 'Drop projects here'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Calendar View with enhanced tablet optimization
const CalendarView = ({ projects }: { projects: Project[] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        return new Date(year, month, 1).getDay();
    };

    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const getProjectsForDay = (day: number, year: number, month: number) => {
        return projects.filter((project) => {
            const dueDate = new Date(project.dueDate);
            return dueDate.getFullYear() === year && dueDate.getMonth() === month && dueDate.getDate() === day;
        });
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    };

    const prevMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    };

    return (
        <div className="w-full space-y-4">
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                <h2 className="text-base font-semibold sm:text-lg md:text-xl">
                    {monthNames[currentMonth]} {currentYear}
                </h2>
                <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={prevMonth} className="flex-1 px-2 sm:flex-none sm:px-3">
                        <span className="hidden sm:inline">Previous</span>
                        <span className="sm:hidden">Prev</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={nextMonth} className="flex-1 px-2 sm:flex-none sm:px-3">
                        Next
                    </Button>
                </div>
            </div>

            <div className="w-full overflow-x-auto overflow-y-hidden">
                {/* Responsive calendar container */}
                <div className="w-full max-w-full">
                    <div className="grid grid-cols-7 gap-1 text-center font-medium">
                        <div className="p-1 text-xs md:p-2 md:text-sm">Sun</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Mon</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Tue</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Wed</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Thu</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Fri</div>
                        <div className="p-1 text-xs md:p-2 md:text-sm">Sat</div>
                    </div>

                    <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                        {Array.from({ length: firstDay }).map((_, index) => (
                            <div
                                key={`empty-${index}`}
                                className="h-10 rounded-md border border-gray-100 bg-gray-50 p-0.5 opacity-50 sm:h-12 md:h-16 lg:h-20"
                            ></div>
                        ))}

                        {Array.from({ length: daysInMonth }).map((_, index) => {
                            const day = index + 1;
                            const dayProjects = getProjectsForDay(day, currentYear, currentMonth);
                            const isToday =
                                new Date().getDate() === day && new Date().getMonth() === currentMonth && new Date().getFullYear() === currentYear;

                            return (
                                <div
                                    key={`day-${day}`}
                                    className={`h-10 overflow-y-auto rounded-md border p-0.5 sm:h-12 sm:p-1 md:h-16 lg:h-20 ${
                                        isToday ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                    }`}
                                >
                                    <div className="mb-0.5 text-xs font-medium md:mb-1 md:text-sm">{day}</div>
                                    <div className="space-y-0.5">
                                        {dayProjects.map((project) => {
                                            // Get custom fields 2 from project data (database)
                                            const allCustomFields = project.addedCustomFields || [];
                                            
                                            // Note: tooltipContent removed - not used in component

                                            return (
                                                <TooltipProvider key={`project-${project.id}-${day}`}>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <div
                                                                className="cursor-pointer truncate rounded bg-blue-100 p-0.5 text-[10px] leading-tight text-blue-800 transition-colors hover:bg-blue-200 sm:text-xs md:mb-1 md:p-1"
                                                                onClick={() => {
                                                                    const projectId = project.dbId || project.id;
                                                                    window.location.href = `/projectdata/${projectId}`;
                                                                }}
                                                            >
                                                                {project.title}
                                                            </div>
                                                        </TooltipTrigger>
                                                        <TooltipContent className="max-w-xs">
                                                            <div className="space-y-2">
                                                                <div className="font-medium">{project.title}</div>
                                                                <div className="text-sm text-muted-foreground">{project.client}</div>
                                                                {allCustomFields.length > 0 && (
                                                                    <div className="space-y-1">
                                                                        <div className="text-xs font-medium">Custom Fields 2:</div>
                                                                        {allCustomFields.map((field, index) => (
                                                                            <div key={index} className="text-xs">
                                                                                <span className="text-muted-foreground">{field.label}:</span> {field.value}
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Priority indicator component
const PriorityIndicator = ({ priority }: { priority: string }) => {
    const getColor = () => {
        switch (priority) {
            case 'High':
                return 'bg-red-500';
            case 'Medium':
                return 'bg-yellow-500';
            case 'Low':
                return 'bg-green-500';
            default:
                return 'bg-gray-500';
        }
    };

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <div className={`h-3 w-3 rounded-full ${getColor()}`} />
                </TooltipTrigger>
                <TooltipContent>
                    <p>{priority} Priority</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

// Project card component with improved spacing
const ProjectCard = ({ project, onStatusClick, selectedStatuses = [], customStatuses = [], onUpdateProjectStatus }: { 
    project: Project; 
    onStatusClick?: (status: string) => void;
    selectedStatuses?: string[];
    customStatuses?: string[];
    onUpdateProjectStatus?: (projectId: number, newStatus: string) => void;
}) => {
    const handleCardClick = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('button')) {
            return;
        }
        const projectId = project.dbId || project.id;
        window.location.href = `/projectdata/${projectId}`;
    };

    // Get custom fields 2 from project data (database)
    const allCustomFields = project.addedCustomFields || [];

    return (
        <Card
            className="flex h-[520px] flex-col overflow-hidden transition-all hover:shadow-md cursor-pointer dark:bg-slate-800/50"
            onClick={handleCardClick}
        >
            <CardHeader className="flex-shrink-0 pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-foreground dark:text-[rgb(43,127,255)]">{project.title.length > 15 ? `${project.title.substring(0, 15)}...` : project.title}</CardTitle>
                    <div className="flex items-center gap-2">
                        <StatusBadge 
                            status={project.stage} 
                            onStatusClick={onStatusClick}
                            selectedStatuses={selectedStatuses}
                        />
                        <select
                            value={project.stage}
                            onChange={(e) => {
                                e.stopPropagation();
                                onUpdateProjectStatus?.(project.id, e.target.value);
                            }}
                            className="text-xs border rounded px-2 py-1 bg-background hover:bg-accent transition-colors"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <option value="Open Project/Lead">Open Project/Lead</option>
                            <option value="Active/In Progress">Active/In Progress</option>
                            <option value="Complete">Complete</option>
                            <option value="Archive">Archive</option>
                            {customStatuses.map((status) => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <CardDescription className="mt-1 text-muted-foreground">
                    {project.client.length > 20 ? `${project.client.substring(0, 20)}...` : project.client}
                </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col justify-between pt-2 pb-4">
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Type</span>
                        <span className="ml-2 truncate text-sm font-medium text-foreground">{project.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Due Date</span>
                        <span className="text-sm font-medium text-foreground">{project.dueDate}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Team Size</span>
                        <span className="text-sm font-medium text-foreground">{project.teamSize} members</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Budget</span>
                        <span className="text-sm font-medium text-foreground">{project.budget}</span>
                    </div>
                </div>

                {/* Custom Fields Section - Only from Dashboard Modal */}
                {allCustomFields.length > 0 && (
                    <div className="mt-4 border-t border-border pt-3">
                        <div className="mb-2">
                            <span className="text-sm font-medium text-foreground">Custom Fields 2</span>
                        </div>
                        <div className="space-y-2 max-h-24 overflow-y-auto">
                            {allCustomFields.slice(0, 3).map((field, index) => {
                                // Check if the field value contains a percentage or numeric value
                                const isProgressField = field.label.toLowerCase().includes('progress') || 
                                                      field.label.toLowerCase().includes('completion') ||
                                                      field.label.toLowerCase().includes('status') ||
                                                      field.value.includes('%') ||
                                                      !isNaN(parseFloat(field.value));
                                
                                let progressValue = 0;
                                let displayValue = field.value;
                                
                                if (isProgressField) {
                                    // Extract percentage from value
                                    const percentageMatch = field.value.match(/(\d+)%/);
                                    if (percentageMatch) {
                                        progressValue = parseInt(percentageMatch[1]);
                                        displayValue = `${progressValue}%`;
                                    } else if (!isNaN(parseFloat(field.value))) {
                                        // If it's a number, treat it as percentage
                                        progressValue = Math.min(100, Math.max(0, parseFloat(field.value)));
                                        displayValue = `${Math.round(progressValue)}%`;
                                    }
                                }
                                
                                return (
                                    <div key={index} className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-muted-foreground truncate max-w-[60%]">{field.label}</span>
                                            <span className="text-xs font-medium text-foreground truncate max-w-[40%] ml-2">{displayValue}</span>
                                        </div>
                                        {isProgressField && progressValue > 0 && (
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-300 ${
                                                        progressValue === 100
                                                            ? 'bg-green-500'
                                                            : progressValue >= 70
                                                              ? 'bg-blue-500'
                                                              : progressValue >= 40
                                                                ? 'bg-yellow-500'
                                                                : 'bg-gray-500'
                                                    }`}
                                                    style={{ width: `${progressValue}%` }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {allCustomFields.length > 3 && (
                                <div className="text-xs text-muted-foreground text-center">
                                    +{allCustomFields.length - 3} more fields
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Progress</span>
                        <span className="text-sm font-medium text-foreground">{project.progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                                width: `${project.progress}%`,
                            }}
                        ></div>
                    </div>
                </div>

                <div className="mt-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Tasks</span>
                        <span className="text-sm font-medium text-foreground">
                            {project.completedTasks}/{project.tasks}
                        </span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="flex flex-shrink-0 justify-between border-t border-border bg-muted px-6 py-3 pb-3 dark:bg-slate-600/80">
                <div className="flex items-center space-x-2">
                    <PriorityIndicator priority={project.priority} />
                    <span className="text-xs font-medium text-foreground">{project.priority} Priority</span>
                </div>
                <div className="ml-full">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="bg-accent h-8 w-8 rounded-full p-0"
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent card click
                            const projectId = project.dbId || project.id;
                            window.location.href = `/projectdata/${projectId}`;
                        }}
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
};

// Enhanced Project List Table Component
const ProjectListTable = ({
    projects,
    customColumns = [],
    visibleColumns = [],
    onRemoveColumn,
    projectCustomFields = [],
    onStatusClick,
    selectedStatuses = [],
    customStatuses = [],
    onUpdateProjectStatus
}: {
    projects: Project[];
    customColumns?: string[];
    visibleColumns?: string[];
    onRemoveColumn?: (columnName: string) => void;
    projectCustomFields?: Array<{ label: string; value: string; projectId: number; projectTitle: string }>;
    onStatusClick?: (status: string) => void;
    selectedStatuses?: string[];
    customStatuses?: string[];
    onUpdateProjectStatus?: (projectId: number, newStatus: string) => void;
}) => {
    const [sortField, setSortField] = useState<string>('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const sortedProjects = [...projects].sort((a, b) => {
        if (!sortField) return 0;

        let aValue: any;
        let bValue: any;

        switch (sortField) {
            case 'title':
                aValue = a.title;
                bValue = b.title;
                break;
            case 'client':
                aValue = a.client;
                bValue = b.client;
                break;
            case 'type':
                aValue = a.type;
                bValue = b.type;
                break;
            case 'dueDate':
                aValue = new Date(a.dueDate);
                bValue = new Date(b.dueDate);
                break;
            case 'assignee':
                aValue = a.assignee;
                bValue = b.assignee;
                break;
            case 'priority':
                aValue = a.priority;
                bValue = b.priority;
                break;
            case 'status':
                aValue = a.stage;
                bValue = b.stage;
                break;
            case 'progress':
                aValue = a.progress;
                bValue = b.progress;
                break;
            case 'budget':
                aValue = a.budget;
                bValue = b.budget;
                break;
            case 'teamSize':
                aValue = a.teamSize;
                bValue = b.teamSize;
                break;
            case 'tasks':
                aValue = a.tasks;
                bValue = b.tasks;
                break;
            case 'completedTasks':
                aValue = a.completedTasks;
                bValue = b.completedTasks;
                break;
            default:
                // Handle custom columns
                if (customColumns.includes(sortField)) {
                    // For custom columns, we'll use a placeholder value for now
                    aValue = '';
                    bValue = '';
                } else {
                    return 0;
                }
        }

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    const getPriorityStyles = (priority: string) => {
        switch (priority.toLowerCase()) {
            case 'urgent':
                return 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 ring-red-600/20';
            case 'high':
                return 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800 ring-orange-600/20';
            case 'medium':
                return 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 ring-amber-600/20';
            case 'low':
                return 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800 ring-green-600/20';
            default:
                return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 ring-gray-600/20';
        }
    };

    const getStatusStyles = (status: string) => {
        switch (status.toLowerCase()) {
            case 'open project/lead':
                return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800 ring-yellow-600/20';
            case 'active/in progress':
                return 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 ring-blue-600/20';
            case 'complete':
                return 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 ring-emerald-600/20';
            case 'archive':
                return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 ring-gray-600/20';
            case 'completed':
                return 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 ring-emerald-600/20';
            case 'review':
                return 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 ring-amber-600/20';
            case 'in progress':
            case 'under progress':
                return 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 ring-blue-600/20';
            case 'planning':
            case 'design':
                return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 ring-slate-600/20';
            default:
                return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 ring-gray-600/20';
        }
    };

    const handleProjectClick = (project: Project) => {
        const projectId = project.dbId || project.id;
        window.location.href = `/projectdata/${projectId}`;
    };

    // Helper function to get custom column value
    const getCustomColumnValue = (project: Project, columnName: string) => {
        // Handle Custom Fields 2 - load from project data (database)
        if (columnName === 'Custom Fields 2') {
            const customFields2 = project.addedCustomFields || [];
            if (customFields2.length > 0) {
                // Return first 2 fields as a formatted string
                const displayFields = customFields2.slice(0, 2);
                return displayFields.map((field: { label: string; value: string }) => `${field.label}: ${field.value}`).join(', ');
            }
            return '-';
        }

        // First check if it's a custom field from localStorage
        // Look for project-specific field first, then global field
        const customField = projectCustomFields.find(field =>
            field.label === columnName && field.projectId === project.id
        ) || projectCustomFields.find(field =>
            field.label === columnName && field.projectId === 0 // Global field
        );
        if (customField) {
            return customField.value;
        }

        // Then check the standard fields
        switch (columnName) {
            case 'Budget':
                return project.budget;
            case 'Team Size':
                return `${project.teamSize} members`;
            case 'Due Date':
                return project.dueDate;
            case 'Start Date':
                return project.dueDate; // Using dueDate as placeholder since startDate isn't in Project interface
            case 'End Date':
                return project.dueDate; // Using dueDate as placeholder since endDate isn't in Project interface
            case 'Description':
                return project.title; // Using title as placeholder since description isn't in Project interface
            case 'Custom Requests':
                return '-'; // Placeholder
            case 'Client Email':
                return '-'; // Placeholder
            case 'Client Phone':
                return '-'; // Placeholder
            case 'Client Address':
                return '-'; // Placeholder
            case 'Tasks Count':
                return project.tasks.toString();
            case 'Completed Tasks':
                return project.completedTasks.toString();
            case 'Module Link':
                return '/design-studio';
            case 'Tags':
                return 'deck, patio'; // Placeholder
            case 'Relationships':
                return '(empty)'; // Placeholder
            case 'Color':
                return 'Blue'; // Test value for Color field
            default:
                return '-';
        }
    };

    return (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-max" style={{ minWidth: `${800 + (visibleColumns.filter(col => !['Project', 'Client', 'Type', 'Assignee', 'Progress', 'Priority', 'Status', 'Custom Fields 2'].includes(col)).length * 150)}px` }}>
                <thead>
                    <tr className="border-b border-border bg-muted/50">
                        {visibleColumns.includes('Project') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('title')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Project
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Client') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('client')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Client
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Type') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('type')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Type
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Assignee') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('assignee')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Assignee
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>  
                        )}
                        {visibleColumns.includes('Progress') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('progress')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Progress
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Priority') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('priority')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Priority
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Status') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('status')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Status
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {visibleColumns.includes('Custom Fields 2') && (
                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <button
                                    onClick={() => handleSort('customFields2')}
                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                >
                                    Custom Fields 2
                                    <ArrowUpDown className="h-4 w-4" />
                                </button>
                            </th>
                        )}
                        {/* Render additional column headers that are not default columns */}
                        {visibleColumns
                            .filter(col => !['Project', 'Client', 'Type', 'Assignee', 'Progress', 'Priority', 'Status', 'Custom Fields 2'].includes(col))
                            .filter(col => !customColumns.includes(col))
                            .map((column) => (
                                <th key={column} className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                    <button
                                        onClick={() => handleSort(column.toLowerCase().replace(/\s+/g, ''))}
                                        className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                    >
                                        {column}
                                        <ArrowUpDown className="h-4 w-4" />
                                    </button>
                                </th>
                            ))}
                        {/* Render custom column headers */}
                        {customColumns.filter(col => visibleColumns.includes(col)).map((column) => (
                            <th key={column} className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleSort(column.toLowerCase().replace(/\s+/g, ''))}
                                        className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                    >
                                        {column}
                                        <ArrowUpDown className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (onRemoveColumn) {
                                                onRemoveColumn(column);
                                            }
                                        }}
                                        className="ml-1 text-muted-foreground hover:text-red-500 transition-colors"
                                        title="Remove column"
                                    >
                                        Ã—
                                    </button>
                                </div>
                            </th>
                        ))}
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {sortedProjects.map((project) => (
                        <tr key={project.id} className="transition-colors duration-200 hover:bg-muted/50 cursor-pointer" onClick={() => handleProjectClick(project)}>
                            {visibleColumns.includes('Project') && (
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                                <span className="text-white font-semibold text-sm">
                                                    {project.title.split(' ').map(word => word[0]).join('').toUpperCase()}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-foreground">{project.title}</div>
                                            <div className="text-xs text-muted-foreground">{project.dueDate}</div>
                                        </div>
                                    </div>
                                </td>
                            )}
                            {visibleColumns.includes('Client') && (
                                <td className="px-6 py-4 text-sm text-foreground">{project.client}</td>
                            )}
                            {visibleColumns.includes('Type') && (
                                <td className="px-6 py-4 text-sm text-foreground">{project.type}</td>
                            )}
                            {visibleColumns.includes('Assignee') && (
                                <td className="px-6 py-4 text-sm text-foreground">{project.assignee}</td>
                            )}
                            {visibleColumns.includes('Progress') && (
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-2">
                                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-300 ${
                                                    project.progress === 100
                                                        ? 'bg-green-500'
                                                        : project.progress >= 70
                                                          ? 'bg-blue-500'
                                                          : project.progress >= 40
                                                            ? 'bg-yellow-500'
                                                            : 'bg-gray-500'
                                                }`}
                                                style={{ width: `${project.progress}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-muted-foreground w-8">{project.progress}%</span>
                                    </div>
                                </td>
                            )}
                            {visibleColumns.includes('Priority') && (
                                <td className="px-6 py-4">
                                    <span
                                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getPriorityStyles(project.priority)}`}
                                    >
                                        {project.priority}
                                    </span>
                                </td>
                            )}
                            {visibleColumns.includes('Status') && (
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ring-1 ring-inset cursor-pointer hover:opacity-80 transition-opacity ${getStatusStyles(project.stage)} ${selectedStatuses.includes(project.stage) ? 'ring-2 ring-blue-500' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onStatusClick?.(project.stage);
                                            }}
                                            title="Click to add/remove from filter"
                                        >
                                            {project.stage}
                                        </span>
                                        <select
                                            value={project.stage}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                onUpdateProjectStatus?.(project.id, e.target.value);
                                            }}
                                            className="text-xs border rounded px-2 py-1 bg-background hover:bg-accent transition-colors"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <option value="Open Project/Lead">Open Project/Lead</option>
                                            <option value="Active/In Progress">Active/In Progress</option>
                                            <option value="Complete">Complete</option>
                                            <option value="Archive">Archive</option>
                                            {customStatuses.map((status) => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                    </div>
                                </td>
                            )}
                            {visibleColumns.includes('Custom Fields 2') && (
                                <td className="px-6 py-4">
                                    <div className="space-y-1 max-w-xs">
                                        {(project.addedCustomFields || []).slice(0, 2).map((field, index) => {
                                            // Check if the field value contains a percentage or numeric value
                                            const isProgressField = field.label.toLowerCase().includes('progress') || 
                                                                  field.label.toLowerCase().includes('completion') ||
                                                                  field.label.toLowerCase().includes('status') ||
                                                                  field.value.includes('%') ||
                                                                  !isNaN(parseFloat(field.value));
                                            
                                            let progressValue = 0;
                                            let displayValue = field.value;
                                            
                                            if (isProgressField) {
                                                // Extract percentage from value
                                                const percentageMatch = field.value.match(/(\d+)%/);
                                                if (percentageMatch) {
                                                    progressValue = parseInt(percentageMatch[1]);
                                                    displayValue = `${progressValue}%`;
                                                } else if (!isNaN(parseFloat(field.value))) {
                                                    // If it's a number, treat it as percentage
                                                    progressValue = Math.min(100, Math.max(0, parseFloat(field.value)));
                                                    displayValue = `${Math.round(progressValue)}%`;
                                                }
                                            }
                                            
                                            return (
                                                <div key={index} className="space-y-1">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs text-muted-foreground truncate max-w-[60%]">{field.label}</span>
                                                        <span className="text-xs font-medium text-foreground truncate max-w-[40%] ml-1">{displayValue}</span>
                                                    </div>
                                                    {isProgressField && progressValue > 0 && (
                                                        <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
                                                            <div
                                                                className={`h-full rounded-full transition-all duration-300 ${
                                                                    progressValue === 100
                                                                        ? 'bg-green-500'
                                                                        : progressValue >= 70
                                                                          ? 'bg-blue-500'
                                                                          : progressValue >= 40
                                                                            ? 'bg-yellow-500'
                                                                            : 'bg-gray-500'
                                                                }`}
                                                                style={{ width: `${progressValue}%` }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                        {(project.addedCustomFields || []).length > 2 && (
                                            <div className="text-xs text-muted-foreground text-center">
                                                +{(project.addedCustomFields || []).length - 2} more
                                            </div>
                                        )}
                                        {(project.addedCustomFields || []).length === 0 && (
                                            <div className="text-xs text-muted-foreground text-center">
                                                No custom fields
                                            </div>
                                        )}
                                    </div>
                                </td>
                            )}
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 w-8 border-border p-0 hover:bg-muted"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const projectId = project.dbId || project.id;
                                            window.location.href = `/projectdata/${projectId}`;
                                        }}
                                    >
                                        <Eye className="h-4 w-4" />
                                    </Button>

                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


// Mock data for projects
const mockProjects: Project[] = [
    {
        id: 1,
        title: 'Modern Kitchen Renovation',
        client: 'Johnson Family',
        type: 'Renovation',
        dueDate: '2023-12-15',
        progress: 66, // Calculated from Custom Fields 2: (85+60+75+45)/4 = 66
        status: 'In Progress',
        stage: 'Active/In Progress',
        teamSize: 5,
        budget: '$25,000',
        assignee: 'John Smith',
        tasks: 18,
        completedTasks: 12,
        priority: 'High',
        customFields: [
            { label: 'Budget', value: '$25,000' },
            { label: 'Timeline', value: '3 months' },
            { label: 'Special Requirements', value: 'Eco-friendly materials' },
            { label: 'Contractor', value: 'ABC Construction' }
        ],
        addedCustomFields: [
            { label: 'Design Progress', value: '85%' },
            { label: 'Material Procurement', value: '60%' },
            { label: 'Construction Status', value: '75%' },
            { label: 'Budget Utilization', value: '45%' }
        ]
    },
    {
        id: 2,
        title: 'Master Bathroom Remodel',
        client: 'Smith Residence',
        type: 'Remodel',
        dueDate: '2023-11-30',
        progress: 93, // Calculated from Custom Fields 2: (100+95+90+85)/4 = 93
        status: 'Review',
        stage: 'Complete',
        teamSize: 3,
        budget: '$15,000',
        assignee: 'Emily Johnson',
        tasks: 12,
        completedTasks: 10,
        priority: 'Medium',
        customFields: [
            { label: 'Budget', value: '$15,000' },
            { label: 'Timeline', value: '2 months' },
            { label: 'Preferred Contact Method', value: 'Email' }
        ],
        addedCustomFields: [
            { label: 'Plumbing Progress', value: '100%' },
            { label: 'Tiling Completion', value: '95%' },
            { label: 'Fixture Installation', value: '90%' },
            { label: 'Final Inspection', value: '85%' }
        ]
    },
    {
        id: 3,
        title: 'Backyard Deck Construction',
        client: 'Williams Estate',
        type: 'Construction',
        dueDate: '2024-01-20',
        progress: 46, // Calculated from Custom Fields 2: (100+60+25+0)/4 = 46
        status: 'In Progress',
        stage: 'Active/In Progress',
        teamSize: 4,
        budget: '$12,000',
        assignee: 'Sarah Wilson',
        tasks: 15,
        completedTasks: 6,
        priority: 'Medium',
        customFields: [
            { label: 'Budget', value: '$12,000' },
            { label: 'Timeline', value: '4 months' },
            { label: 'Materials', value: 'Composite decking' },
            { label: 'Size', value: '20x15 feet' },
            { label: 'Permits Required', value: 'Yes' }
        ],
        addedCustomFields: [
            { label: 'Foundation Work', value: '100%' },
            { label: 'Frame Assembly', value: '60%' },
            { label: 'Decking Installation', value: '25%' },
            { label: 'Railings Progress', value: '0%' }
        ]
    },
    {
        id: 4,
        title: 'Home Office Addition',
        client: 'Brown Residence',
        type: 'Addition',
        dueDate: '2024-02-28',
        progress: 63, // Calculated from Custom Fields 2: (80+50+30+90)/4 = 63
        status: 'Planning',
        stage: 'Open Project/Lead',
        teamSize: 3,
        budget: '$18,000',
        assignee: 'Michael Brown',
        tasks: 14,
        completedTasks: 3,
        priority: 'Low',
        customFields: [
            { label: 'Budget', value: '$18,000' },
            { label: 'Timeline', value: '6 months' },
            { label: 'Room Size', value: '12x15 feet' },
            { label: 'Electrical Requirements', value: 'High' }
        ],
        addedCustomFields: [
            { label: 'Design Phase', value: '80%' },
            { label: 'Permit Application', value: '50%' },
            { label: 'Material Selection', value: '30%' },
            { label: 'Contractor Selection', value: '90%' }
        ]
    },
    {
        id: 5,
        title: 'Landscape Design & Installation',
        client: 'Davis Property',
        type: 'Landscaping',
        dueDate: '2024-03-15',
        progress: 69, // Calculated from Custom Fields 2: (100+70+45+60)/4 = 69
        status: 'In Progress',
        stage: 'Active/In Progress',
        teamSize: 6,
        budget: '$30,000',
        assignee: 'Lisa Davis',
        tasks: 20,
        completedTasks: 12,
        priority: 'High',
        customFields: [
            { label: 'Budget', value: '$30,000' },
            { label: 'Timeline', value: '8 months' },
            { label: 'Garden Type', value: 'Native plants' },
            { label: 'Irrigation System', value: 'Required' }
        ],
        addedCustomFields: [
            { label: 'Site Preparation', value: '100%' },
            { label: 'Planting Progress', value: '70%' },
            { label: 'Irrigation Setup', value: '45%' },
            { label: 'Pathway Construction', value: '60%' }
        ]
    },
    {
        id: 6,
        title: 'Garage Conversion to Studio',
        client: 'Taylor Home',
        type: 'Conversion',
        dueDate: '2024-01-10',
        progress: 100, // Calculated from Custom Fields 2: (100+100+100+100)/4 = 100
        status: 'Completed',
        stage: 'Complete',
        teamSize: 4,
        budget: '$22,000',
        assignee: 'David Taylor',
        tasks: 16,
        completedTasks: 16,
        priority: 'Medium',
        customFields: [
            { label: 'Budget', value: '$22,000' },
            { label: 'Timeline', value: '3 months' },
            { label: 'Studio Type', value: 'Art studio' },
            { label: 'Insulation Required', value: 'Yes' }
        ],
        addedCustomFields: [
            { label: 'Structural Work', value: '100%' },
            { label: 'Electrical Installation', value: '100%' },
            { label: 'Insulation & Drywall', value: '100%' },
            { label: 'Final Finishing', value: '100%' }
        ]
    }
];



// Mock activity data
const recentActivities: Activity[] = [
    {
        id: 1,
        type: 'completion',
        title: 'Completed task: Measure kitchen dimensions',
        user: 'John Smith',
        task: 'Measure kitchen dimensions',
        timestamp: 'Today, 10:30 AM',
    },
    {
        id: 2,
        type: 'update',
        title: 'Added comment on: Create 3D kitchen model',
        user: 'Emily Johnson',
        task: 'Create 3D kitchen model',
        timestamp: 'Today, 09:15 AM',
    },
    {
        id: 3,
        type: 'update',
        title: 'Uploaded files to: Master Bathroom Remodel',
        user: 'Sarah Wilson',
        task: 'Master Bathroom Remodel',
        timestamp: 'Yesterday, 03:45 PM',
    },
    {
        id: 4,
        type: 'schedule',
        title: 'Created task: Purchase deck materials',
        user: 'Michael Brown',
        task: 'Purchase deck materials',
        timestamp: 'Yesterday, 01:20 PM',
    },
    {
        id: 5,
        type: 'completion',
        title: 'Completed project: Exterior Painting',
        user: 'Jessica Taylor',
        task: 'Exterior Painting',
        timestamp: 'Nov 5, 2023',
    },
    {
        id: 6,
        type: 'update',
        title: 'Updated status of: Material selection and ordering',
        user: 'David Miller',
        task: 'Material selection and ordering',
        timestamp: 'Nov 4, 2023',
    },
];

// Breadcrumbs for navigation

const breadcrumbs: Array<{ title: string; href: string }> = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Project', href: '/projects' },
    // { title: 'Project Dashboard', href: '/project/dashboard' },

];

// Status Management Modal Component
const StatusManagementModal = ({
    isOpen,
    onClose,
    onSaveStatuses,
    existingStatuses = []
}: {
    isOpen: boolean;
    onClose: () => void;
    onSaveStatuses: (statuses: string[]) => void;
    existingStatuses?: string[];
}) => {
    const [tempStatuses, setTempStatuses] = useState<string[]>([]);
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        if (isOpen) {
            setTempStatuses([...existingStatuses]);
        }
    }, [isOpen, existingStatuses]);

    const addStatus = () => {
        if (newStatus.trim() && !tempStatuses.includes(newStatus.trim())) {
            setTempStatuses([...tempStatuses, newStatus.trim()]);
            setNewStatus('');
        }
    };

    const removeStatus = (statusToRemove: string) => {
        setTempStatuses(tempStatuses.filter(status => status !== statusToRemove));
    };

    const saveStatuses = () => {
        onSaveStatuses(tempStatuses);
        onClose();
    };

    const handleClose = () => {
        setTempStatuses([...existingStatuses]);
        setNewStatus('');
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Manage Project Statuses</DialogTitle>
                    <DialogDescription>
                        Add, edit, or remove project statuses. These will appear in the project list and filter options.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                    {/* Add new status */}
                    <div className="flex gap-2">
                        <Input
                            placeholder="Enter new status..."
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addStatus()}
                        />
                        <Button onClick={addStatus} disabled={!newStatus.trim()}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Existing statuses */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Current Statuses:</Label>
                        <div className="max-h-48 overflow-y-auto space-y-2">
                            {tempStatuses.map((status, index) => (
                                <div key={index} className="flex items-center justify-between p-2 border rounded-md">
                                    <span className="text-sm">{status}</span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeStatus(status)}
                                        className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                                    >
                                        Ã—
                                    </Button>
                                </div>
                            ))}
                            {tempStatuses.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-4">
                                    No custom statuses added yet
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button onClick={saveStatuses}>
                        Save Statuses
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Status badge component
const StatusBadge = ({ status, onStatusClick, selectedStatuses = [] }: { 
    status: string; 
    onStatusClick?: (status: string) => void;
    selectedStatuses?: string[];
}) => {
    const getStatusColor = () => {
        switch (status.toLowerCase()) {
            case 'open project/lead':
                return 'bg-yellow-100 text-yellow-800';
            case 'active/in progress':
                return 'bg-blue-100 text-blue-800';
            case 'complete':
                return 'bg-green-100 text-green-800';
            case 'archive':
                return 'bg-gray-100 text-gray-800';
            case 'completed':
                return 'bg-green-100 text-green-800';
            case 'in progress':
            case 'under progress':
                return 'bg-blue-100 text-blue-800';
            case 'review':
                return 'bg-purple-100 text-purple-800';
            case 'planning':
            case 'design':
                return 'bg-yellow-100 text-yellow-800';
            default:
                // For custom statuses, use a default color scheme
                return 'bg-purple-100 text-purple-800';
        }
    };

    const isSelected = selectedStatuses.includes(status);

    return (
        <Badge 
            variant="outline" 
            className={`${getStatusColor()} text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
            onClick={(e) => {
                e.stopPropagation();
                onStatusClick?.(status);
            }}
            title="Click to add/remove from filter"
        >
            {status}
        </Badge>
    );
};

// Dummy members for team selection
const dummyMembers = [
  { id: '1', name: 'Alice Johnson' },
  { id: '2', name: 'Bob Smith' },
  { id: '3', name: 'Charlie Lee' },
  { id: '4', name: 'Diana Patel' },
];

// Helper function to format date
const formatDate = (dateString: string) => {
    if (!dateString) return '';

    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString; // Return original if invalid date

        // Format as YYYY-MM-DD
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (error) {
        console.error('Error formatting date:', error);
        return dateString;
    }
};

// Helper function to get CSRF token
const getCsrfToken = () => {
    // Try to get from meta tag
    const metaToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (metaToken) return metaToken;

    // Try to get from cookie
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'XSRF-TOKEN') {
            return decodeURIComponent(value);
        }
    }

    return '';
};

// Status options for project
const statusOptions = [
  'Planning',
  'In Progress',
  'Review',
  'Completed',
  'Archive',
  'Leads/Open Project',
  'Under',
  'Design',
];



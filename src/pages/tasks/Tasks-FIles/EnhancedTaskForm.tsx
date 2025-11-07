import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { CalendarIcon, Plus, Search } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { ColorTagSelector } from './ColorTagSelector';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

interface Project {
    id: number;
    name: string;
    member_id?: number;
    member_name?: string;
    member_email?: string;
}

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Completed Tasks' | 'Archive Tasks';
    project: string;
    project_id?: number;
    member_id?: number;
    assignees: string[];
    assignee_ids?: number[];
    dependencies: Array<{ id: number; type: string; title: string }>;
    subtasks: Array<{ id: number; title: string; completed: boolean }>;
    customFields: Record<string, string>;
    tags: string[];
    comments: Array<{
        id: number;
        user: string;
        text: string;
        timestamp: string;
        attachments: string[];
    }>;
}

interface EnhancedTaskFormProps {
    onSubmit: (task: Task) => void;
    onCancel: () => void;
    users: User[];
    projects: Project[];
    availableTasks: { id: number; title: string }[];
    initialTask?: Partial<Task>;
    isEdit?: boolean;
}

export function EnhancedTaskForm({ onSubmit, onCancel, users, projects, availableTasks, initialTask, isEdit = false }: EnhancedTaskFormProps) {
    const [projectSearch, setProjectSearch] = useState('');
    const [memberSearch, setMemberSearch] = useState('');
    const [allTeamMembers, setAllTeamMembers] = useState<User[]>([]);
    const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    
    // Add state for real projects from API
    const [projectsFromAPI, setProjectsFromAPI] = useState<Project[]>([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [projectsError, setProjectsError] = useState<string | null>(null);

    const [formData, setFormData] = useState<Partial<Task>>({
        title: initialTask?.title || '',
        description: initialTask?.description || '',
        priority: initialTask?.priority || 'Medium',
        status: initialTask?.status || 'Open Tasks',
        dueDate: initialTask?.dueDate || format(new Date(), 'yyyy-MM-dd'),
        startDate: initialTask?.startDate || format(new Date(), 'yyyy-MM-dd'),
        assignees: (initialTask?.assignees as any) || [],
        project: initialTask?.project || '',
        project_id: initialTask?.project_id,
        team_member_id: initialTask?.team_member_id,
        dependencies: initialTask?.dependencies || [],
        subtasks: initialTask?.subtasks || [],
        customFields: initialTask?.customFields || {},
        tags: initialTask?.tags || [],
        // Time tracking fields
        hours_spent: initialTask?.hours_spent || 0,
        minutes_spent: initialTask?.minutes_spent || 0,
        time_notes: initialTask?.time_notes || '',
    });

    // Fetch all team members and projects on component mount
    useEffect(() => {
        fetchAllTeamMembers();
        fetchProjectsFromAPI();
    }, []);

    // Handle team member initialization for editing
    useEffect(() => {
        if (initialTask && initialTask.team_member_id && allTeamMembers.length > 0) {
            // Find the team member by ID and ensure they are in assignees
            const teamMember = allTeamMembers.find(member => member.id === initialTask.team_member_id?.toString());
            if (teamMember) {
                // Make sure the team member is in the assignees list
                const currentAssignees = formData.assignees || [];
                if (!currentAssignees.includes(teamMember.id)) {
                    setFormData(prev => ({
                        ...prev,
                        assignees: [...currentAssignees, teamMember.id]
                    }));
                }
            }
        }
    }, [initialTask, allTeamMembers]);

    // Convert assignee names to IDs when editing
    useEffect(() => {
        if (initialTask && initialTask.assignees && Array.isArray(initialTask.assignees) && allTeamMembers.length > 0) {
            const assigneeIds: string[] = [];
            
            initialTask.assignees.forEach(assigneeName => {
                if (typeof assigneeName === 'string') {
                    // Find team member by name
                    const teamMember = allTeamMembers.find(member => member.name === assigneeName);
                    if (teamMember) {
                        assigneeIds.push(teamMember.id);
                    }
                } else if (typeof assigneeName === 'number') {
                    // If it's already an ID, convert to string
                    assigneeIds.push(assigneeName.toString());
                }
            });
            
            if (assigneeIds.length > 0) {
                setFormData(prev => ({
                    ...prev,
                    assignees: assigneeIds
                }));
            }
        }
    }, [initialTask, allTeamMembers]);

    // Fetch projects from API
    const fetchProjectsFromAPI = async () => {
        try {
            setLoadingProjects(true);
            setProjectsError(null);
            
            console.log('Fetching projects from API...');
            const response = await fetch('/api/task-data/projects');
            console.log('Projects response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Projects API response:', data);

            if (data.success) {
                setProjectsFromAPI(data.data);
                console.log('Projects loaded successfully:', data.data);
            } else {
                throw new Error(data.message || 'Failed to fetch projects');
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
            setProjectsError(error instanceof Error ? error.message : 'Failed to fetch projects');
            // Fallback to passed projects if API fails
            setProjectsFromAPI(projects);
        } finally {
            setLoadingProjects(false);
        }
    };

    // Fetch all team members
    const fetchAllTeamMembers = async () => {
        setLoadingTeamMembers(true);
        try {
            const response = await fetch('/api/task-data/team-members');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();

            if (data.success) {
                setAllTeamMembers(data.data);
                console.log('All team members loaded:', data.data);
            } else {
                setAllTeamMembers([]);
                console.warn('No team members found:', data.message);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
            setAllTeamMembers([]);
        } finally {
            setLoadingTeamMembers(false);
        }
    };

    // Filter projects based on search - use API projects if available, fallback to passed projects
    const availableProjects = projectsFromAPI.length > 0 ? projectsFromAPI : projects;
    const filteredProjects = availableProjects.filter(project =>
        project.name.toLowerCase().includes(projectSearch.toLowerCase())
    );

    // Filter team members based on search
    const filteredTeamMembers = allTeamMembers.filter(user =>
        user.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        user.email.toLowerCase().includes(memberSearch.toLowerCase())
    );

    // Function to automatically assign project members when project is selected
    const handleProjectChange = (projectName: string) => {
        const selectedProject = availableProjects.find(p => p.name === projectName);
        
        if (selectedProject) {
            setSelectedProject(selectedProject);
            
            // Auto-assign project members to task assignees
            const newAssignees: string[] = [];
            
            // Add project's primary team member if exists
            if (selectedProject.team_member_id) {
                const primaryTeamMember = allTeamMembers.find(member => member.id === selectedProject.team_member_id?.toString());
                if (primaryTeamMember && !newAssignees.includes(primaryTeamMember.id)) {
                    newAssignees.push(primaryTeamMember.id);
                }
            }
            
            // Add project's member by name if exists
            if (selectedProject.member_name) {
                const memberByName = allTeamMembers.find(member => 
                    member.name === selectedProject.member_name || 
                    member.email === selectedProject.member_email
                );
                if (memberByName && !newAssignees.includes(memberByName.id)) {
                    newAssignees.push(memberByName.id);
                }
            }
            
            // Update form data with new assignees
            setFormData(prev => ({
                ...prev,
                project: projectName,
                project_id: selectedProject.id,
                assignees: newAssignees
            }));
            
            console.log('Auto-assigned project members:', newAssignees);
        } else {
            setSelectedProject(null);
            setFormData(prev => ({
                ...prev,
                project: projectName,
                project_id: undefined
            }));
        }
    };

    // Function to remove assignee
    const handleRemoveAssignee = (assigneeId: string) => {
        const newAssignees = (formData.assignees || []).filter(id => id !== assigneeId);
        updateFormField('assignees', newAssignees);
        
        // Update team_member_id if this was the primary assignee
        if (formData.team_member_id === assigneeId) {
            updateFormField('team_member_id', newAssignees.length > 0 ? newAssignees[0] : null);
        }
    };

    // Function to add assignee
    const handleAddAssignee = (assigneeId: string) => {
        const newAssignees = [...(formData.assignees || []), assigneeId];
        updateFormField('assignees', newAssignees);
        
        // Set team_member_id to the first assignee if not already set
        if (!formData.team_member_id) {
            updateFormField('team_member_id', assigneeId);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title?.trim()) return;

        try {
            // Find the selected project to get project_id - use availableProjects (API + fallback)
            const selectedProject = availableProjects.find(p => p.name === formData.project);
            if (!selectedProject) {
                alert('Please select a valid project');
                return;
            }

            // Prepare task data for API
            const taskData = {
                title: formData.title,
                description: formData.description || '',
                start_date: formData.startDate,
                due_date: formData.dueDate,
                priority: formData.priority,
                status: formData.status,
                project_id: selectedProject.id,
                team_member_id: formData.team_member_id || null,
                assignees: formData.assignees ? formData.assignees.map(id => parseInt(id)) : [],
                dependencies: formData.dependencies || [],
                subtasks: formData.subtasks || [],
                custom_fields: formData.customFields || {},
                tags: formData.tags || [],
                // Time tracking fields
                hours_spent: formData.hours_spent || 0,
                minutes_spent: formData.minutes_spent || 0,
                time_notes: formData.time_notes || '',
            };

            console.log('Submitting task data:', taskData);

            // Determine API endpoint and method based on edit mode
            const url = isEdit && initialTask?.id ? `/api/tasks/${initialTask.id}` : '/api/tasks';
            const method = isEdit ? 'PUT' : 'POST';

            // Send task data to API
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(taskData),
            });

            const result = await response.json();

            if (result.success) {
                console.log(isEdit ? 'Task updated successfully:' : 'Task created successfully:', result.data);
                // Transform API response to match frontend format
                const transformedTask = {
                    ...result.data,
                    startDate: result.data.start_date,
                    dueDate: result.data.due_date,
                    project: result.data.project?.title || result.data.project?.name || '',
                    assignees: result.data.assignees || [],
                    dependencies: result.data.dependencies || [],
                    subtasks: result.data.subtasks || [],
                    customFields: result.data.custom_fields || {},
                    tags: result.data.tags || [],
                    comments: result.data.comments || [],
                };
                // Call the onSubmit callback with the transformed task
                onSubmit(transformedTask);
            } else {
                console.error(isEdit ? 'Failed to update task:' : 'Failed to create task:', result.message);
                if (result.errors) {
                    console.error('Validation errors:', result.errors);
                    alert('Please check the form data and try again');
                } else {
                    alert(result.message || (isEdit ? 'Failed to update task' : 'Failed to create task'));
                }
            }
        } catch (error) {
            console.error(isEdit ? 'Error updating task:' : 'Error creating task:', error);
            alert(`An error occurred while ${isEdit ? 'updating' : 'creating'} the task. Please try again.`);
        }
    };

    const updateFormField = <K extends keyof Task>(field: K, value: Task[K]) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        // If project is changed, handle auto-assignment
        if (field === 'project') {
            handleProjectChange(value as string);
        }
    };

    return (
        <Dialog open onOpenChange={onCancel}>
            <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
                <DialogHeader className="pb-3">
                    <DialogTitle className="flex items-center gap-2 text-lg">
                        <Plus className="h-4 w-4" />
                        {isEdit ? 'Edit Task' : 'Create New Task'}
                    </DialogTitle>
                    <DialogDescription className="text-sm">
                        {isEdit ? 'Update the task details below.' : 'Fill in the task details to create a new task.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Title */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Title *</label>
                        <Input
                            placeholder="Task Title"
                            value={formData.title || ''}
                            onChange={(e) => updateFormField('title', e.target.value)}
                            className="w-full h-9"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Description</label>
                        <Textarea
                            placeholder="Task Description"
                            value={formData.description || ''}
                            onChange={(e) => updateFormField('description', e.target.value)}
                            rows={2}
                            className="min-h-[60px]"
                        />
                    </div>

                    {/* Project and Priority */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Project *</label>
                            <Select value={formData.project} onValueChange={(value) => handleProjectChange(value)}>
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select Project" />
                                </SelectTrigger>
                                <SelectContent>
                                    <div className="p-2">
                                        <div className="relative">
                                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Search projects..."
                                                value={projectSearch}
                                                onChange={(e) => setProjectSearch(e.target.value)}
                                                className="pl-8 h-8"
                                            />
                                        </div>
                                    </div>
                                    <div className="max-h-32 overflow-y-auto">
                                        {filteredProjects.map((project, index) => (
                                            <SelectItem key={`project-${project.id}-${index}`} value={project.name}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                        {filteredProjects.length === 0 && (
                                            <div className="p-2 text-sm text-muted-foreground text-center">
                                                No projects found
                                            </div>
                                        )}
                                    </div>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Priority</label>
                            <Select
                                value={formData.priority}
                                onValueChange={(value) => updateFormField('priority', value as Task['priority'])}
                            >
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Low">Low</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Start Date</label>
                            <div className="relative">
                                <CalendarIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                <Input
                                    type="date"
                                    value={formData.startDate || ''}
                                    onChange={(e) => updateFormField('startDate', e.target.value)}
                                    className="pl-10 h-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Due Date</label>
                            <div className="relative">
                                <CalendarIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                <Input
                                    type="date"
                                    value={formData.dueDate || ''}
                                    onChange={(e) => updateFormField('dueDate', e.target.value)}
                                    className="pl-10 h-9"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Assignees */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Assignees</label>
                        <Select 
                            value="" 
                            onValueChange={(value) => {
                                if (value && !formData.assignees?.includes(value)) {
                                    handleAddAssignee(value);
                                }
                            }}
                        >
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder={
                                    loadingTeamMembers 
                                        ? "Loading..." 
                                        : "Assign To..."
                                } />
                            </SelectTrigger>
                            <SelectContent>
                                <div className="p-2">
                                    <div className="relative">
                                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search team members..."
                                            value={memberSearch}
                                            onChange={(e) => setMemberSearch(e.target.value)}
                                            className="pl-8 h-8"
                                        />
                                    </div>
                                </div>
                                <div className="max-h-40 overflow-y-auto">
                                    {filteredTeamMembers.length === 0 ? (
                                        <div className="p-2 text-sm text-muted-foreground text-center">
                                            {loadingTeamMembers ? 'Loading...' : 'No team members found'}
                                        </div>
                                    ) : (
                                        filteredTeamMembers.map((user) => (
                                            <SelectItem key={user.id} value={user.id}>
                                                <div className="flex items-center gap-2">
                                                    <span>{user.name}</span>
                                                    <span className="text-xs text-muted-foreground">({user.email})</span>
                                                </div>
                                            </SelectItem>
                                        ))
                                    )}
                                </div>
                            </SelectContent>
                        </Select>
                        
                        {/* Selected Assignees */}
                        {formData.assignees && formData.assignees.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.assignees.map((assigneeId) => {
                                    // Find team member by ID
                                    const user = allTeamMembers.find(u => u.id === assigneeId);
                                    const isPrimary = formData.team_member_id === assigneeId;
                                    const displayName = user ? user.name : `Member ${assigneeId}`;
                                    
                                    return user ? (
                                        <div key={assigneeId} className={`flex items-center gap-1 px-2 py-1 rounded-md text-sm ${
                                            isPrimary 
                                                ? 'bg-green-100 text-green-800 border border-green-300' 
                                                : 'bg-blue-100 text-blue-800'
                                        }`}>
                                            <span>{displayName}</span>
                                            {isPrimary && (
                                                <span className="text-xs bg-green-200 text-green-700 px-1 rounded">Primary</span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAssignee(assigneeId)}
                                                className="ml-1 hover:bg-opacity-80 rounded-full p-0.5"
                                            >
                                                <span className="hover:text-red-600">×</span>
                                            </button>
                                            {!isPrimary && (
                                                <button
                                                    type="button"
                                                    onClick={() => updateFormField('team_member_id', assigneeId)}
                                                    className="ml-1 hover:bg-opacity-80 rounded-full p-0.5"
                                                    title="Set as primary"
                                                >
                                                    <span className="text-xs">👑</span>
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div key={assigneeId} className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-800 rounded-md text-sm">
                                            <span>{displayName}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAssignee(assigneeId)}
                                                className="ml-1 hover:bg-opacity-80 rounded-full p-0.5"
                                            >
                                                <span className="hover:text-red-600">×</span>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Primary Team Member Display */}
                        {formData.team_member_id && (
                            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <p className="text-sm text-blue-700">
                                    👑 <strong>Primary Team Member:</strong> {
                                        allTeamMembers.find(member => member.id === formData.team_member_id?.toString())?.name || 
                                        'Unknown Member'
                                    }
                                </p>
                                <p className="text-xs text-blue-600 mt-1">
                                    This is the primary assignee for this task.
                                </p>
                            </div>
                        )}

                        {/* Auto-assignment notification */}
                        {selectedProject?.member_name && (
                            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
                                <p className="text-sm text-green-700">
                                    ✅ <strong>Project Member Auto-Assigned:</strong> {selectedProject.member_name}
                                    {selectedProject.member_email && ` (${selectedProject.member_email})`}
                                </p>
                                <p className="text-xs text-green-600 mt-1">
                                    This member has been automatically added to the task assignees based on the selected project.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Status */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Status</label>
                        <Select value={formData.status} onValueChange={(value) => updateFormField('status', value as Task['status'])}>
                            <SelectTrigger className="h-9">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                                <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Tags */}
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Tags</label>
                        <ColorTagSelector selectedTags={formData.tags || []} onChange={(tags) => updateFormField('tags', tags)} />
                    </div>

                    {/* Project Member Auto-Assignment Notice */}
                    {selectedProject?.member_name && (
                        <div className="p-2 bg-green-50 border border-green-200 rounded-md">
                            <p className="text-sm text-green-700">
                                ✅ <strong>Project Member:</strong> {selectedProject.member_name}
                            </p>
                        </div>
                    )}

                    {/* Time Tracking Fields */}
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg border">
                        <h3 className="text-lg font-medium text-foreground">Time Tracking</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-foreground">Hours</label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="999"
                                    value={formData.hours_spent || 0}
                                    onChange={(e) => updateFormField('hours_spent', parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                    className="h-9 bg-background text-foreground border-input"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-foreground">Minutes</label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="59"
                                    value={formData.minutes_spent || 0}
                                    onChange={(e) => updateFormField('minutes_spent', parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                    className="h-9 bg-background text-foreground border-input"
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-foreground">Time Notes (Optional)</label>
                            <Textarea
                                value={formData.time_notes || ''}
                                onChange={(e) => updateFormField('time_notes', e.target.value)}
                                placeholder="What did you work on?"
                                rows={2}
                                className="bg-background text-foreground border-input"
                            />
                        </div>
                        <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                            <p className="text-sm font-medium text-primary">
                                Total Time: {formData.hours_spent || 0}h {formData.minutes_spent || 0}m
                            </p>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={onCancel} className="h-9">
                            Cancel
                        </Button>
                        <Button type="submit" className="h-9">{isEdit ? 'Save Changes' : 'Create Task'}</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

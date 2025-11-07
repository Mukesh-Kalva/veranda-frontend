import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Edit, Filter, FolderClosed, Plus, Trash2, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

interface WorkspaceData {
    id: number;
    name: string;
    is_private: boolean;
    description?: string;
    owner?: string;
    created_at?: string;
    team_members?: TeamMemberData[];
    projects?: ProjectData[];
}

interface TeamMemberData {
    id: number;
    name: string;
    email: string;
    role_data?: {
        id: number;
        name: string;
        display_name: string;
    };
}

interface ProjectData {
    id: number;
    title: string;
    client?: string;
    stage?: string;
}

// No mock data - will fetch from API

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-4xl rounded-lg bg-card p-6 shadow-lg max-h-[80vh] overflow-y-auto">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

const WorkspaceScoping = () => {
    const [workspaces, setWorkspaces] = useState<WorkspaceData[]>([]);
    const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
    const [projects, setProjects] = useState<ProjectData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWorkspace, setEditingWorkspace] = useState<WorkspaceData | null>(null);
    const [filterCriteria, setFilterCriteria] = useState({
        search: '',
        privacy: 'all',
        owner: 'all',
    });
    const [filteredWorkspaces, setFilteredWorkspaces] = useState<WorkspaceData[]>([]);
    const [selectedTeamMemberIds, setSelectedTeamMemberIds] = useState<number[]>([]);
    const [selectedProjectIds, setSelectedProjectIds] = useState<number[]>([]);

    // Memoize the selection change callbacks to prevent infinite re-renders
    const handleTeamMemberSelectionChange = useCallback((selectedIds: number[]) => {
        setSelectedTeamMemberIds(selectedIds);
    }, []);

    const handleProjectSelectionChange = useCallback((selectedIds: number[]) => {
        setSelectedProjectIds(selectedIds);
    }, []);

    // Memoize the reset filters handler
    const handleResetFiltersClick = useCallback(() => {
        const resetCriteria = {
            search: '',
            privacy: 'all',
            owner: 'all',
        };
        setFilterCriteria(resetCriteria);
        setFilteredWorkspaces(workspaces);
    }, [workspaces]);

    // Memoize the show filter modal handler
    const handleShowFilterModal = useCallback(() => {
        setShowFilterModal(true);
    }, []);

    // Memoize modal handlers
    const handleOpenModal = useCallback(() => {
        setIsModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
    }, []);

    // Fetch workspaces
    const fetchWorkspaces = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/workspaces');
            if (response.data.success) {
                setWorkspaces(response.data.workspaces);
                setFilteredWorkspaces(response.data.workspaces);
            }
        } catch (error: any) {
            console.error('Error fetching workspaces:', error);
            if (error.response?.status === 401) {
                console.log('Authentication required. Please log in.');
                // You might want to redirect to login page here
            }
            // Set empty arrays to prevent errors
            setWorkspaces([]);
            setFilteredWorkspaces([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch team members
    const fetchTeamMembers = async () => {
        try {
            const response = await axios.get('/api/team-members');
            if (response.data.success) {
                setTeamMembers(response.data.team_members);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
            // Set empty array to prevent errors
            setTeamMembers([]);
        }
    };

    // Fetch projects
    const fetchProjects = async () => {
        try {
            const response = await axios.get('/api/projects');
            if (response.data.success) {
                setProjects(response.data.projects);
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
            // Set empty array to prevent errors
            setProjects([]);
        }
    };

    useEffect(() => {
        fetchWorkspaces();
        fetchTeamMembers();
        fetchProjects();
    }, []);

    // Reset selected IDs when modal opens/closes
    useEffect(() => {
        if (isModalOpen) {
            if (editingWorkspace) {
                setSelectedTeamMemberIds(editingWorkspace.team_members?.map(tm => tm.id) || []);
                setSelectedProjectIds(editingWorkspace.projects?.map(p => p.id) || []);
            } else {
                setSelectedTeamMemberIds([]);
                setSelectedProjectIds([]);
            }
        }
    }, [isModalOpen, editingWorkspace]);



    const showNotification = (message: string, type: 'success' | 'error') => {
        const notification = document.createElement('div');
        notification.className = `fixed bottom-4 right-4 p-4 rounded shadow-md z-50 ${
            type === 'success' 
                ? 'bg-green-100 border-l-4 border-green-500 text-green-700' 
                : 'bg-red-100 border-l-4 border-red-500 text-red-700'
        }`;
        notification.innerHTML = `
            <div class="flex items-center">
                <div class="py-1">
                    <svg class="h-6 w-6 mr-4 ${type === 'success' ? 'text-green-500' : 'text-red-500'}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        ${type === 'success' 
                            ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />'
                            : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />'
                        }
                    </svg>
                </div>
                <div>
                    <p class="font-bold">${type === 'success' ? 'Success!' : 'Error!'}</p>
                    <p class="text-sm">${message}</p>
                </div>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    };

    const handleAddWorkspace = async (workspaceData: any) => {
        try {
            const response = await axios.post('/api/workspaces', workspaceData);
            if (response.data.success) {
                fetchWorkspaces();
                setIsModalOpen(false);
                showNotification('Workspace created successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error creating workspace:', error);
            showNotification(error.response?.data?.message || 'Failed to create workspace', 'error');
        }
    };

    const handleEditWorkspace = (workspace: WorkspaceData) => {
        setEditingWorkspace(workspace);
        setIsModalOpen(true);
    };

    const handleUpdateWorkspace = async (updatedWorkspaceData: any) => {
        try {
            const response = await axios.put(`/api/workspaces/${editingWorkspace?.id}`, updatedWorkspaceData);
            if (response.data.success) {
                fetchWorkspaces();
                setEditingWorkspace(null);
                setIsModalOpen(false);
                showNotification('Workspace updated successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error updating workspace:', error);
            showNotification(error.response?.data?.message || 'Failed to update workspace', 'error');
        }
    };

    const handleDeleteWorkspace = async (id: number) => {
        if (!confirm('Are you sure you want to delete this workspace?')) return;
        
        try {
            const response = await axios.delete(`/api/workspaces/${id}`);
            if (response.data.success) {
                fetchWorkspaces();
                showNotification('Workspace deleted successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error deleting workspace:', error);
            showNotification(error.response?.data?.message || 'Failed to delete workspace', 'error');
        }
    };

    const applyFilters = (workspaceList: WorkspaceData[], criteria: typeof filterCriteria) => {
        return workspaceList.filter((workspace) => {
            const searchMatch = criteria.search === '' ||
                workspace.name.toLowerCase().includes(criteria.search.toLowerCase()) ||
                workspace.description?.toLowerCase().includes(criteria.search.toLowerCase());
            const privacyMatch = criteria.privacy === 'all' ||
                (criteria.privacy === 'private' && workspace.is_private) ||
                (criteria.privacy === 'shared' && !workspace.is_private);
            const ownerMatch = criteria.owner === 'all' || workspace.owner === criteria.owner;

            return searchMatch && privacyMatch && ownerMatch;
        });
    };

    const handleFilterChange = (field: keyof typeof filterCriteria, value: string) => {
        const updatedCriteria = { ...filterCriteria, [field]: value };
        setFilterCriteria(updatedCriteria);
        setFilteredWorkspaces(applyFilters(workspaces, updatedCriteria));
    };



    // ClickUp-style filter state
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [activeFilters, setActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);

    // Apply ClickUp-style filters
    const applyClickUpFilters = (workspace: WorkspaceData) => {
        if (activeFilters.length === 0) return true;

        return activeFilters.every(filter => {
            const fieldValue = (workspace as any)[filter.field];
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

    const getUniqueOwners = () => {
        const owners = workspaces.map(w => w.owner).filter(Boolean);
        return Array.from(new Set(owners));
    };

    // Memoize unique owners to prevent recalculation on every render
    const uniqueOwners = useMemo(() => getUniqueOwners(), [workspaces]);

    // Memoize the close filter modal handler
    const handleCloseFilterModal = useCallback(() => {
        setShowFilterModal(false);
    }, []);

    // Memoize filter criteria calculations
    const hasActiveFilters = useMemo(() => 
        Object.values(filterCriteria).some((value) => value !== '' && value !== 'all'), 
        [filterCriteria]
    );

    const activeFilterCount = useMemo(() => 
        Object.values(filterCriteria).filter((value) => value !== '' && value !== 'all').length, 
        [filterCriteria]
    );

    return (
        <div className="space-y-6">


            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Workspace Management</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Manage workspaces and their scoping</p>
                </div>
                <Button onClick={handleOpenModal} className="bg-blue-600 text-white hover:bg-blue-700">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Workspace
                </Button>
            </div>


            {/* Workspace Statistics */}
            <Card>
              
                <CardContent>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                            <div className="flex items-center space-x-2">
                                <FolderClosed className="h-5 w-5 text-blue-600" />
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{workspaces.length}</p>
                                    <p className="text-sm text-muted-foreground">Total Workspaces</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                            <div className="flex items-center space-x-2">
                                <Users className="h-5 w-5 text-green-600" />
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {workspaces.reduce((acc, w) => acc + (w.team_members?.length || 0), 0)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">Total Team Members</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                            <div className="flex items-center space-x-2">
                                <FolderClosed className="h-5 w-5 text-purple-600" />
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {workspaces.reduce((acc, w) => acc + (w.projects?.length || 0), 0)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">Total Projects</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-lg border border-border bg-muted p-4 dark:bg-slate-700/50">
                            <div className="flex items-center space-x-2">
                                <FolderClosed className="h-5 w-5 text-orange-600" />
                                <div>
                                    <p className="text-2xl font-bold text-foreground">
                                        {workspaces.filter(w => w.is_private).length}
                                    </p>
                                    <p className="text-sm text-muted-foreground">Private Workspaces</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Workspace Filters */}
            <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                    <div className="flex-1">
                        <Input
                            type="text"
                            placeholder="Search workspaces..."
                            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                            value={filterCriteria.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Select value={filterCriteria.privacy} onValueChange={(value) => handleFilterChange('privacy', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Privacy" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Privacy</SelectItem>
                                <SelectItem value="private">Private</SelectItem>
                                <SelectItem value="shared">Shared</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={filterCriteria.owner} onValueChange={(value) => handleFilterChange('owner', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Owners" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Owners</SelectItem>
                                {uniqueOwners.map((owner) => (
                                    <SelectItem key={owner} value={owner || ''}>
                                        {owner}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button
                            variant="outline"
                            onClick={handleResetFiltersClick}
                            className="border-border bg-background text-foreground hover:bg-accent"
                        >
                            Clear
                        </Button>
                        <Button
                            variant="outline"
                            className="border-border bg-background text-foreground hover:bg-accent"
                            onClick={handleShowFilterModal}
                        >
                            <Filter className="mr-2 h-4 w-4" />
                            Filter
                            {hasActiveFilters && (
                                <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                                    {activeFilterCount}
                                </span>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Workspaces Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-muted-foreground">Loading workspaces...</p>
                    </div>
                </div>
            ) : filteredWorkspaces.length === 0 ? (
                <div className="text-center py-8">
                    <FolderClosed className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No workspaces found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredWorkspaces.map((workspace) => (
                    <Card key={workspace.id} className="shadow-sm">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg text-foreground dark:text-[rgb(43,127,255)]">{workspace.name}</CardTitle>
                                <Badge
                                    variant={workspace.is_private ? 'destructive' : 'default'}
                                    className="text-xs"
                                >
                                    {workspace.is_private ? 'Private' : 'Shared'}
                                </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{workspace.description}</p>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Owner:</span>
                                <span className="font-medium text-foreground">{workspace.owner}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Team Members:</span>
                                <span className="font-medium text-foreground">{workspace.team_members?.length || 0} members</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Projects:</span>
                                <span className="font-medium text-foreground">{workspace.projects?.length || 0} projects</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Created:</span>
                                <span className="font-medium text-foreground">{workspace.created_at}</span>
                            </div>
                            <div className="flex items-center space-x-2 pt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEditWorkspace(workspace)}
                                    className="flex-1"
                                >
                                    <Edit className="mr-1 h-3 w-3" />
                                    Edit
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDeleteWorkspace(workspace.id)}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                </div>
            )}


            {/* Add/Edit Workspace Modal */}
            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingWorkspace ? 'Edit Workspace' : 'Add Workspace'}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget as HTMLFormElement);
                        const workspaceData = {
                            name: formData.get('name') as string,
                            description: formData.get('description') as string,
                            is_private: formData.get('is_private') === 'true',
                            owner: formData.get('owner') as string,
                            team_member_ids: selectedTeamMemberIds,
                            project_ids: selectedProjectIds,
                        };

                        if (editingWorkspace) {
                            handleUpdateWorkspace(workspaceData);
                        } else {
                            handleAddWorkspace(workspaceData);
                        }
                        handleCloseModal();
                    }}
                    className="space-y-4"
                >
                    <div>
                        <label htmlFor="name" className="mb-1 block text-sm font-medium text-foreground">
                            Workspace Name
                        </label>
                        <Input id="name" name="name" type="text" defaultValue={editingWorkspace?.name} required />
                    </div>
                    <div>
                        <label htmlFor="description" className="mb-1 block text-sm font-medium text-foreground">
                            Description
                        </label>
                        <Input
                            id="description"
                            name="description"
                            type="text"
                            defaultValue={editingWorkspace?.description}
                            placeholder="Brief description of the workspace"
                        />
                    </div>
                    <div>
                        <label htmlFor="owner" className="mb-1 block text-sm font-medium text-foreground">
                            Owner
                        </label>
                        <Input
                            id="owner"
                            name="owner"
                            type="text"
                            defaultValue={editingWorkspace?.owner}
                            placeholder="Workspace owner"
                        />
                    </div>
                    <div>
                        <label htmlFor="is_private" className="mb-1 block text-sm font-medium text-foreground">
                            Privacy
                        </label>
                        <Select name="is_private" defaultValue={editingWorkspace?.is_private?.toString()}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select privacy" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="false">Shared</SelectItem>
                                <SelectItem value="true">Private</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-foreground">
                            Team Members
                        </label>
                        <div className="border border-border rounded-md p-3 bg-muted/30 max-h-32 overflow-y-auto">
                            <div className="space-y-1">
                                {teamMembers.map((member) => (
                                    <div key={member.id} className="flex items-center space-x-2 p-1 hover:bg-muted/50 rounded">
                                        <Checkbox
                                            id={`member-${member.id}`}
                                            checked={selectedTeamMemberIds.includes(member.id)}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    handleTeamMemberSelectionChange([...selectedTeamMemberIds, member.id]);
                                                } else {
                                                    handleTeamMemberSelectionChange(selectedTeamMemberIds.filter(id => id !== member.id));
                                                }
                                            }}
                                        />
                                        <Label htmlFor={`member-${member.id}`} className="text-sm cursor-pointer flex-1">
                                            {member.name}
                                            {member.role_data && (
                                                <span className="text-muted-foreground ml-1">
                                                    ({member.role_data.display_name})
                                                </span>
                                            )}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-foreground">
                            Projects
                        </label>
                        <div className="border border-border rounded-md p-3 bg-muted/30 max-h-32 overflow-y-auto">
                            <div className="space-y-1">
                                {projects.map((project) => (
                                    <div key={project.id} className="flex items-center space-x-2 p-1 hover:bg-muted/50 rounded">
                                        <Checkbox
                                            id={`project-${project.id}`}
                                            checked={selectedProjectIds.includes(project.id)}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    handleProjectSelectionChange([...selectedProjectIds, project.id]);
                                                } else {
                                                    handleProjectSelectionChange(selectedProjectIds.filter(id => id !== project.id));
                                                }
                                            }}
                                        />
                                        <Label htmlFor={`project-${project.id}`} className="text-sm cursor-pointer flex-1">
                                            {project.title}
                                            {project.client && (
                                                <span className="text-muted-foreground ml-1">
                                                    ({project.client})
                                                </span>
                                            )}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button type="submit">{editingWorkspace ? 'Update' : 'Add'} Workspace</Button>
                    </div>
                </form>
            </Modal>

            {/* ClickUp-style Filter Modal */}
            <Dialog open={showFilterModal} onOpenChange={(open) => setShowFilterModal(open)}>
                <DialogContent className="max-w-4xl bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle>Advanced Workspace Filters</DialogTitle>
                        <DialogDescription>
                            Create complex filter conditions to find specific workspaces.
                        </DialogDescription>
                    </DialogHeader>
                    <ClickUpWorkspaceFilterModalContent
                        workspaces={workspaces}
                        activeFilters={activeFilters}
                        setActiveFilters={setActiveFilters}
                        onClose={handleCloseFilterModal}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};

// ClickUp-style Filter Modal Content for Workspaces
const ClickUpWorkspaceFilterModalContent = ({
    workspaces,
    activeFilters,
    setActiveFilters,
    onClose
}: {
    workspaces: WorkspaceData[];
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
    const [selectedField, setSelectedField] = useState('name');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'name', label: 'Workspace Name' },
        { value: 'is_private', label: 'Privacy' },
        { value: 'team_members', label: 'Team Members' },
        { value: 'projects', label: 'Projects' },
        { value: 'owner', label: 'Owner' },
        { value: 'description', label: 'Description' }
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
                            workspaces={workspaces}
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
                                        ×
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

// Filter Value Input Component for Workspaces
const FilterValueInput = ({
    field,
    value,
    onChange,
    workspaces
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    workspaces: WorkspaceData[];
}) => {
    const [searchValue, setSearchValue] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Get unique values for the selected field
    const getFieldValues = () => {
        const values = new Set<string>();
        workspaces.forEach(workspace => {
            const fieldValue = (workspace as any)[field];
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

// Breadcrumbs for navigation
const breadcrumbs: Array<{ title: string; href: string }> = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Workspaces', href: '/workspaces' },
];



export { WorkspaceScoping };

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Edit, Filter, Trash2, Users, ArrowUpDown, ArrowUp, ArrowDown, Grid3X3, List, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';

interface TeamMember {
    id: number;
    name: string;
    email: string;
    role_id?: number;
    role?: string;
    role_data?: {
        id: number;
        name: string;
        display_name: string;
    };
    phone: string;
    notes: string;
    is_active: boolean;
    status: string;
    created_at: string;
}

interface Role {
    id: number;
    name: string;
    display_name: string;
    description?: string;
    color?: string;
    is_active: boolean;
}

const TeamList = () => {
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    // Form states
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role_id: '',
        role: '',
        phone: '',
        notes: '',
        is_active: true
    });

    const [sortConfig, setSortConfig] = useState<{
        key: keyof TeamMember | null;
        direction: 'asc' | 'desc';
    }>({ key: null, direction: 'asc' });

    // Group by state for team members
    const [groupBy, setGroupBy] = useState<'none' | 'role' | 'status'>('none');
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

    // Column visibility state for team members
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
        'id', 'name', 'email', 'role', 'position', 'department', 'status'
    ]));

    // Available columns for team members table
    const availableColumns = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'phone', label: 'Phone' },
        { key: 'status', label: 'Status' },
        { key: 'created_at', label: 'Created' },
    ];

    // Fetch team members
    const fetchTeamMembers = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/team-members');
            if (response.data.success) {
                setTeamMembers(response.data.team_members);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch roles
    const fetchRoles = async () => {
        try {
            const response = await axios.get('/api/roles');
            if (response.data.success) {
                setRoles(response.data.roles);
            }
        } catch (error) {
            console.error('Error fetching roles:', error);
        }
    };

    useEffect(() => {
        fetchTeamMembers();
        fetchRoles();
    }, []);

    // Create team member
    const handleCreate = async () => {
        // Validate required fields
        if (!formData.name.trim() || !formData.email.trim()) {
            showNotification('Please fill in all required fields (Name, Email)', 'error');
            return;
        }

        try {
            const response = await axios.post('/api/team-members', formData);
            if (response.data.success) {
                setShowCreateModal(false);
                resetForm();
                fetchTeamMembers();
                showNotification('Team member created successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error creating team member:', error);
            if (error.response?.data?.errors) {
                const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
                showNotification(errorMessages, 'error');
            } else {
                showNotification(error.response?.data?.message || 'Failed to create team member', 'error');
            }
        }
    };

    // Update team member
    const handleUpdate = async () => {
        if (!selectedMember) return;
        
        // Validate required fields
        if (!formData.name.trim() || !formData.email.trim()) {
            showNotification('Please fill in all required fields (Name, Email)', 'error');
            return;
        }
        
        try {
            const response = await axios.put(`/api/team-members/${selectedMember.id}`, formData);
            if (response.data.success) {
                setShowEditModal(false);
                resetForm();
                fetchTeamMembers();
                showNotification('Team member updated successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error updating team member:', error);
            if (error.response?.data?.errors) {
                const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
                showNotification(errorMessages, 'error');
            } else {
                showNotification(error.response?.data?.message || 'Failed to update team member', 'error');
            }
        }
    };

    // Delete team member
    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this team member?')) return;
        
        try {
            const response = await axios.delete(`/api/team-members/${id}`);
            if (response.data.success) {
                fetchTeamMembers();
                showNotification('Team member deleted successfully!', 'success');
            }
        } catch (error: any) {
            console.error('Error deleting team member:', error);
            showNotification(error.response?.data?.message || 'Failed to delete team member', 'error');
        }
    };

    // Edit team member
    const handleEdit = (member: TeamMember) => {
        setSelectedMember(member);
        setFormData({
            name: member.name,
            email: member.email,
            role_id: member.role_id?.toString() || '',
            role: member.role || '',
            phone: member.phone || '',
            notes: member.notes || '',
            is_active: member.is_active || true
        });
        setShowEditModal(true);
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            role_id: '',
            role: '',
            phone: '',
            notes: '',
            is_active: true
        });
        setSelectedMember(null);
    };

    // Show notification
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

    // Filter team members
    const filteredTeamMembers = teamMembers.filter(member => {
        const roleName = member.role_data?.display_name || member.role_data?.name || member.role || '';
        const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            roleName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || 
                            (statusFilter === 'active' && member.is_active) ||
                            (statusFilter === 'inactive' && !member.is_active);
        return matchesSearch && matchesStatus;
    });

    // Sort team members
    const sortedTeamMembers = useMemo(() => {
        if (!sortConfig.key) return filteredTeamMembers;

        return [...filteredTeamMembers].sort((a, b) => {
            let aValue: any = a[sortConfig.key!];
            let bValue: any = b[sortConfig.key!];

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredTeamMembers, sortConfig]);

    // Handle sort
    const handleSort = (key: keyof TeamMember) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: keyof TeamMember) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="h-4 w-4 ml-1" />;
        }
        return sortConfig.direction === 'asc' ? (
            <ArrowUp className="h-4 w-4 ml-1" />
        ) : (
            <ArrowDown className="h-4 w-4 ml-1" />
        );
    };

    // Column management functions
    const toggleColumn = (columnKey: string) => {
        const newVisibleColumns = new Set(visibleColumns);
        if (newVisibleColumns.has(columnKey)) {
            newVisibleColumns.delete(columnKey);
        } else {
            newVisibleColumns.add(columnKey);
        }
        setVisibleColumns(newVisibleColumns);
    };

    const resetColumnsToDefaults = () => {
        setVisibleColumns(new Set(['id', 'name', 'email', 'role', 'status']));
    };

    const selectAllColumns = () => {
        const allColumns = new Set(availableColumns.map(col => col.key));
        setVisibleColumns(allColumns);
    };

    return (
        <div className="space-y-4 overflow-x-auto md:space-y-6">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Team Members</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Manage your project team members</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-1">
                        <Button
                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className="h-8 px-2"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className="h-8 px-2"
                        >
                            <Grid3X3 className="h-4 w-4" />
                        </Button>
                    </div>

                    <Button
                        onClick={() => {
                            setSelectedMember(null);
                            setShowCreateModal(true);
                        }}
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Team Member
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                    <div className="flex-1">
                        <Input
                            type="text"
                            placeholder="Search by name, email, or role..."
                            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button
                            variant="outline"
                            className="border-border bg-background text-foreground hover:bg-accent"
                            onClick={() => setIsColumnModalOpen(true)}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Columns
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Team Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{teamMembers.length}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {teamMembers.filter(m => m.is_active).length}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Roles</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {new Set(teamMembers.map(m => m.role).filter(Boolean)).size}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Team Members List */}
            <Card>
                <CardHeader>
                    <CardTitle>Team Members</CardTitle>
                    <CardDescription>
                        {filteredTeamMembers.length} of {teamMembers.length} team members
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-muted-foreground">Loading team members...</p>
                            </div>
                        </div>
                    ) : filteredTeamMembers.length === 0 ? (
                        <div className="text-center py-8">
                            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No team members found</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {sortedTeamMembers.map((member) => (
                                <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                            <span className="text-white font-semibold text-sm">
                                                {member.name.split(' ').map(word => word[0]).join('').toUpperCase()}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="font-medium">{member.name}</h3>
                                            <p className="text-sm text-muted-foreground">{member.email}</p>
                                            {member.role_data && (
                                                <Badge variant="secondary" className="mt-1">
                                                    {member.role_data.display_name || member.role_data.name}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Badge variant={member.is_active ? 'default' : 'secondary'}>
                                            {member.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEdit(member)}
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDelete(member.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Add New Team Member</DialogTitle>
                        <DialogDescription>
                            Create a new team member account
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-3 py-3">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="Enter team member name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    placeholder="Enter email address"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role_id">Role</Label>
                                <Select 
                                    value={formData.role_id} 
                                    onValueChange={(value) => {
                                        const selectedRole = roles.find(role => role.id.toString() === value);
                                        setFormData({
                                            ...formData, 
                                            role_id: value,
                                            role: selectedRole?.name || ''
                                        });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((role) => (
                                            <SelectItem key={role.id} value={role.id.toString()}>
                                                {role.display_name || role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    placeholder="Enter phone number"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="is_active">Status</Label>
                            <Select 
                                value={formData.is_active ? 'active' : 'inactive'} 
                                onValueChange={(value) => setFormData({...formData, is_active: value === 'active'})}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                placeholder="Additional notes about this team member"
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreate}>
                            Create Team Member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Edit Team Member</DialogTitle>
                        <DialogDescription>
                            Update team member information
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-3 py-3">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Name *</Label>
                                <Input
                                    id="edit-name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    placeholder="Enter team member name"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-email">Email *</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    placeholder="Enter email address"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-role_id">Role</Label>
                                <Select 
                                    value={formData.role_id} 
                                    onValueChange={(value) => {
                                        const selectedRole = roles.find(role => role.id.toString() === value);
                                        setFormData({
                                            ...formData, 
                                            role_id: value,
                                            role: selectedRole?.name || ''
                                        });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((role) => (
                                            <SelectItem key={role.id} value={role.id.toString()}>
                                                {role.display_name || role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-phone">Phone</Label>
                                <Input
                                    id="edit-phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    placeholder="Enter phone number"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-is_active">Status</Label>
                                <Select 
                                    value={formData.is_active ? 'active' : 'inactive'} 
                                    onValueChange={(value) => setFormData({...formData, is_active: value === 'active'})}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-notes">Notes</Label>
                            <Textarea
                                id="edit-notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                placeholder="Additional notes about this team member"
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEditModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdate}>
                            Update Team Member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Column Management Modal */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Manage Columns</DialogTitle>
                        <DialogDescription>
                            Select which columns to display in the team members table
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {availableColumns.map((column) => (
                            <div key={column.key} className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id={column.key}
                                    checked={visibleColumns.has(column.key)}
                                    onChange={() => toggleColumn(column.key)}
                                    className="h-4 w-4"
                                />
                                <Label htmlFor={column.key}>{column.label}</Label>
                            </div>
                        ))}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={resetColumnsToDefaults}>
                            Reset to Defaults
                        </Button>
                        <Button variant="outline" onClick={selectAllColumns}>
                            Select All
                        </Button>
                        <Button onClick={() => setIsColumnModalOpen(false)}>
                            Apply
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export { TeamList };

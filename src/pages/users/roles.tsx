import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Edit, Plus, Shield, Trash2, Users, Settings, Eye } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface Role {
    id: number;
    name: string;
    display_name: string;
    description: string;
    color: string;
    is_default: boolean;
    is_active: boolean;
    priority: number;
    permissions: Permission[];
    members_count?: number;
}

interface Permission {
    id: number;
    name: string;
    display_name: string;
    description: string;
    module: string;
    action: string;
    is_active: boolean;
    priority: number;
}

interface Module {
    name: string;
    permissions: Permission[];
}

const RolesAndPermissions = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Record<string, Permission[]>>({});
    const [modules, setModules] = useState<string[]>([]);
    const [roleStats, setRoleStats] = useState<any[]>([]);
    
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [editingPermission, setEditingPermission] = useState<Permission | null>(null);
    
    const [roleForm, setRoleForm] = useState({
        name: '',
        display_name: '',
        description: '',
        color: '#6B7280',
        is_default: false,
        priority: 0,
        permissions: [] as number[]
    });

    const [permissionForm, setPermissionForm] = useState({
        name: '',
        display_name: '',
        description: '',
        module: '',
        action: '',
        priority: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch data from API
    const fetchData = async () => {
        try {
            setLoading(true);
            const [rolesRes, permissionsRes, modulesRes, statsRes] = await Promise.all([
                axios.get('/api/roles'),
                axios.get('/api/permissions'),
                axios.get('/api/modules'),
                axios.get('/api/role-stats')
            ]);

            if (rolesRes.data.success) setRoles(rolesRes.data.roles || []);
            if (permissionsRes.data.success) setPermissions(permissionsRes.data.permissions || {});
            if (modulesRes.data.success) setModules(modulesRes.data.modules || []);
            if (statsRes.data.success) setRoleStats(statsRes.data.stats || []);
        } catch (error: any) {
            console.error('Error fetching data:', error);
            setError(error.response?.data?.message || 'Failed to fetch data');
            // Set default values on error
            setRoles([]);
            setPermissions({});
            setModules([]);
            setRoleStats([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Role management functions
    const handleCreateRole = async () => {
        try {
            // Validate form data
            if (!roleForm.name.trim()) {
                alert('Role name is required');
                return;
            }
            if (!roleForm.display_name.trim()) {
                alert('Display name is required');
                return;
            }

            const response = await axios.post('/api/roles', roleForm);
            if (response.data.success) {
                setIsRoleModalOpen(false);
                resetRoleForm();
                fetchData();
                alert('Role created successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to create role');
        }
    };

    const handleUpdateRole = async () => {
        if (!selectedRole) return;
        
        try {
            // Validate form data
            if (!roleForm.name.trim()) {
                alert('Role name is required');
                return;
            }
            if (!roleForm.display_name.trim()) {
                alert('Display name is required');
                return;
            }

            const response = await axios.put(`/api/roles/${selectedRole.id}`, roleForm);
            if (response.data.success) {
                setIsRoleModalOpen(false);
                setSelectedRole(null);
                resetRoleForm();
                fetchData();
                alert('Role updated successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to update role');
        }
    };

    const handleDeleteRole = async (roleId: number) => {
        if (!confirm('Are you sure you want to delete this role?')) return;
        
        try {
            const response = await axios.delete(`/api/roles/${roleId}`);
            if (response.data.success) {
                fetchData();
                alert('Role deleted successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete role');
        }
    };

    const handleEditRole = (role: Role) => {
        setSelectedRole(role);
        setRoleForm({
            name: role.name,
            display_name: role.display_name,
            description: role.description || '',
            color: role.color,
            is_default: role.is_default,
            priority: role.priority,
            permissions: role.permissions?.map(p => p.id) || []
        });
        setIsRoleModalOpen(true);
    };

    // Permission management functions
    const handleCreatePermission = async () => {
        try {
            // Validate form data
            if (!permissionForm.name.trim()) {
                alert('Permission name is required');
                return;
            }
            if (!permissionForm.display_name.trim()) {
                alert('Display name is required');
                return;
            }
            if (!permissionForm.module.trim() || permissionForm.module === 'custom') {
                alert('Please enter a valid module name');
                return;
            }
            if (!permissionForm.action.trim() || permissionForm.action === 'custom') {
                alert('Please enter a valid action name');
                return;
            }

            const response = await axios.post('/api/permissions', permissionForm);
            if (response.data.success) {
                setIsPermissionModalOpen(false);
                resetPermissionForm();
                fetchData();
                alert('Permission created successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to create permission');
        }
    };

    const handleUpdatePermission = async () => {
        if (!editingPermission) return;
        
        try {
            // Validate form data
            if (!permissionForm.name.trim()) {
                alert('Permission name is required');
                return;
            }
            if (!permissionForm.display_name.trim()) {
                alert('Display name is required');
                return;
            }
            if (!permissionForm.module.trim() || permissionForm.module === 'custom') {
                alert('Please enter a valid module name');
                return;
            }
            if (!permissionForm.action.trim() || permissionForm.action === 'custom') {
                alert('Please enter a valid action name');
                return;
            }

            const response = await axios.put(`/api/permissions/${editingPermission.id}`, permissionForm);
            if (response.data.success) {
                setIsPermissionModalOpen(false);
                setEditingPermission(null);
                resetPermissionForm();
                fetchData();
                alert('Permission updated successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to update permission');
        }
    };

    const handleDeletePermission = async (permissionId: number) => {
        if (!confirm('Are you sure you want to delete this permission?')) return;
        
        try {
            const response = await axios.delete(`/api/permissions/${permissionId}`);
            if (response.data.success) {
                fetchData();
                alert('Permission deleted successfully!');
            }
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to delete permission');
        }
    };

    const handleEditPermission = (permission: Permission) => {
        setEditingPermission(permission);
        setPermissionForm({
            name: permission.name,
            display_name: permission.display_name,
            description: permission.description || '',
            module: permission.module,
            action: permission.action,
            priority: permission.priority
        });
        setIsPermissionModalOpen(true);
    };

    // Form reset functions
    const resetRoleForm = () => {
        setRoleForm({
            name: '',
            display_name: '',
            description: '',
            color: '#6B7280',
            is_default: false,
            priority: 0,
            permissions: []
        });
    };

    const resetPermissionForm = () => {
        setPermissionForm({
            name: '',
            display_name: '',
            description: '',
            module: '',
            action: '',
            priority: 0
        });
    };

    const openCreateRoleModal = () => {
        setSelectedRole(null);
        resetRoleForm();
        setIsRoleModalOpen(true);
    };

    const openCreatePermissionModal = () => {
        setEditingPermission(null);
        resetPermissionForm();
        setIsPermissionModalOpen(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-muted-foreground">Loading roles and permissions...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="text-center">
                    <div className="text-red-500 mb-4">
                        <Shield className="h-12 w-12 mx-auto" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Error Loading Data</h3>
                    <p className="text-muted-foreground mb-4">{error}</p>
                    <Button onClick={fetchData} variant="outline">
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    // Check if we have any data
    const hasRoles = Array.isArray(roles) && roles.length > 0;
    const hasPermissions = permissions && Object.keys(permissions).length > 0;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading roles and permissions...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <p className="text-red-500 mb-4">{error}</p>
                    <Button onClick={fetchData} variant="outline">
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Roles & Permissions</h2>
                    <p className="text-muted-foreground">Manage user roles and their permissions</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={openCreatePermissionModal} variant="outline">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Permission
                    </Button>
                    <Button onClick={openCreateRoleModal}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Role
                    </Button>
                </div>
            </div>

            {/* Role Statistics */}
            {hasRoles && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.isArray(roleStats) && roleStats.map((stat) => (
                    <Card key={stat.id}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                                    <p className="text-2xl font-bold text-foreground">{stat.member_count}</p>
                                </div>
                                <div 
                                    className="w-3 h-3 rounded-full" 
                                    style={{ backgroundColor: stat.color }}
                                ></div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stat.permission_count} permissions
                            </p>
                        </CardContent>
                    </Card>
                ))}
                </div>
            )}

            {/* Main Content */}
            <Tabs defaultValue="roles" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="roles">Roles</TabsTrigger>
                    <TabsTrigger value="permissions">Permissions</TabsTrigger>
                </TabsList>

                <TabsContent value="roles" className="space-y-4">
                    {hasRoles ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Array.isArray(roles) && roles.map((role) => (
                            <Card key={role.id} className="relative">
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div 
                                                className="w-3 h-3 rounded-full" 
                                                style={{ backgroundColor: role.color }}
                                            ></div>
                                            <CardTitle className="text-lg">{role.display_name}</CardTitle>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleEditRole(role)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDeleteRole(role.id)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    {role.is_default && (
                                        <Badge variant="secondary" className="w-fit">Default</Badge>
                                    )}
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground mb-3">
                                        {role.description || 'No description provided'}
                                    </p>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Permissions:</span>
                                            <span className="font-medium">{role.permissions?.length || 0}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Members:</span>
                                            <span className="font-medium">{roleStats.find(s => s.id === role.id)?.member_count || 0}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Priority:</span>
                                            <span className="font-medium">{role.priority}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">No Roles Found</h3>
                            <p className="text-muted-foreground mb-4">Create your first role to get started</p>
                            <Button onClick={openCreateRoleModal}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create First Role
                            </Button>
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="permissions" className="space-y-4">
                    {hasPermissions ? (
                        Object.entries(permissions).map(([module, modulePermissions]) => (
                        <Card key={module}>
                            <CardHeader>
                                <CardTitle className="text-lg capitalize">{module} Permissions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {Array.isArray(modulePermissions) && modulePermissions.map((permission) => (
                                        <div key={permission.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div>
                                                <p className="font-medium text-sm">{permission.display_name}</p>
                                                <p className="text-xs text-muted-foreground">{permission.description}</p>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEditPermission(permission)}
                                                >
                                                    <Edit className="h-3 w-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeletePermission(permission.id)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                    ) : (
                        <div className="text-center py-8">
                            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">No Permissions Found</h3>
                            <p className="text-muted-foreground mb-4">Create your first permission to get started</p>
                            <Button onClick={openCreatePermissionModal}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create First Permission
                            </Button>
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            {/* Role Modal */}
            <Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {selectedRole ? 'Edit Role' : 'Create New Role'}
                        </DialogTitle>
                        <DialogDescription>
                            Define role details and assign permissions
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="role-name">Role Name</Label>
                                <Input
                                    id="role-name"
                                    value={roleForm.name}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        setRoleForm({
                                            ...roleForm, 
                                            name: name,
                                            // Auto-generate display name if it's empty or matches the old name
                                            display_name: roleForm.display_name === '' || roleForm.display_name === roleForm.name 
                                                ? name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' ')
                                                : roleForm.display_name
                                        });
                                    }}
                                    placeholder="e.g., admin, manager"
                                />
                            </div>
                            <div>
                                <Label htmlFor="role-display-name">Display Name</Label>
                                <Input
                                    id="role-display-name"
                                    value={roleForm.display_name}
                                    onChange={(e) => setRoleForm({...roleForm, display_name: e.target.value})}
                                    placeholder="e.g., Administrator"
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="role-description">Description</Label>
                            <Textarea
                                id="role-description"
                                value={roleForm.description}
                                onChange={(e) => setRoleForm({...roleForm, description: e.target.value})}
                                placeholder="Describe the role's purpose and responsibilities"
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="role-color">Color</Label>
                                <Input
                                    id="role-color"
                                    type="color"
                                    value={roleForm.color}
                                    onChange={(e) => setRoleForm({...roleForm, color: e.target.value})}
                                />
                            </div>
                            <div>
                                <Label htmlFor="role-priority">Priority</Label>
                                <Input
                                    id="role-priority"
                                    type="number"
                                    value={roleForm.priority}
                                    onChange={(e) => setRoleForm({...roleForm, priority: parseInt(e.target.value)})}
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-6">
                                <Checkbox
                                    id="role-default"
                                    checked={roleForm.is_default}
                                    onCheckedChange={(checked) => setRoleForm({...roleForm, is_default: checked as boolean})}
                                />
                                <Label htmlFor="role-default">Default Role</Label>
                            </div>
                        </div>
                        
                        {/* Permissions Selection */}
                        <div>
                            <Label>Permissions</Label>
                            <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                                {hasPermissions ? (
                                    Object.entries(permissions).map(([module, modulePermissions]) => (
                                    <div key={module} className="border rounded-lg p-3">
                                        <h4 className="font-medium text-sm capitalize mb-2">{module}</h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            {Array.isArray(modulePermissions) && modulePermissions.map((permission) => (
                                                <div key={permission.id} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={`permission-${permission.id}`}
                                                        checked={roleForm.permissions.includes(permission.id)}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                setRoleForm({
                                                                    ...roleForm,
                                                                    permissions: [...roleForm.permissions, permission.id]
                                                                });
                                                            } else {
                                                                setRoleForm({
                                                                    ...roleForm,
                                                                    permissions: roleForm.permissions.filter(id => id !== permission.id)
                                                                });
                                                            }
                                                        }}
                                                    />
                                                    <Label htmlFor={`permission-${permission.id}`} className="text-sm">
                                                        {permission.display_name}
                                                    </Label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                                ) : (
                                    <div className="text-center py-4 text-muted-foreground">
                                        No permissions available. Create permissions first.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsRoleModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={selectedRole ? handleUpdateRole : handleCreateRole}>
                            {selectedRole ? 'Update Role' : 'Create Role'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Permission Modal */}
            <Dialog open={isPermissionModalOpen} onOpenChange={setIsPermissionModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingPermission ? 'Edit Permission' : 'Create New Permission'}
                        </DialogTitle>
                        <DialogDescription>
                            Define permission details
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="permission-name">Permission Name</Label>
                                <Input
                                    id="permission-name"
                                    value={permissionForm.name}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        setPermissionForm({
                                            ...permissionForm, 
                                            name: name,
                                            // Auto-generate display name if it's empty or matches the old name
                                            display_name: permissionForm.display_name === '' || permissionForm.display_name === permissionForm.name 
                                                ? name.split('.').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
                                                : permissionForm.display_name
                                        });
                                    }}
                                    placeholder="e.g., projects.view"
                                />
                            </div>
                            <div>
                                <Label htmlFor="permission-display-name">Display Name</Label>
                                <Input
                                    id="permission-display-name"
                                    value={permissionForm.display_name}
                                    onChange={(e) => setPermissionForm({...permissionForm, display_name: e.target.value})}
                                    placeholder="e.g., View Projects"
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="permission-description">Description</Label>
                            <Textarea
                                id="permission-description"
                                value={permissionForm.description}
                                onChange={(e) => setPermissionForm({...permissionForm, description: e.target.value})}
                                placeholder="Describe what this permission allows"
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="permission-module">Module</Label>
                                <Select value={permissionForm.module} onValueChange={(value) => setPermissionForm({...permissionForm, module: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select module" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Array.isArray(modules) && modules.map((module) => (
                                            <SelectItem key={module} value={module}>
                                                {module.charAt(0).toUpperCase() + module.slice(1)}
                                            </SelectItem>
                                        ))}
                                        <SelectItem value="custom">Custom Module</SelectItem>
                                    </SelectContent>
                                </Select>
                                {permissionForm.module === 'custom' && (
                                    <Input
                                        className="mt-2"
                                        placeholder="Enter custom module name"
                                        value=""
                                        onChange={(e) => setPermissionForm({...permissionForm, module: e.target.value})}
                                    />
                                )}
                            </div>
                            <div>
                                <Label htmlFor="permission-action">Action</Label>
                                <Select value={permissionForm.action} onValueChange={(value) => setPermissionForm({...permissionForm, action: value})}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select action" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="view">View</SelectItem>
                                        <SelectItem value="create">Create</SelectItem>
                                        <SelectItem value="edit">Edit</SelectItem>
                                        <SelectItem value="delete">Delete</SelectItem>
                                        <SelectItem value="export">Export</SelectItem>
                                        <SelectItem value="import">Import</SelectItem>
                                        <SelectItem value="manage">Manage</SelectItem>
                                        <SelectItem value="approve">Approve</SelectItem>
                                        <SelectItem value="reject">Reject</SelectItem>
                                        <SelectItem value="custom">Custom Action</SelectItem>
                                    </SelectContent>
                                </Select>
                                {permissionForm.action === 'custom' && (
                                    <Input
                                        className="mt-2"
                                        placeholder="Enter custom action name"
                                        value=""
                                        onChange={(e) => setPermissionForm({...permissionForm, action: e.target.value})}
                                    />
                                )}
                            </div>
                            <div>
                                <Label htmlFor="permission-priority">Priority</Label>
                                <Input
                                    id="permission-priority"
                                    type="number"
                                    value={permissionForm.priority}
                                    onChange={(e) => setPermissionForm({...permissionForm, priority: parseInt(e.target.value)})}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPermissionModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={editingPermission ? handleUpdatePermission : handleCreatePermission}>
                            {editingPermission ? 'Update Permission' : 'Create Permission'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export { RolesAndPermissions };

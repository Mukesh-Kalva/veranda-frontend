import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, Edit, Eye, KeyRound, Trash2, User, UserPlus, X } from 'lucide-react';
import { useState } from 'react';

// Types
interface UserProfile {
    phone: string;
    department: string;
    avatar?: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    status: 'Active' | 'Inactive' | 'Suspended' | 'Pending';
    mfaEnabled: boolean;
    lastLogin: string;
    profile: UserProfile;
}

// Mock data
const mockUsers: User[] = [
    {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        role: 'Architect',
        status: 'Active',
        mfaEnabled: true,
        lastLogin: '2023-10-15 08:30:22',
        profile: {
            phone: '555-123-4567',
            department: 'Design',
            avatar: 'https://ui-avatars.com/api/?name=John+Smith',
        },
    },
    {
        id: 2,
        name: 'Emma Wilson',
        email: 'emma.wilson@example.com',
        role: 'Manager',
        status: 'Inactive',
        mfaEnabled: false,
        lastLogin: '2023-09-22 14:15:08',
        profile: {
            phone: '555-987-6543',
            department: 'Operations',
            avatar: 'https://ui-avatars.com/api/?name=Emma+Wilson',
        },
    },
    {
        id: 3,
        name: 'Michael Brown',
        email: 'michael.brown@example.com',
        role: 'Designer',
        status: 'Active',
        mfaEnabled: false,
        lastLogin: '2023-10-14 10:45:33',
        profile: {
            phone: '555-567-8901',
            department: 'Design',
            avatar: 'https://ui-avatars.com/api/?name=Michael+Brown',
        },
    },
    {
        id: 4,
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        role: 'Admin',
        status: 'Active',
        mfaEnabled: true,
        lastLogin: '2023-10-16 09:15:41',
        profile: {
            phone: '555-222-3333',
            department: 'Administration',
            avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson',
        },
    },
];

const availableRoles = ['Admin', 'Manager', 'Architect', 'Designer', 'Viewer'];

export default function UserManagement() {
    const [users, setUsers] = useState<User[]>(mockUsers);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [newUser, setNewUser] = useState<Partial<User>>({
        name: '',
        email: '',
        role: 'Viewer',
        status: 'Pending',
        mfaEnabled: false,
        profile: {
            phone: '',
            department: '',
        },
    });

    // User CRUD operations
    const handleCreateUser = () => {
        // Validate form
        if (!newUser.name || !newUser.email || !newUser.role) {
            return; // Show validation errors
        }

        const createdUser: User = {
            id: Math.max(0, ...users.map((u) => u.id)) + 1,
            name: newUser.name || '',
            email: newUser.email || '',
            role: newUser.role || 'Viewer',
            status: newUser.status || 'Pending',
            mfaEnabled: newUser.mfaEnabled || false,
            lastLogin: 'Never',
            profile: {
                phone: newUser.profile?.phone || '',
                department: newUser.profile?.department || '',
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newUser.name || '')}`,
            },
        };

        setUsers([...users, createdUser]);
        setIsCreateDialogOpen(false);
        resetNewUserForm();
    };

    const handleUpdateUser = () => {
        if (!selectedUser) return;

        setUsers(users.map((user) => (user.id === selectedUser.id ? selectedUser : user)));
        setIsEditDialogOpen(false);
    };

    const handleToggleStatus = (user: User) => {
        const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
        setUsers(users.map((u) => (u.id === user.id ? { ...u, status: newStatus as User['status'] } : u)));
    };

    const handleResetPassword = () => {
        if (!selectedUser) return;

        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords don't match");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError('Password must be at least 8 characters');
            return;
        }

        console.log(`Password for ${selectedUser.name} has been reset`);
        setIsResetPasswordDialogOpen(false);
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError('');
    };

    const handleDeleteUser = (userId: number) => {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            setUsers(users.filter((user) => user.id !== userId));
        }
    };

    const resetNewUserForm = () => {
        setNewUser({
            name: '',
            email: '',
            role: 'Viewer',
            status: 'Pending',
            mfaEnabled: false,
            profile: {
                phone: '',
                department: '',
            },
        });
    };

    // UI helper functions
    const getStatusBadge = (status: User['status']) => {
        switch (status) {
            case 'Active':
                return <Badge className="bg-green-500">Active</Badge>;
            case 'Inactive':
                return (
                    <Badge variant="outline" className="text-gray-500">
                        Inactive
                    </Badge>
                );
            case 'Suspended':
                return <Badge className="bg-red-500">Suspended</Badge>;
            case 'Pending':
                return <Badge className="bg-yellow-500">Pending</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const formatLastLogin = (lastLogin: string) => {
        if (lastLogin === 'Never') return 'Never';

        try {
            const date = new Date(lastLogin);
            return new Intl.DateTimeFormat('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
            }).format(date);
        } catch (e) {
            return lastLogin;
        }
    };

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">User Management</CardTitle>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <UserPlus className="mr-2 h-4 w-4" /> Add User
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>MFA</TableHead>
                                <TableHead>Last Login</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex items-center space-x-3">
                                            <Avatar>
                                                {user.profile.avatar && user.profile.avatar.trim() !== '' ? (
                                                    <AvatarImage 
                                                        src={user.profile.avatar} 
                                                        alt={user.name}
                                                        onError={(e) => {
                                                            // Hide the image on error to show fallback
                                                            const target = e.target as HTMLImageElement;
                                                            target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : null}
                                                <AvatarFallback>
                                                    {user.name
                                                        .split(' ')
                                                        .map((n) => n[0])
                                                        .join('')}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="font-medium text-foreground">{user.name}</div>
                                                <div className="text-sm text-muted-foreground">{user.email}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.role}</TableCell>
                                    <TableCell>{getStatusBadge(user.status)}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.mfaEnabled ? 'default' : 'outline'} className={user.mfaEnabled ? 'bg-blue-500' : ''}>
                                            {user.mfaEnabled ? 'Enabled' : 'Disabled'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{formatLastLogin(user.lastLogin)}</TableCell>
                                    <TableCell>
                                        <div className="flex space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsViewDialogOpen(true);
                                                }}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsEditDialogOpen(true);
                                                }}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="outline" size="sm" onClick={() => handleToggleStatus(user)}>
                                                {user.status === 'Active' ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsResetPasswordDialogOpen(true);
                                                }}
                                            >
                                                <KeyRound className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-500 hover:bg-red-50"
                                                onClick={() => handleDeleteUser(user.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* View User Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                    </DialogHeader>

                    {selectedUser && (
                        <div className="space-y-6">
                            <div className="flex items-center space-x-4">
                                <Avatar className="h-16 w-16">
                                    {selectedUser.profile.avatar && selectedUser.profile.avatar.trim() !== '' ? (
                                        <AvatarImage 
                                            src={selectedUser.profile.avatar} 
                                            alt={selectedUser.name}
                                            onError={(e) => {
                                                // Hide the image on error to show fallback
                                                const target = e.target as HTMLImageElement;
                                                target.style.display = 'none';
                                            }}
                                        />
                                    ) : null}
                                    <AvatarFallback>
                                        {selectedUser.name
                                            .split(' ')
                                            .map((n) => n[0])
                                            .join('')}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="text-lg font-medium text-foreground">{selectedUser.name}</h3>
                                    <p className="text-sm text-muted-foreground">{selectedUser.role}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm text-muted-foreground">Email</Label>
                                    <p className="font-medium text-foreground">{selectedUser.email}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Status</Label>
                                    <p>{getStatusBadge(selectedUser.status)}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Department</Label>
                                    <p className="font-medium text-foreground">{selectedUser.profile.department || 'Not set'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Phone</Label>
                                    <p className="font-medium text-foreground">{selectedUser.profile.phone || 'Not set'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">MFA Status</Label>
                                    <p className="font-medium text-foreground">{selectedUser.mfaEnabled ? 'Enabled' : 'Disabled'}</p>
                                </div>
                                <div>
                                    <Label className="text-sm text-muted-foreground">Last Login</Label>
                                    <p className="font-medium text-foreground">{formatLastLogin(selectedUser.lastLogin)}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create User Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New User</DialogTitle>
                        <DialogDescription>Create a new user account. They will receive an email to set their password.</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={newUser.name || ''}
                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={newUser.email || ''}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                placeholder="john.doe@example.com"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role">Role</Label>
                                <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                                    <SelectTrigger id="role">
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableRoles.map((role) => (
                                            <SelectItem key={role} value={role}>
                                                {role}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="department">Department</Label>
                                <Input
                                    id="department"
                                    value={newUser.profile?.department || ''}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            profile: { ...(newUser.profile || {}), department: e.target.value },
                                        })
                                    }
                                    placeholder="e.g. Design"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                value={newUser.profile?.phone || ''}
                                onChange={(e) =>
                                    setNewUser({
                                        ...newUser,
                                        profile: { ...(newUser.profile || {}), phone: e.target.value },
                                    })
                                }
                                placeholder="555-123-4567"
                            />
                        </div>

                        <div className="flex items-center space-x-2">
                            <Switch
                                id="require-mfa"
                                checked={newUser.mfaEnabled || false}
                                onCheckedChange={(checked) => setNewUser({ ...newUser, mfaEnabled: checked })}
                            />
                            <Label htmlFor="require-mfa">Require MFA</Label>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setIsCreateDialogOpen(false);
                                resetNewUserForm();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleCreateUser}>Create User</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>Update user details and permissions.</DialogDescription>
                    </DialogHeader>

                    {selectedUser && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Full Name</Label>
                                <Input
                                    id="edit-name"
                                    value={selectedUser.name}
                                    onChange={(e) => setSelectedUser({ ...selectedUser, name: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-email">Email Address</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={selectedUser.email}
                                    onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-role">Role</Label>
                                    <Select value={selectedUser.role} onValueChange={(value) => setSelectedUser({ ...selectedUser, role: value })}>
                                        <SelectTrigger id="edit-role">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableRoles.map((role) => (
                                                <SelectItem key={role} value={role}>
                                                    {role}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="edit-department">Department</Label>
                                    <Input
                                        id="edit-department"
                                        value={selectedUser.profile.department}
                                        onChange={(e) =>
                                            setSelectedUser({
                                                ...selectedUser,
                                                profile: { ...selectedUser.profile, department: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-phone">Phone Number</Label>
                                <Input
                                    id="edit-phone"
                                    value={selectedUser.profile.phone}
                                    onChange={(e) =>
                                        setSelectedUser({
                                            ...selectedUser,
                                            profile: { ...selectedUser.profile, phone: e.target.value },
                                        })
                                    }
                                />
                            </div>

                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="edit-require-mfa"
                                    checked={selectedUser.mfaEnabled}
                                    onCheckedChange={(checked) => setSelectedUser({ ...selectedUser, mfaEnabled: checked })}
                                />
                                <Label htmlFor="edit-require-mfa">Require MFA</Label>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-status">Status</Label>
                                <Select
                                    value={selectedUser.status}
                                    onValueChange={(value: User['status']) => setSelectedUser({ ...selectedUser, status: value })}
                                >
                                    <SelectTrigger id="edit-status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                        <SelectItem value="Suspended">Suspended</SelectItem>
                                        <SelectItem value="Pending">Pending</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateUser}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reset Password Dialog */}
            <Dialog open={isResetPasswordDialogOpen} onOpenChange={setIsResetPasswordDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Reset Password</DialogTitle>
                        <DialogDescription>{selectedUser && `Set a new password for ${selectedUser.name}.`}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="new-password">New Password</Label>
                            <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm Password</Label>
                            <Input
                                id="confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>

                        {passwordError && <div className="text-sm text-red-500">{passwordError}</div>}

                        <div className="flex items-center space-x-2">
                            <Switch id="send-email" />
                            <Label htmlFor="send-email">Send password reset email</Label>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setIsResetPasswordDialogOpen(false);
                                setNewPassword('');
                                setConfirmPassword('');
                                setPasswordError('');
                            }}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleResetPassword}>Reset Password</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

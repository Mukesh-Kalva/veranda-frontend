import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { FolderClosed, Shield, User, Users } from 'lucide-react';
import { useEffect } from 'react';

// Import components from separate files
import { UserList } from './users';
import { TeamList } from './teams';
import { RolesAndPermissions } from './roles';
import { WorkspaceScoping } from './workspaces';

// Breadcrumbs for navigation
const breadcrumbs: Array<{ title: string; href: string }> = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Users & Teams', href: '/users' },
];

export default function UsersAndTeams() {
    // Set document title
    useEffect(() => {
        document.title = 'Users & Teams - Veranda Pro';
    }, []);
    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">User & Team Management</h1>
                        <p className="mt-1 text-muted-foreground">Manage user roles, permissions, and access control across the platform</p>
                    </div>
                </div>

                {/* Main content tabs with improved spacing */}
                <Tabs defaultValue="users" className="max-w-full overflow-hidden rounded-lg bg-card p-4 shadow-sm md:p-6">
                    <TabsList className="mb-4 flex w-full overflow-x-auto md:mb-6">
                        <TabsTrigger value="users" className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="hidden sm:inline">Users</span>
                            <span className="sm:hidden">Users</span>
                        </TabsTrigger>
                        <TabsTrigger value="teams" className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span className="hidden sm:inline">Team Members</span>
                            <span className="sm:hidden">Members</span>
                        </TabsTrigger>
                        <TabsTrigger value="roles" className="flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            <span className="hidden sm:inline">Roles & Permissions</span>
                            <span className="sm:hidden">Roles</span>
                        </TabsTrigger>
                        <TabsTrigger value="workspaces" className="flex items-center gap-2">
                            <FolderClosed className="h-4 w-4" />
                            <span className="hidden sm:inline">Workspaces</span>
                            <span className="sm:hidden">Spaces</span>
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="users" className="space-y-4 overflow-x-auto md:space-y-6">
                        <UserList />
                    </TabsContent>
                    <TabsContent value="teams" className="space-y-4 overflow-x-auto md:space-y-6">
                        <TeamList />
                    </TabsContent>
                    <TabsContent value="roles" className="space-y-4 overflow-x-auto md:space-y-6">
                        <RolesAndPermissions />
                    </TabsContent>
                    <TabsContent value="workspaces" className="space-y-4 overflow-x-auto md:space-y-6">
                        <WorkspaceScoping />
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
} 
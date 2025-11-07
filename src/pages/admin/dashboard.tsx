import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Check, Edit, X } from 'lucide-react';
import { useEffect, useState } from 'react';

// Import enhanced components
import ActivityReports from './reports/activity-reports';
import PlanManagement from './subscription/plan-management';
import UserSubscriptions from './subscription/user-subscriptions';
import UserManagement from './users/user-management';

const mockUser = {
    name: 'Jane Doe',
    role: 'Architect',
    mfaEnabled: true,
};

const mockAdminMetrics = {
    totalUsers: 3,
    activeUsers: 2,
    totalJobs: 5,
    pendingJobs: 2,
    mfaAdoption: 66,
    securityAlerts: 2,
};

const mockJobs = [
    {
        id: 1,
        title: 'Skyline Tower Design',
        client: 'Acme Corp',
        status: 'Pending',
        details: { budget: '$500,000', deadline: '2025-06-30' },
    },
    {
        id: 2,
        title: 'Eco Villa Construction',
        client: 'Green Living Ltd',
        status: 'Approved',
        details: { budget: '$300,000', deadline: '2025-08-15' },
    },
];

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Admin',
        href: '/admin',
    },
];

// Job Edit Modal Component
const JobEditModal = ({
    job,
    isOpen,
    onClose,
    onSave,
}: {
    job: (typeof mockJobs)[0] | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (job: (typeof mockJobs)[0]) => void;
}) => {
    const [editedJob, setEditedJob] = useState<(typeof mockJobs)[0] | null>(job);

    // Update editedJob when the job prop changes
    useEffect(() => {
        if (job) {
            setEditedJob(job);
        }
    }, [job]);

    if (!isOpen || !editedJob) return null;

    const handleInputChange = (field: string, value: string) => {
        setEditedJob((prev) => {
            if (!prev) return prev;
            if (field === 'budget' || field === 'deadline') {
                return {
                    ...prev,
                    details: {
                        ...prev.details,
                        [field]: value,
                    },
                };
            }
            return { ...prev, [field]: value };
        });
    };

    const handleSubmit = () => {
        if (editedJob) {
            onSave(editedJob);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-lg bg-card p-6 shadow-lg border border-border">
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-foreground dark:text-[rgb(43,127,255)]">Edit Job</h3>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-foreground">
                            Title
                        </label>
                        <Input
                            id="title"
                            value={editedJob.title}
                            onChange={(e) => handleInputChange('title', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>
                    <div>
                        <label htmlFor="client" className="block text-sm font-medium text-foreground">
                            Client
                        </label>
                        <Input
                            id="client"
                            value={editedJob.client}
                            onChange={(e) => handleInputChange('client', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-foreground">
                            Status
                        </label>
                        <select
                            id="status"
                            value={editedJob.status}
                            onChange={(e) => handleInputChange('status', e.target.value)}
                            className="mt-1 block w-full rounded-md border border-border bg-background px-3 py-2 text-foreground shadow-sm focus:border-ring focus:ring-ring focus:outline-none"
                        >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="budget" className="block text-sm font-medium text-foreground">
                            Budget
                        </label>
                        <Input
                            id="budget"
                            value={editedJob.details.budget}
                            onChange={(e) => handleInputChange('budget', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>
                    <div>
                        <label htmlFor="deadline" className="block text-sm font-medium text-foreground">
                            Deadline
                        </label>
                        <Input
                            id="deadline"
                            value={editedJob.details.deadline}
                            onChange={(e) => handleInputChange('deadline', e.target.value)}
                            className="mt-1 block w-full"
                            type="date"
                        />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} className="bg-primary text-primary-foreground hover:bg-primary/90">
                            Save Changes
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SecureAuthentication = () => {
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [showMfaSetup, setShowMfaSetup] = useState(false);

    const handleEnableMfa = () => {
        // In a real app, this would generate a QR code from the backend
        setQrCode(
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEAAQMAAABmvDolAAAABlBMVEX///8AAABVwtN+AAABV0lEQVRo3u2ZQY6EIBRF3xCcuIRZgkvwErMEl9AlOHEJ3TUL7m8vaqq6O91JJ4T3JiQGeB+QoE9EEJ2dyevM5c1hdXswnFWGsELY4KrLbzDyAEJPslVXZCuXHQlAHW4A7EeyHck2ks1mswYgXYtS+ZFsI9lGsk12X2bADmDbxVm2XZz12wFmAFt7lK09yvbQHi0DNgBbcZKtOMmG4mQYMAHYipNsxUk2FCfDgAnAVpxkK05yAIrTMGABsPeX4vb+UtzeX0bHgB1gHAHGEWAcAcYRYATYo/ZWA2Atga0EthLYSmArgcMAr0h6yOkhp4ecHnKXAcdw0xhuYbiFYbQZMJZALIFYArEEYglEA8YMGDNgzIAxA8YMCAaMBTAWwFgAYwGMBRAMeIZbim4puqV4YS2FAXcZUI5uKbql6JaiW4oXthQG3GfAX/P/9Pz/AbUZi6FwJVX7AAAAAElFTkSuQmCC',
        );
        setShowMfaSetup(true);
    };

    const handleDisableMfa = () => {
        // In a real app, this would make an API call to disable MFA
        setQrCode(null);
        setShowMfaSetup(false);
    };

    const handleRequireMfaForAdmins = (required: boolean) => {
        console.log(`MFA requirement for admins set to: ${required}`);
    };

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Secure Authentication</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div className="border-b border-border pb-4">
                        <h3 className="mb-2 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">MFA Settings</h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Configure Multi-Factor Authentication requirements for your organization
                        </p>

                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-foreground">Require MFA for Admin Access</h4>
                                <p className="text-sm text-muted-foreground">All admins must set up MFA to access the admin panel</p>
                            </div>
                            <Switch defaultChecked={true} onCheckedChange={handleRequireMfaForAdmins} aria-label="Require MFA for Admin Access" />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-2 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">Your MFA Status</h3>

                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-foreground">Multi-Factor Authentication</h4>
                                <p className="text-sm text-muted-foreground">
                                    {mockUser.mfaEnabled ? 'MFA is currently enabled for your account' : 'MFA is not set up for your account'}
                                </p>
                            </div>

                            {mockUser.mfaEnabled ? (
                                <Button variant="destructive" onClick={handleDisableMfa}>
                                    Disable MFA
                                </Button>
                            ) : (
                                <Button onClick={handleEnableMfa}>
                                    Enable MFA
                                </Button>
                            )}
                        </div>

                        {showMfaSetup && qrCode && (
                            <div className="mt-4 rounded-md border border-border p-4 bg-muted">
                                <h4 className="mb-2 font-medium text-foreground">Set Up MFA</h4>
                                <p className="mb-4 text-sm text-muted-foreground">
                                    Scan this QR code with your authenticator app, then enter the code below
                                </p>

                                <div className="mb-4 flex flex-col items-center">
                                    <img src={qrCode} alt="MFA QR Code" className="mb-4 h-48 w-48" />

                                    <div className="w-full max-w-xs">
                                        <Input
                                            placeholder="Enter 6-digit code"
                                            className="border-border bg-background text-foreground"
                                        />

                                        <Button className="mt-2 w-full">Verify</Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const AdminDashboard = () => {
    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Admin Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Total Users</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{mockAdminMetrics.totalUsers}</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Active Users</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{mockAdminMetrics.activeUsers}</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Total Jobs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{mockAdminMetrics.totalJobs}</div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-foreground dark:text-[rgb(43,127,255)]">Pending Jobs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{mockAdminMetrics.pendingJobs}</div>
                        </CardContent>
                    </Card>
                </div>
            </CardContent>
        </Card>
    );
};

const JobOversight = () => {
    const [jobs, setJobs] = useState(mockJobs);
    const [selectedJob, setSelectedJob] = useState<(typeof mockJobs)[0] | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleEditJob = (id: number) => {
        const jobToEdit = jobs.find((job) => job.id === id) || null;
        setSelectedJob(jobToEdit);
        setIsEditModalOpen(true);
    };

    const handleApproveJob = (id: number) => {
        setJobs((prevJobs) => prevJobs.map((job) => (job.id === id ? { ...job, status: 'Approved' } : job)));
    };

    const handleSaveJob = (editedJob: (typeof mockJobs)[0]) => {
        setJobs((prevJobs) => prevJobs.map((job) => (job.id === editedJob.id ? editedJob : job)));
        setIsEditModalOpen(false);
    };

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Job Oversight</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
                    <table className="w-full min-w-[600px]">
                        <thead>
                            <tr className="border-b border-border bg-muted">
                                <th className="p-2 text-left text-xs font-semibold text-foreground">ID</th>
                                <th className="p-2 text-left text-xs font-semibold text-foreground">Title</th>
                                <th className="p-2 text-left text-xs font-semibold text-foreground">Client</th>
                                <th className="p-2 text-left text-xs font-semibold text-foreground">Status</th>
                                <th className="p-2 text-left text-xs font-semibold text-foreground">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map((job) => (
                                <tr key={job.id} className="border-b border-border hover:bg-muted">
                                    <td className="p-2 text-sm text-foreground">{job.id}</td>
                                    <td className="p-2 text-sm text-foreground">{job.title}</td>
                                    <td className="p-2 text-sm text-foreground">{job.client}</td>
                                    <td className="p-2">
                                        <span
                                            className={`rounded px-2 py-1 text-xs ${
                                                job.status === 'Approved'
                                                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                    : job.status === 'In Progress'
                                                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                                    : job.status === 'Completed'
                                                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                                    : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                                            }`}
                                        >
                                            {job.status}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        <div className="flex space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEditJob(job.id)}
                                                className="border-border bg-background text-xs text-foreground hover:bg-accent"
                                            >
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </Button>
                                            {job.status === 'Pending' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleApproveJob(job.id)}
                                                    className="border-border bg-background text-xs text-foreground hover:bg-accent"
                                                >
                                                    <Check className="mr-2 h-4 w-4" /> Approve
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Edit Modal */}
                <JobEditModal job={selectedJob} isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={handleSaveJob} />
            </CardContent>
        </Card>
    );
};

export default function Admin() {
    // Set document title
    useEffect(() => {
        document.title = 'Admin Panel - Veranda Pro';
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">Admin Panel, {mockUser.name}</h1>
                        <p className="mt-1 text-muted-foreground">Manage users, subscriptions, and jobs</p>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="users" className="w-full">
                    <TabsList className="mb-4 grid w-full grid-cols-6 bg-muted border-border">
                        <TabsTrigger
                            value="users"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            User Administration
                        </TabsTrigger>
                        <TabsTrigger
                            value="security"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            Security
                        </TabsTrigger>
                        <TabsTrigger
                            value="reports"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            Reports
                        </TabsTrigger>
                        <TabsTrigger
                            value="dashboard"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            Dashboard
                        </TabsTrigger>
                        <TabsTrigger
                            value="subscriptions"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            Subscriptions
                        </TabsTrigger>
                        <TabsTrigger
                            value="jobs"
                            className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground"
                        >
                            Job Oversight
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="users">
                        <UserManagement />
                    </TabsContent>
                    <TabsContent value="security">
                        <SecureAuthentication />
                    </TabsContent>
                    <TabsContent value="reports">
                        <ActivityReports />
                    </TabsContent>
                    <TabsContent value="dashboard">
                        <AdminDashboard />
                    </TabsContent>
                    <TabsContent value="subscriptions">
                        <div className="space-y-6">
                            <PlanManagement />
                            <UserSubscriptions />
                        </div>
                    </TabsContent>
                    <TabsContent value="jobs">
                        <JobOversight />
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}

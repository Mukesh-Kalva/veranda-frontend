import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit } from 'lucide-react';
import { useState } from 'react';

// Mock data
const mockUsers = [
    {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        role: 'Architect',
        status: 'Active',
        mfaEnabled: true,
        lastLogin: '2023-10-15 08:30:22',
        profile: { phone: '555-123-4567', department: 'Design' },
    },
    {
        id: 2,
        name: 'Emma Wilson',
        email: 'emma.wilson@example.com',
        role: 'Manager',
        status: 'Inactive',
        mfaEnabled: false,
        lastLogin: '2023-09-22 14:15:08',
        profile: { phone: '555-987-6543', department: 'Operations' },
    },
    {
        id: 3,
        name: 'Michael Brown',
        email: 'michael.brown@example.com',
        role: 'Designer',
        status: 'Active',
        mfaEnabled: false,
        lastLogin: '2023-10-14 10:45:33',
        profile: { phone: '555-567-8901', department: 'Design' },
    },
];

const mockSubscriptionPlans = [
    {
        id: 1,
        name: 'Basic',
        price: 29.99,
        features: ['5 Projects', 'Email Support', '5GB Storage', '3 Team Members'],
        limits: {
            projects: 5,
            storage: 5,
            teamSize: 3,
        },
    },
    {
        id: 2,
        name: 'Pro',
        price: 99.99,
        features: ['Unlimited Projects', 'Priority Support', 'Analytics', '50GB Storage', '10 Team Members'],
        limits: {
            projects: -1, // unlimited
            storage: 50,
            teamSize: 10,
        },
    },
    {
        id: 3,
        name: 'Enterprise',
        price: 299.99,
        features: ['Unlimited Everything', '24/7 Support', 'Advanced Analytics', 'Custom Integrations'],
        limits: {
            projects: -1, // unlimited
            storage: -1, // unlimited
            teamSize: -1, // unlimited
        },
    },
];

const mockUserSubscriptions = [
    {
        id: 1,
        userId: 1,
        planId: 1,
        status: 'Active',
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        usage: {
            projects: 3,
            storage: 2.7,
            teamSize: 2,
        },
    },
    {
        id: 2,
        userId: 2,
        planId: 2,
        status: 'Active',
        startDate: '2023-03-15',
        endDate: '2024-03-14',
        usage: {
            projects: 12,
            storage: 28.5,
            teamSize: 8,
        },
    },
];

export default function UserSubscriptions() {
    const [showUpgradeOptions, setShowUpgradeOptions] = useState<number | null>(null);

    const handleUpgradeClick = (subId: number) => {
        setShowUpgradeOptions(subId);
    };

    const handleCloseUpgrade = () => {
        setShowUpgradeOptions(null);
    };

    const handleChangePlan = (subId: number, newPlanId: number) => {
        console.log(`Changing subscription ${subId} to plan ${newPlanId}`);
        setShowUpgradeOptions(null);
    };

    const formatStorageValue = (gb: number) => {
        return gb === -1 ? 'Unlimited' : `${gb} GB`;
    };

    const formatUsageValue = (value: number, limit: number) => {
        if (limit === -1) return `${value} (Unlimited)`;
        return `${value} / ${limit}`;
    };

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">User Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Usage</TableHead>
                            <TableHead>Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockUserSubscriptions.map((sub) => {
                            const user = mockUsers.find((u) => u.id === sub.userId);
                            const plan = mockSubscriptionPlans.find((p) => p.id === sub.planId);
                            return (
                                <TableRow key={sub.id}>
                                    <TableCell>{user?.name || 'Unknown'}</TableCell>
                                    <TableCell>{plan?.name || 'Unknown'}</TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={`${sub.status === 'Active' ? 'border-green-500 bg-green-50 text-green-700' : 'border-yellow-500 bg-yellow-50 text-yellow-700'} dark:bg-opacity-10`}
                                        >
                                            {sub.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-border bg-background text-foreground hover:bg-accent"
                                            onClick={() => console.log(`View usage details for ${sub.id}`)}
                                        >
                                            <span className="text-xs">
                                                Projects: {formatUsageValue(sub.usage.projects, plan?.limits.projects || 0)}
                                            </span>
                                        </Button>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="border-border bg-background text-foreground hover:bg-accent"
                                            onClick={() => handleUpgradeClick(sub.id)}
                                        >
                                            <Edit className="mr-2 h-4 w-4" /> Upgrade/Downgrade
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>

                {showUpgradeOptions && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                        <div className="w-full max-w-md rounded-lg bg-card p-6 shadow-lg border border-border">
                            <h3 className="mb-4 text-lg font-semibold text-foreground dark:text-[rgb(43,127,255)]">Change Subscription Plan</h3>
                            <p className="mb-4 text-sm text-muted-foreground">
                                Select a new plan for{' '}
                                {mockUsers.find((u) => u.id === mockUserSubscriptions.find((s) => s.id === showUpgradeOptions)?.userId)?.name}
                            </p>

                            <div className="space-y-4">
                                <div className="rounded-md border border-gray-200 dark:border-gray-500">
                                    {mockSubscriptionPlans.map((plan) => {
                                        const currentSub = mockUserSubscriptions.find((s) => s.id === showUpgradeOptions);
                                        const isCurrentPlan = currentSub?.planId === plan.id;

                                        return (
                                            <div
                                                key={plan.id}
                                                className={`border-t border-gray-200 p-4 first:border-t-0 dark:border-gray-500 ${isCurrentPlan ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h4 className="font-medium text-black dark:text-white">
                                                            {plan.name} - ${plan.price}/month
                                                        </h4>
                                                        <div className="mt-1 space-y-1 text-sm text-gray-500 dark:text-gray-400">
                                                            <div>Projects: {plan.limits.projects === -1 ? 'Unlimited' : plan.limits.projects}</div>
                                                            <div>Storage: {formatStorageValue(plan.limits.storage)}</div>
                                                            <div>
                                                                Team Members: {plan.limits.teamSize === -1 ? 'Unlimited' : plan.limits.teamSize}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {isCurrentPlan ? (
                                                        <Badge className="bg-blue-500 text-white">Current Plan</Badge>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleChangePlan(showUpgradeOptions, plan.id)}
                                                            className="bg-blue-500 text-white dark:bg-blue-700"
                                                        >
                                                            Select
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        variant="outline"
                                        onClick={handleCloseUpgrade}
                                        className="border-gray-200 text-black dark:border-gray-500 dark:text-white"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

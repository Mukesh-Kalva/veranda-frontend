import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Check, ListPlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

interface PlanLimit {
    name: string;
    value: number;
    unlimited: boolean;
    unit: string;
}

interface PlanFeature {
    id: string;
    text: string;
}

interface Plan {
    id: number;
    name: string;
    price: number;
    billingCycle: 'monthly' | 'annually';
    description: string;
    features: PlanFeature[];
    limits: PlanLimit[];
    isPopular: boolean;
    isActive: boolean;
}

// Mock data
const initialPlans: Plan[] = [
    {
        id: 1,
        name: 'Basic',
        price: 29.99,
        billingCycle: 'monthly',
        description: 'Perfect for individuals and small teams',
        isPopular: false,
        isActive: true,
        features: [
            { id: '1-1', text: 'Email Support' },
            { id: '1-2', text: 'Basic Analytics' },
            { id: '1-3', text: 'API Access' },
        ],
        limits: [
            { name: 'Projects', value: 5, unlimited: false, unit: '' },
            { name: 'Storage', value: 5, unlimited: false, unit: 'GB' },
            { name: 'Team Members', value: 3, unlimited: false, unit: '' },
        ],
    },
    {
        id: 2,
        name: 'Pro',
        price: 99.99,
        billingCycle: 'monthly',
        description: 'Great for growing businesses',
        isPopular: true,
        isActive: true,
        features: [
            { id: '2-1', text: 'Priority Support' },
            { id: '2-2', text: 'Advanced Analytics' },
            { id: '2-3', text: 'API Access' },
            { id: '2-4', text: 'Team Collaboration' },
        ],
        limits: [
            { name: 'Projects', value: 0, unlimited: true, unit: '' },
            { name: 'Storage', value: 50, unlimited: false, unit: 'GB' },
            { name: 'Team Members', value: 10, unlimited: false, unit: '' },
        ],
    },
    {
        id: 3,
        name: 'Enterprise',
        price: 299.99,
        billingCycle: 'monthly',
        description: 'For large organizations with complex needs',
        isPopular: false,
        isActive: true,
        features: [
            { id: '3-1', text: '24/7 Premium Support' },
            { id: '3-2', text: 'Custom Analytics' },
            { id: '3-3', text: 'Advanced API Access' },
            { id: '3-4', text: 'Team Collaboration' },
            { id: '3-5', text: 'Custom Integrations' },
        ],
        limits: [
            { name: 'Projects', value: 0, unlimited: true, unit: '' },
            { name: 'Storage', value: 0, unlimited: true, unit: 'GB' },
            { name: 'Team Members', value: 0, unlimited: true, unit: '' },
        ],
    },
];

export default function PlanManagement() {
    const [plans, setPlans] = useState<Plan[]>(initialPlans);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
    const [activeTab, setActiveTab] = useState<string>('details');

    // New/Edit plan state
    const [planForm, setPlanForm] = useState<Plan>({
        id: 0,
        name: '',
        price: 0,
        billingCycle: 'monthly',
        description: '',
        isPopular: false,
        isActive: true,
        features: [],
        limits: [
            { name: 'Projects', value: 0, unlimited: false, unit: '' },
            { name: 'Storage', value: 0, unlimited: false, unit: 'GB' },
            { name: 'Team Members', value: 0, unlimited: false, unit: '' },
        ],
    });

    // For new feature being added
    const [newFeature, setNewFeature] = useState('');

    // Initialize new plan form
    const handleNewPlan = () => {
        setEditingPlan(null);
        setPlanForm({
            id: Math.max(0, ...plans.map((p) => p.id)) + 1,
            name: '',
            price: 0,
            billingCycle: 'monthly',
            description: '',
            isPopular: false,
            isActive: true,
            features: [],
            limits: [
                { name: 'Projects', value: 0, unlimited: false, unit: '' },
                { name: 'Storage', value: 0, unlimited: false, unit: 'GB' },
                { name: 'Team Members', value: 0, unlimited: false, unit: '' },
            ],
        });
        setActiveTab('details');
        setIsDialogOpen(true);
    };

    // Initialize edit plan form
    const handleEditPlan = (plan: Plan) => {
        setEditingPlan(plan);
        setPlanForm({ ...plan });
        setActiveTab('details');
        setIsDialogOpen(true);
    };

    // Toggle plan active status
    const handleToggleActive = (id: number) => {
        setPlans(plans.map((plan) => (plan.id === id ? { ...plan, isActive: !plan.isActive } : plan)));
    };

    // Delete plan
    const handleDeletePlan = (id: number) => {
        if (confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
            setPlans(plans.filter((plan) => plan.id !== id));
        }
    };

    // Add feature to plan
    const handleAddFeature = () => {
        if (newFeature.trim() === '') return;

        setPlanForm({
            ...planForm,
            features: [...planForm.features, { id: `new-${Date.now()}`, text: newFeature.trim() }],
        });

        setNewFeature('');
    };

    // Remove feature from plan
    const handleRemoveFeature = (featureId: string) => {
        setPlanForm({
            ...planForm,
            features: planForm.features.filter((f) => f.id !== featureId),
        });
    };

    // Toggle unlimited for a limit
    const handleToggleUnlimited = (limitName: string) => {
        setPlanForm({
            ...planForm,
            limits: planForm.limits.map((limit) =>
                limit.name === limitName ? { ...limit, unlimited: !limit.unlimited, value: !limit.unlimited ? 0 : limit.value } : limit,
            ),
        });
    };

    // Update limit value
    const handleLimitValueChange = (limitName: string, value: number) => {
        setPlanForm({
            ...planForm,
            limits: planForm.limits.map((limit) => (limit.name === limitName ? { ...limit, value } : limit)),
        });
    };

    // Save plan
    const handleSavePlan = () => {
        if (editingPlan) {
            // Update existing plan
            setPlans(plans.map((plan) => (plan.id === editingPlan.id ? planForm : plan)));
        } else {
            // Add new plan
            setPlans([...plans, planForm]);
        }

        setIsDialogOpen(false);
    };

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Subscription Plans</CardTitle>
                    <Button onClick={handleNewPlan}>
                        <Plus className="mr-2 h-4 w-4" /> Add New Plan
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Features</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {plans.map((plan) => (
                                <TableRow key={plan.id}>
                                    <TableCell className="font-medium">
                                        {plan.name}
                                        {plan.isPopular && <Badge className="ml-2 bg-blue-500">Popular</Badge>}
                                    </TableCell>
                                    <TableCell>
                                        ${plan.price}/{plan.billingCycle === 'monthly' ? 'mo' : 'yr'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {plan.features.slice(0, 2).map((feature) => (
                                                <Badge key={feature.id} variant="outline" className="bg-gray-100">
                                                    {feature.text}
                                                </Badge>
                                            ))}
                                            {plan.features.length > 2 && (
                                                <Badge variant="outline" className="bg-gray-100">
                                                    +{plan.features.length - 2} more
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={plan.isActive ? 'default' : 'outline'} className={plan.isActive ? 'bg-green-500' : ''}>
                                            {plan.isActive ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex space-x-2">
                                            <Button variant="outline" size="sm" onClick={() => handleEditPlan(plan)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="outline" size="sm" onClick={() => handleToggleActive(plan.id)}>
                                                {plan.isActive ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-500 hover:bg-red-50"
                                                onClick={() => handleDeletePlan(plan.id)}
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

            {/* Plan Editor Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
                        <DialogDescription>
                            {editingPlan ? 'Make changes to the existing plan.' : 'Add a new subscription plan to your offerings.'}
                        </DialogDescription>
                    </DialogHeader>

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="details">Plan Details</TabsTrigger>
                            <TabsTrigger value="features">Features</TabsTrigger>
                            <TabsTrigger value="limits">Usage Limits</TabsTrigger>
                        </TabsList>

                        <TabsContent value="details" className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="plan-name">Plan Name</Label>
                                    <Input
                                        id="plan-name"
                                        value={planForm.name}
                                        onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                                        placeholder="e.g. Basic, Pro, Enterprise"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="plan-price">Price</Label>
                                    <Input
                                        id="plan-price"
                                        type="number"
                                        value={planForm.price}
                                        onChange={(e) => setPlanForm({ ...planForm, price: parseFloat(e.target.value) })}
                                        placeholder="99.99"
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="plan-description">Description</Label>
                                <Textarea
                                    id="plan-description"
                                    value={planForm.description}
                                    onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                                    placeholder="Describe the plan's value proposition"
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="popular-plan"
                                        checked={planForm.isPopular}
                                        onCheckedChange={(checked) => setPlanForm({ ...planForm, isPopular: checked })}
                                    />
                                    <Label htmlFor="popular-plan">Mark as Popular</Label>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Switch
                                        id="active-plan"
                                        checked={planForm.isActive}
                                        onCheckedChange={(checked) => setPlanForm({ ...planForm, isActive: checked })}
                                    />
                                    <Label htmlFor="active-plan">Active Plan</Label>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Billing Cycle</Label>
                                <div className="flex space-x-2">
                                    <Button
                                        type="button"
                                        variant={planForm.billingCycle === 'monthly' ? 'default' : 'outline'}
                                        onClick={() => setPlanForm({ ...planForm, billingCycle: 'monthly' })}
                                        className="flex-1"
                                    >
                                        Monthly
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={planForm.billingCycle === 'annually' ? 'default' : 'outline'}
                                        onClick={() => setPlanForm({ ...planForm, billingCycle: 'annually' })}
                                        className="flex-1"
                                    >
                                        Annually
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="features" className="space-y-4">
                            <div className="space-y-4">
                                <Label>Plan Features</Label>
                                <div className="flex items-center space-x-2">
                                    <Input
                                        value={newFeature}
                                        onChange={(e) => setNewFeature(e.target.value)}
                                        placeholder="Add a feature (e.g. 'Priority Support')"
                                        className="flex-1"
                                    />
                                    <Button onClick={handleAddFeature} type="button">
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>

                                <div className="space-y-2">
                                    {planForm.features.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-4 text-center">
                                            <ListPlus className="h-8 w-8 text-gray-400" />
                                            <p className="mt-2 text-sm text-gray-500">No features added yet</p>
                                            <p className="text-xs text-gray-400">Add features to make your plan more attractive</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {planForm.features.map((feature, index) => (
                                                <div
                                                    key={feature.id}
                                                    className="flex items-center justify-between rounded-md border border-gray-200 p-2"
                                                >
                                                    <div className="flex items-center">
                                                        <span className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs">
                                                            {index + 1}
                                                        </span>
                                                        <span>{feature.text}</span>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleRemoveFeature(feature.id)}
                                                        className="text-red-500 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="limits" className="space-y-4">
                            <Label>Usage Limits</Label>
                            <div className="space-y-4">
                                {planForm.limits.map((limit) => (
                                    <div key={limit.name} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <Label>{limit.name}</Label>
                                            <div className="flex items-center space-x-2">
                                                <Switch
                                                    id={`unlimited-${limit.name}`}
                                                    checked={limit.unlimited}
                                                    onCheckedChange={() => handleToggleUnlimited(limit.name)}
                                                />
                                                <Label htmlFor={`unlimited-${limit.name}`}>Unlimited</Label>
                                            </div>
                                        </div>

                                        {!limit.unlimited ? (
                                            <div className="flex items-center space-x-2">
                                                <Input
                                                    type="number"
                                                    value={limit.value}
                                                    onChange={(e) => handleLimitValueChange(limit.name, parseInt(e.target.value))}
                                                    min="0"
                                                    disabled={limit.unlimited}
                                                    className="flex-1"
                                                />
                                                {limit.unit && <span className="text-sm text-gray-500">{limit.unit}</span>}
                                            </div>
                                        ) : (
                                            <div className="rounded-md bg-gray-50 p-2 text-center text-sm text-gray-500">No limit applies</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </TabsContent>
                    </Tabs>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSavePlan}>{editingPlan ? 'Save Changes' : 'Create Plan'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Building,
    Calendar,
    Cloud,
    CreditCard,
    DollarSign,
    Headphones,
    Link as LinkIcon,
    Mail,
    MessageSquare,
    PenTool,
    ShoppingCart,
    Truck,
    Users,
} from 'lucide-react';

interface CategoryPageProps {
    category: string;
}

// Map of category icons
const categoryIcons: Record<string, React.ElementType> = {
    communication: Mail,
    design: PenTool,
    finance: DollarSign,
    storage: Cloud,
    crm: Users,
    ecommerce: ShoppingCart,
    shipping: Truck,
    other: Building,
};

// Map of category colors
const categoryColors: Record<string, string> = {
    communication: 'bg-blue-100 text-blue-600',
    design: 'bg-purple-100 text-purple-600',
    finance: 'bg-green-100 text-green-600',
    storage: 'bg-indigo-100 text-indigo-600',
    crm: 'bg-pink-100 text-pink-600',
    ecommerce: 'bg-yellow-100 text-yellow-600',
    shipping: 'bg-orange-100 text-orange-600',
            other: 'bg-muted text-muted-foreground',
};

// Map of category titles
const categoryTitles: Record<string, string> = {
    communication: 'Communication Integrations',
    design: 'Design Tool Integrations',
    finance: 'Finance Integrations',
    storage: 'Storage Integrations',
    crm: 'CRM Integrations',
    ecommerce: 'E-Commerce Integrations',
    shipping: 'Shipping Integrations',
    other: 'Other API Integrations',
};

// Map of category descriptions
const categoryDescriptions: Record<string, string> = {
    communication: 'Connect your email, calendar, and messaging platforms',
    design: 'Integrate with 3D modeling and design software',
    finance: 'Connect with accounting and payment processing services',
    storage: 'Integrate with cloud storage and file management services',
    crm: 'Connect with customer relationship management platforms',
    ecommerce: 'Integrate with online store and product management services',
    shipping: 'Connect with shipping and logistics providers',
    other: 'Integrate with supplier APIs and other services',
};

// Mock integrations for each category
const categoryIntegrations: Record<string, Array<{ id: string; name: string; description: string; icon: React.ElementType; route?: string }>> = {
    communication: [
        {
            id: 'gmail',
            name: 'Gmail',
            description: 'Email integration and automation',
            icon: Mail,
            route: '/integrations/email',
        },
        {
            id: 'outlook',
            name: 'Outlook',
            description: 'Microsoft email and calendar integration',
            icon: Mail,
        },
        {
            id: 'google-calendar',
            name: 'Google Calendar',
            description: 'Calendar and scheduling integration',
            icon: Calendar,
            route: '/integrations/calendar',
        },
        {
            id: 'sms',
            name: 'SMS Gateway',
            description: 'Automated SMS notifications',
            icon: MessageSquare,
            route: '/integrations/sms',
        },
    ],
    finance: [
        {
            id: 'xero',
            name: 'Xero Accounting',
            description: 'Cloud-based accounting software',
            icon: DollarSign,
            route: '/integrations/accounting',
        },
        {
            id: 'quickbooks',
            name: 'QuickBooks',
            description: 'Accounting and financial management',
            icon: DollarSign,
            route: '/integrations/accounting',
        },
        {
            id: 'stripe',
            name: 'Stripe',
            description: 'Online payment processing',
            icon: CreditCard,
            route: '/integrations/payments',
        },
        {
            id: 'paypal',
            name: 'PayPal',
            description: 'Online payment services',
            icon: CreditCard,
            route: '/integrations/payments',
        },
    ],
    design: [
        {
            id: '3d-designer',
            name: '3D Designer Pro',
            description: 'Professional 3D modeling and quoting tool',
            icon: PenTool,
            route: '/integrations/design-tools',
        },
        {
            id: 'sketchup',
            name: 'SketchUp',
            description: '3D modeling software',
            icon: PenTool,
        },
        {
            id: 'autocad',
            name: 'AutoCAD',
            description: 'Computer-aided design software',
            icon: PenTool,
        },
    ],
    storage: [
        {
            id: 'cloud-storage',
            name: 'Cloud Storage',
            description: 'Project files and document storage',
            icon: Cloud,
            route: '/integrations/storage',
        },
        {
            id: 'dropbox',
            name: 'Dropbox',
            description: 'Cloud file storage and sharing',
            icon: Cloud,
        },
        {
            id: 'google-drive',
            name: 'Google Drive',
            description: 'Cloud storage and file synchronization',
            icon: Cloud,
        },
        {
            id: 'onedrive',
            name: 'OneDrive',
            description: 'Microsoft cloud storage service',
            icon: Cloud,
        },
    ],
    crm: [
        {
            id: 'salesforce',
            name: 'Salesforce',
            description: 'CRM and customer success platform',
            icon: Users,
            route: '/integrations/crm-tools',
        },
        {
            id: 'hubspot',
            name: 'HubSpot',
            description: 'Inbound marketing and CRM',
            icon: Users,
        },
        {
            id: 'zoho',
            name: 'Zoho CRM',
            description: 'Customer relationship management',
            icon: Users,
        },
        {
            id: 'zendesk',
            name: 'Zendesk',
            description: 'Customer service and engagement',
            icon: Headphones,
        },
    ],
    ecommerce: [
        {
            id: 'shopify',
            name: 'Shopify',
            description: 'E-commerce platform',
            icon: ShoppingCart,
            route: '/integrations/ecommerce',
        },
        {
            id: 'woocommerce',
            name: 'WooCommerce',
            description: 'WordPress e-commerce plugin',
            icon: ShoppingCart,
        },
        {
            id: 'magento',
            name: 'Magento',
            description: 'E-commerce platform',
            icon: ShoppingCart,
        },
    ],
    shipping: [
        {
            id: 'fedex',
            name: 'FedEx',
            description: 'Shipping and logistics',
            icon: Truck,
            route: '/integrations/shipping',
        },
        {
            id: 'ups',
            name: 'UPS',
            description: 'Shipping and logistics',
            icon: Truck,
        },
        {
            id: 'usps',
            name: 'USPS',
            description: 'Postal service shipping',
            icon: Truck,
        },
        {
            id: 'dhl',
            name: 'DHL',
            description: 'International shipping and logistics',
            icon: Truck,
        },
    ],
    other: [
        {
            id: 'supplier-api',
            name: 'Supplier API',
            description: 'Connect to supplier inventory and pricing APIs',
            icon: Building,
            route: '/integrations/supplier-api',
        },
        {
            id: 'weather-api',
            name: 'Weather API',
            description: 'Weather data integration',
            icon: Building,
        },
        {
            id: 'maps-api',
            name: 'Maps API',
            description: 'Location and mapping services',
            icon: Building,
        },
    ],
};

export default function CategoryPage({ category }: CategoryPageProps) {
    // Get correct category data or use 'other' as fallback
    const categoryKey = Object.keys(categoryIntegrations).includes(category) ? category : 'other';
    const Icon = categoryIcons[categoryKey] || Building;
    const color = categoryColors[categoryKey] || 'bg-muted text-muted-foreground';
    const title = categoryTitles[categoryKey] || 'Other Integrations';
    const description = categoryDescriptions[categoryKey] || 'Connect with various services';
    const integrations = categoryIntegrations[categoryKey] || categoryIntegrations.other;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Integrations',
            href: '/integrations',
        },
        {
            title: title,
            href: `/integrations/categories/${categoryKey}`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={title} />
            <div className="space-y-8 p-5 bg-background">
                {/* Header section with improved spacing and tablet responsiveness */}
                <div className="flex flex-col items-start justify-between space-y-4 rounded-lg bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:space-y-0 md:p-6">
                    <div className="flex items-center gap-4">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}>
                            <Icon className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight md:text-2xl text-foreground dark:text-[rgb(43,127,255)]">{title}</h1>
                            <p className="mt-1 text-muted-foreground">{description}</p>
                        </div>
                    </div>
                </div>

                {/* Integrations List */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Available Integrations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                            {integrations.map((integration) => (
                                <Card key={integration.id} className="shadow-sm">
                                    <CardContent className="p-6">
                                        <div className="flex flex-col items-center text-center">
                                            <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${color}`}>
                                                <integration.icon className="h-8 w-8" />
                                            </div>
                                            <h3 className="mb-2 text-lg font-medium">{integration.name}</h3>
                                            <p className="mb-6 text-sm text-muted-foreground">{integration.description}</p>
                                            {integration.route ? (
                                                <Button className="bg-blue-600 text-white hover:bg-blue-700" asChild>
                                                    <Link href={integration.route}>
                                                        <LinkIcon className="mr-2 h-4 w-4" />
                                                        Connect
                                                    </Link>
                                                </Button>
                                            ) : (
                                                <Button className="bg-blue-600 text-white hover:bg-blue-700">
                                                    <LinkIcon className="mr-2 h-4 w-4" />
                                                    Connect
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Return Button */}
                <div className="flex justify-center">
                    <Button variant="outline" className="border-border bg-background text-foreground hover:bg-accent" asChild>
                        <Link href="/integrations">Back to Integrations Dashboard</Link>
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}

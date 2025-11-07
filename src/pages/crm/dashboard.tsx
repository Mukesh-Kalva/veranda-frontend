import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { ArcElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js';
import {
    Building2,
    DollarSign,
    Settings,
    Star,
    TrendingUp,
    User,
    Users,
    FileText,
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import ContactList from './components/ContactList';
import LeadSourcesChart from './components/LeadSourcesChart';
import MetricCard from './components/MetricCard';
import ProfileModal from './components/ProfileModal';
import QuotesList from './components/QuotesList';
import RevenueChart from './components/RevenueChart';
import SettingsModal from './components/SettingsModal';
import { mockClients, mockLeads, mockMetrics, mockQuotes, mockTrades, mockVendors } from './data/mockData';
import { EntityType, Contact } from './types';
import { clientApi, Client, ClientStatistics } from './services/clientApi';
import { getLeads, getStatistics as getLeadStatistics, Lead, LeadStatistics } from './services/leadApi';
import { getVendors, getStatistics as getVendorStatistics, Vendor, VendorStatistics } from './services/vendorApi';
import { getTrades, getStatistics as getTradeStatistics, Trade, TradeStatistics } from './services/tradeApi';
import { getQuotes, getStatistics as getQuoteStatistics, Quote, QuoteStatistics } from './services/quoteApi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

// Main Dashboard Component
const Dashboard = () => {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [entityType, setEntityType] = useState<EntityType>('client');
    const [clients, setClients] = useState<Contact[]>([]);
    const [leads, setLeads] = useState<Contact[]>([]);
    const [vendors, setVendors] = useState<Contact[]>([]);
    const [trades, setTrades] = useState<Contact[]>([]);
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [statistics, setStatistics] = useState<ClientStatistics | null>(null);
    const [leadStatistics, setLeadStatistics] = useState<LeadStatistics | null>(null);
    const [vendorStatistics, setVendorStatistics] = useState<VendorStatistics | null>(null);
    const [tradeStatistics, setTradeStatistics] = useState<TradeStatistics | null>(null);
    const [quoteStatistics, setQuoteStatistics] = useState<QuoteStatistics | null>(null);
    const [loading, setLoading] = useState(false);

    // Fetch clients from API
    const fetchClients = async () => {
        try {
            setLoading(true);
            const response = await clientApi.getClients({ type: 'client' });
            const clientContacts: Contact[] = (response.data || []).map((client: Client) => ({
                id: client.id,
                name: client.name,
                contact: client.phone || client.email || '',
                type: client.type as EntityType,
                customFields: {
                    budget: client.budget?.toString(),
                    propertyType: client.property_type,
                    renovationPhase: client.renovation_phase,
                    clientPreferences: client.client_preferences,
                    industry: client.industry,
                    source: client.source,
                    potential: client.potential,
                },
                dynamicCustomFields: client.custom_fields || [],
                interactions: client.interactions || [],
                projectHistory: client.projects || [],
            }));
            setClients(clientContacts);
        } catch (error) {
            console.error('Failed to fetch clients:', error);
            // Fallback to mock data
            setClients(mockClients);
        } finally {
            setLoading(false);
        }
    };

    // Fetch leads from API
    const fetchLeads = async () => {
        try {
            setLoading(true);
            const response = await getLeads({ type: 'lead' });
            const leadContacts: Contact[] = (response.data || []).map((lead: Lead) => ({
                id: lead.id,
                name: lead.name,
                contact: lead.contact || lead.phone || lead.email || '',
                type: lead.type as EntityType,
                customFields: {
                    budget: lead.budget?.toString(),
                    propertyType: lead.property_type,
                    renovationPhase: lead.renovation_phase,
                    clientPreferences: lead.client_preferences,
                    industry: lead.industry,
                    source: lead.source,
                    potential: lead.potential,
                },
                dynamicCustomFields: lead.custom_fields || [],
                interactions: lead.interactions || [],
                projectHistory: lead.projects || [],
            }));
            setLeads(leadContacts);
        } catch (error) {
            console.error('Failed to fetch leads:', error);
            // Fallback to mock data
            setLeads(mockLeads);
        } finally {
            setLoading(false);
        }
    };

    // Fetch statistics
    const fetchStatistics = async () => {
        try {
            const response = await clientApi.getStatistics();
            setStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch statistics:', error);
        }
    };

    // Fetch lead statistics
    const fetchLeadStatistics = async () => {
        try {
            const response = await getLeadStatistics();
            setLeadStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch lead statistics:', error);
        }
    };

    // Fetch vendors from API
    const fetchVendors = async () => {
        try {
            setLoading(true);
            const response = await getVendors({ type: 'vendor' });
            const vendorContacts: Contact[] = (response.data || []).map((vendor: Vendor) => ({
                id: vendor.id,
                name: vendor.name,
                contact: vendor.contact || vendor.phone || vendor.email || '',
                type: vendor.type as EntityType,
                customFields: {
                    budget: vendor.budget?.toString(),
                    propertyType: vendor.property_type,
                    renovationPhase: vendor.renovation_phase,
                    clientPreferences: vendor.client_preferences,
                    industry: vendor.industry,
                    source: vendor.source,
                    potential: vendor.potential,
                },
                dynamicCustomFields: vendor.custom_fields || [],
                interactions: vendor.interactions || [],
                projectHistory: vendor.projects || [],
            }));
            setVendors(vendorContacts);
        } catch (error) {
            console.error('Failed to fetch vendors:', error);
            // Fallback to mock data
            setVendors(mockVendors);
        } finally {
            setLoading(false);
        }
    };

    // Fetch vendor statistics
    const fetchVendorStatistics = async () => {
        try {
            const response = await getVendorStatistics();
            setVendorStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch vendor statistics:', error);
        }
    };

    // Fetch trades from API
    const fetchTrades = async () => {
        try {
            setLoading(true);
            const response = await getTrades({ type: 'trade' });
            const tradeContacts: Contact[] = (response.data || []).map((trade: Trade) => ({
                id: trade.id,
                name: trade.name,
                contact: trade.contact || trade.phone || trade.email || '',
                type: trade.type as EntityType,
                customFields: {
                    budget: trade.budget?.toString(),
                    propertyType: trade.property_type,
                    renovationPhase: trade.renovation_phase,
                    clientPreferences: trade.client_preferences,
                    industry: trade.industry,
                    source: trade.source,
                    potential: trade.potential,
                },
                dynamicCustomFields: trade.custom_fields || [],
                interactions: trade.interactions || [],
                projectHistory: trade.projects || [],
            }));
            setTrades(tradeContacts);
        } catch (error) {
            console.error('Failed to fetch trades:', error);
            // Fallback to mock data
            setTrades(mockTrades);
        } finally {
            setLoading(false);
        }
    };

    // Fetch trade statistics
    const fetchTradeStatistics = async () => {
        try {
            const response = await getTradeStatistics();
            setTradeStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch trade statistics:', error);
        }
    };

    // Fetch quotes from API
    const fetchQuotes = async () => {
        try {
            setLoading(true);
            const response = await getQuotes();
            
            // Transform API data to match frontend interface
            const transformedQuotes = (response.data?.data || []).map((quote: any) => ({
                id: quote.id,
                quoteNumber: quote.title || `Q-${quote.id}`,
                client: quote.client?.name || 'Unknown Client',
                project: quote.description || '',
                date: quote.created_at ? new Date(quote.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                expires: quote.valid_until || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                value: quote.total_amount?.toString() || quote.amount?.toString() || '0',
                status: quote.status || 'Pending',
                dynamicCustomFields: quote.line_items || []
            }));
            
            setQuotes(transformedQuotes);
        } catch (error) {
            console.error('Failed to fetch quotes:', error);
            // Fallback to mock data
            setQuotes(mockQuotes);
        } finally {
            setLoading(false);
        }
    };

    // Fetch quote statistics
    const fetchQuoteStatistics = async () => {
        try {
            const response = await getQuoteStatistics();
            setQuoteStatistics(response.data);
        } catch (error) {
            console.error('Failed to fetch quote statistics:', error);
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchClients();
        fetchLeads();
        fetchVendors();
        fetchTrades();
        fetchQuotes();
        fetchStatistics();
        fetchLeadStatistics();
        fetchVendorStatistics();
        fetchTradeStatistics();
        fetchQuoteStatistics();
    }, []);

    const contactLists: { [key in EntityType]: { data: Contact[]; title: string } } = {
        client: { data: clients, title: 'Clients' },
        lead: { data: leads, title: 'Leads' },
        vendor: { data: vendors, title: 'Vendors' },
        trade: { data: trades, title: 'Trades' },
    };

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="mx-auto max-w-full">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-[rgb(43,127,255)]">CRM Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            className="border-border bg-card text-foreground hover:bg-accent"
                            onClick={() => setIsSettingsOpen(true)}
                        >
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                        </Button>
                        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setIsProfileOpen(true)}>
                            <User className="mr-2 h-4 w-4" />
                            Profile
                        </Button>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <MetricCard title="Quotes Sent" value={mockQuotes.length.toString()} change={{ value: 15.2, type: 'increase' }} icon={FileText} />
                    <MetricCard 
                        title="Active Clients" 
                        value={statistics?.active_clients?.toString() || clients.length.toString()} 
                        change={{ value: 8.3, type: 'increase' }} 
                        icon={Users} 
                    />
                    <MetricCard 
                        title="New Leads" 
                        value={leadStatistics?.new_leads_this_month?.toString() || leads.length.toString()} 
                        change={{ value: 15.7, type: 'increase' }} 
                        icon={Star} 
                    />
                    <MetricCard title="Active Projects" value="24" icon={Building2} />
                </div>

                {/* Entity Type Tabs */}
                <Tabs defaultValue="client" className="mb-6" onValueChange={(value) => setEntityType(value as EntityType)}>
                    <TabsList className="grid w-full grid-cols-6">
                        <TabsTrigger value="client" className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            Clients
                        </TabsTrigger>
                        <TabsTrigger value="lead" className="flex items-center gap-2">
                            <Star className="h-4 w-4" />
                            Leads
                        </TabsTrigger>
                        <TabsTrigger value="vendor" className="flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            Vendors
                        </TabsTrigger>
                        <TabsTrigger value="trade" className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Trades
                        </TabsTrigger>
                        <TabsTrigger value="quotes" className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            Quotes
                        </TabsTrigger>
                        <TabsTrigger value="reports" className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Reports
                        </TabsTrigger>
                    </TabsList>

                    {/* Entity Type Tab Content */}
                    <TabsContent value="client" className="space-y-6">
                        <ContactList 
                            contacts={contactLists.client.data} 
                            title={contactLists.client.title} 
                            onClientsUpdate={fetchClients}
                        />
                    </TabsContent>

                    <TabsContent value="lead" className="space-y-6">
                        <ContactList 
                            contacts={contactLists.lead.data} 
                            title={contactLists.lead.title} 
                            onClientsUpdate={fetchLeads}
                        />
                    </TabsContent>

                    <TabsContent value="vendor" className="space-y-6">
                        <ContactList 
                            contacts={contactLists.vendor.data} 
                            title={contactLists.vendor.title} 
                            onClientsUpdate={fetchVendors}
                        />
                    </TabsContent>

                    <TabsContent value="trade" className="space-y-6">
                        <ContactList 
                            contacts={contactLists.trade.data} 
                            title={contactLists.trade.title} 
                            onClientsUpdate={fetchTrades}
                        />
                    </TabsContent>

                    {/* Quotes Tab Content */}
                    <TabsContent value="quotes" className="space-y-6">
                        <QuotesList quotes={quotes} clients={clients} onQuotesUpdate={fetchQuotes} />
                    </TabsContent>

                    {/* Reports Tab Content */}
                    <TabsContent value="reports" className="space-y-6">
                        {/* Charts Grid */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <RevenueChart data={mockMetrics.revenueData} />
                            <LeadSourcesChart data={mockMetrics.leadsBySource} />
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Settings Modal */}
                <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

                {/* Profile Modal */}
                <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
            </div>
        </div>
    );
};

const DashboardWithLayout = () => (
    <AppLayout>
        <Dashboard />
    </AppLayout>
);

export default DashboardWithLayout;

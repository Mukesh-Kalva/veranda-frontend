// Lead API service for CRM functionality
const API_BASE_URL = '/api/contacts/leads';

export interface Lead {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    contact?: string;
    company?: string;
    address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
    country?: string;
    website?: string;
    notes?: string;
    status: 'active' | 'inactive' | 'prospect' | 'converted';
    type: 'client' | 'lead' | 'vendor' | 'trade';
    budget?: number;
    property_type?: string;
    renovation_phase?: string;
    client_preferences?: string;
    industry?: string;
    source?: string;
    potential?: string;
    custom_fields?: any;
    created_by?: number;
    updated_by?: number;
    created_at: string;
    updated_at: string;
    creator?: {
        id: number;
        name: string;
        email: string;
    };
    updater?: {
        id: number;
        name: string;
        email: string;
    };
    interactions?: LeadInteraction[];
    projects?: any[];
    tasks?: any[];
}

export interface LeadInteraction {
    id: number;
    lead_id: number;
    type: 'task_assignment' | 'file_share' | 'call_note' | 'manual_note' | 'email' | 'meeting';
    note: string;
    date: string;
    auto_logged: boolean;
    metadata?: any;
    created_by?: number;
    created_at: string;
    updated_at: string;
    creator?: {
        id: number;
        name: string;
        email: string;
    };
}

export interface LeadFilters {
    type?: string;
    status?: string;
    search?: string;
    per_page?: number;
}

export interface LeadStatistics {
    total_leads: number;
    active_leads: number;
    prospect_leads: number;
    converted_leads: number;
    new_leads_this_month: number;
    leads_by_type: Record<string, number>;
    leads_by_status: Record<string, number>;
}

// Get all leads with optional filters
export const getLeads = async (filters: LeadFilters = {}): Promise<{ success: boolean; data: Lead[]; pagination?: any }> => {
    const params = new URLSearchParams();
    
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
    return response.json();
};

// Get a single lead by ID
export const getLead = async (id: number): Promise<{ success: boolean; data: Lead }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return response.json();
};

// Create a new lead
export const createLead = async (leadData: Partial<Lead>): Promise<{ success: boolean; data: Lead }> => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData),
    });
    return response.json();
};

// Update an existing lead
export const updateLead = async (id: number, leadData: Partial<Lead>): Promise<{ success: boolean; data: Lead }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(leadData),
    });
    return response.json();
};

// Delete a lead
export const deleteLead = async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });
    return response.json();
};

// Bulk delete leads
export const bulkDelete = async (leadIds: number[]): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-delete`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ lead_ids: leadIds }),
    });
    return response.json();
};

// Get lead statistics
export const getStatistics = async (): Promise<{ success: boolean; data: LeadStatistics }> => {
    const response = await fetch(`${API_BASE_URL}/statistics`);
    return response.json();
};

// Get lead interactions
export const getInteractions = async (leadId: number): Promise<{ success: boolean; data: LeadInteraction[] }> => {
    const response = await fetch(`${API_BASE_URL}/${leadId}/interactions`);
    return response.json();
};

// Add interaction to lead
export const addInteraction = async (leadId: number, interactionData: {
    type: string;
    note: string;
    date?: string;
    metadata?: any;
}): Promise<{ success: boolean; data: LeadInteraction }> => {
    const response = await fetch(`${API_BASE_URL}/${leadId}/interactions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(interactionData),
    });
    return response.json();
};

// Bulk update leads
export const bulkUpdate = async (leadIds: number[], updates: Partial<Lead>): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            lead_ids: leadIds,
            updates: updates
        }),
    });
    return response.json();
};

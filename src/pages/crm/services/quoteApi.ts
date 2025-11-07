// Quote API service for CRM functionality
const API_BASE_URL = '/api/contacts/quotes';

export interface Quote {
    id: number;
    title: string;
    description?: string;
    amount: number;
    currency: string;
    status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
    valid_until?: string;
    terms_conditions?: string;
    notes?: string;
    line_items?: any[];
    subtotal?: number;
    tax_rate?: number;
    tax_amount?: number;
    discount_rate?: number;
    discount_amount?: number;
    total_amount: number;
    client_id: number;
    created_by?: number;
    updated_by?: number;
    created_at: string;
    updated_at: string;
    client?: {
        id: number;
        name: string;
        email?: string;
        company?: string;
    };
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
}

export interface Client {
    id: number;
    name: string;
    email?: string;
    company?: string;
}

export interface QuoteFilters {
    status?: string;
    client_id?: number;
    search?: string;
    per_page?: number;
}

export interface QuoteStatistics {
    total_quotes: number;
    draft_quotes: number;
    sent_quotes: number;
    accepted_quotes: number;
    rejected_quotes: number;
    expired_quotes: number;
    new_quotes_this_month: number;
    quotes_by_status: Record<string, number>;
    total_quote_value: number;
    accepted_quote_value: number;
}

// Get all quotes with optional filters
export const getQuotes = async (filters: QuoteFilters = {}): Promise<{ success: boolean; data: { data: Quote[]; meta?: any } }> => {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.client_id) params.append('client_id', filters.client_id.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
    return response.json();
};

// Get a single quote by ID
export const getQuote = async (id: number): Promise<{ success: boolean; data: Quote }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return response.json();
};

// Create a new quote
export const createQuote = async (quoteData: Partial<Quote>): Promise<{ success: boolean; data: Quote }> => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json',
        },
        body: JSON.stringify(quoteData),
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create quote');
    }
    
    return response.json();
};

// Update an existing quote
export const updateQuote = async (id: number, quoteData: Partial<Quote>): Promise<{ success: boolean; data: Quote }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json',
        },
        body: JSON.stringify(quoteData),
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update quote');
    }
    
    return response.json();
};

// Delete a quote
export const deleteQuote = async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Accept': 'application/json',
        },
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to delete quote');
    }
    
    return response.json();
};

// Get all clients for quote creation
export const getClients = async (): Promise<{ success: boolean; data: Client[] }> => {
    const response = await fetch(`${API_BASE_URL}/clients`);
    return response.json();
};

// Bulk delete quotes
export const bulkDelete = async (quoteIds: number[]): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-delete`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quote_ids: quoteIds }),
    });
    return response.json();
};

// Get quote statistics
export const getStatistics = async (): Promise<{ success: boolean; data: QuoteStatistics }> => {
    const response = await fetch(`${API_BASE_URL}/statistics`);
    return response.json();
};

// Bulk update quotes
export const bulkUpdate = async (quoteIds: number[], updates: Partial<Quote>): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            quote_ids: quoteIds,
            updates: updates
        }),
    });
    return response.json();
};

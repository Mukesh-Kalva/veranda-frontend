// Trade API service for CRM functionality
const API_BASE_URL = '/api/contacts/trades';

export interface Trade {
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
    interactions?: TradeInteraction[];
    projects?: any[];
    tasks?: any[];
}

export interface TradeInteraction {
    id: number;
    trade_id: number;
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

export interface TradeFilters {
    type?: string;
    status?: string;
    search?: string;
    per_page?: number;
}

export interface TradeStatistics {
    total_trades: number;
    active_trades: number;
    inactive_trades: number;
    prospect_trades: number;
    converted_trades: number;
    new_trades_this_month: number;
    trades_by_type: Record<string, number>;
    trades_by_status: Record<string, number>;
}

// Get all trades with optional filters
export const getTrades = async (filters: TradeFilters = {}): Promise<{ success: boolean; data: Trade[]; pagination?: any }> => {
    const params = new URLSearchParams();
    
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
    return response.json();
};

// Get a single trade by ID
export const getTrade = async (id: number): Promise<{ success: boolean; data: Trade }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return response.json();
};

// Create a new trade
export const createTrade = async (tradeData: Partial<Trade>): Promise<{ success: boolean; data: Trade }> => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(tradeData),
    });
    return response.json();
};

// Update an existing trade
export const updateTrade = async (id: number, tradeData: Partial<Trade>): Promise<{ success: boolean; data: Trade }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(tradeData),
    });
    return response.json();
};

// Delete a trade
export const deleteTrade = async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });
    return response.json();
};

// Bulk delete trades
export const bulkDelete = async (tradeIds: number[]): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-delete`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trade_ids: tradeIds }),
    });
    return response.json();
};

// Get trade statistics
export const getStatistics = async (): Promise<{ success: boolean; data: TradeStatistics }> => {
    const response = await fetch(`${API_BASE_URL}/statistics`);
    return response.json();
};

// Get trade interactions
export const getInteractions = async (tradeId: number): Promise<{ success: boolean; data: TradeInteraction[] }> => {
    const response = await fetch(`${API_BASE_URL}/${tradeId}/interactions`);
    return response.json();
};

// Add interaction to trade
export const addInteraction = async (tradeId: number, interactionData: {
    type: string;
    note: string;
    date?: string;
    metadata?: any;
}): Promise<{ success: boolean; data: TradeInteraction }> => {
    const response = await fetch(`${API_BASE_URL}/${tradeId}/interactions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(interactionData),
    });
    return response.json();
};

// Bulk update trades
export const bulkUpdate = async (tradeIds: number[], updates: Partial<Trade>): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            trade_ids: tradeIds,
            updates: updates
        }),
    });
    return response.json();
};

// Vendor API service for CRM functionality
const API_BASE_URL = '/api/contacts/vendors';

export interface Vendor {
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
    interactions?: VendorInteraction[];
    projects?: any[];
    tasks?: any[];
}

export interface VendorInteraction {
    id: number;
    vendor_id: number;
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

export interface VendorFilters {
    type?: string;
    status?: string;
    search?: string;
    per_page?: number;
}

export interface VendorStatistics {
    total_vendors: number;
    active_vendors: number;
    inactive_vendors: number;
    prospect_vendors: number;
    converted_vendors: number;
    new_vendors_this_month: number;
    vendors_by_type: Record<string, number>;
    vendors_by_status: Record<string, number>;
}

// Get all vendors with optional filters
export const getVendors = async (filters: VendorFilters = {}): Promise<{ success: boolean; data: Vendor[]; pagination?: any }> => {
    const params = new URLSearchParams();
    
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.per_page) params.append('per_page', filters.per_page.toString());

    const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
    return response.json();
};

// Get a single vendor by ID
export const getVendor = async (id: number): Promise<{ success: boolean; data: Vendor }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return response.json();
};

// Create a new vendor
export const createVendor = async (vendorData: Partial<Vendor>): Promise<{ success: boolean; data: Vendor }> => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(vendorData),
    });
    return response.json();
};

// Update an existing vendor
export const updateVendor = async (id: number, vendorData: Partial<Vendor>): Promise<{ success: boolean; data: Vendor }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(vendorData),
    });
    return response.json();
};

// Delete a vendor
export const deleteVendor = async (id: number): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });
    return response.json();
};

// Bulk delete vendors
export const bulkDelete = async (vendorIds: number[]): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-delete`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ vendor_ids: vendorIds }),
    });
    return response.json();
};

// Get vendor statistics
export const getStatistics = async (): Promise<{ success: boolean; data: VendorStatistics }> => {
    const response = await fetch(`${API_BASE_URL}/statistics`);
    return response.json();
};

// Get vendor interactions
export const getInteractions = async (vendorId: number): Promise<{ success: boolean; data: VendorInteraction[] }> => {
    const response = await fetch(`${API_BASE_URL}/${vendorId}/interactions`);
    return response.json();
};

// Add interaction to vendor
export const addInteraction = async (vendorId: number, interactionData: {
    type: string;
    note: string;
    date?: string;
    metadata?: any;
}): Promise<{ success: boolean; data: VendorInteraction }> => {
    const response = await fetch(`${API_BASE_URL}/${vendorId}/interactions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(interactionData),
    });
    return response.json();
};

// Bulk update vendors
export const bulkUpdate = async (vendorIds: number[], updates: Partial<Vendor>): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            vendor_ids: vendorIds,
            updates: updates
        }),
    });
    return response.json();
};

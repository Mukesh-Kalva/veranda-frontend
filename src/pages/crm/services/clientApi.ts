import axios from 'axios';

const API_BASE_URL = '/api/contacts/clients';

export interface Client {
    id: number;
    name: string;
    email?: string;
    phone?: string;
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
    interactions?: ClientInteraction[];
    projects?: any[];
    tasks?: any[];
}

export interface ClientInteraction {
    id: number;
    client_id: number;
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

export interface ClientFilters {
    type?: string;
    status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
}

export interface ClientStatistics {
    total_clients: number;
    active_clients: number;
    leads: number;
    vendors: number;
    trades: number;
    recent_clients: number;
    clients_by_type: Record<string, number>;
    clients_by_status: Record<string, number>;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
    errors?: any;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

// Client CRUD operations
export const clientApi = {
    // Get all clients with filters
    async getClients(filters: ClientFilters = {}): Promise<{ success: boolean; data: Client[]; pagination?: any }> {
        try {
            const response = await axios.get(API_BASE_URL, { params: filters });
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch clients');
        }
    },

    // Get single client
    async getClient(id: number): Promise<ApiResponse<Client>> {
        try {
            const response = await axios.get(`${API_BASE_URL}/${id}`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch client');
        }
    },

    // Create new client
    async createClient(clientData: Partial<Client>): Promise<ApiResponse<Client>> {
        try {
            const response = await axios.post(API_BASE_URL, clientData);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to create client');
        }
    },

    // Update client
    async updateClient(id: number, clientData: Partial<Client>): Promise<ApiResponse<Client>> {
        try {
            const response = await axios.put(`${API_BASE_URL}/${id}`, clientData);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to update client');
        }
    },

    // Delete client
    async deleteClient(id: number): Promise<ApiResponse<null>> {
        try {
            const response = await axios.delete(`${API_BASE_URL}/${id}`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to delete client');
        }
    },

    // Get client statistics
    async getStatistics(): Promise<ApiResponse<ClientStatistics>> {
        try {
            const response = await axios.get(`${API_BASE_URL}/statistics`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
        }
    },

    // Bulk update clients
    async bulkUpdate(clientIds: number[], updates: Partial<Client>): Promise<ApiResponse<null>> {
        try {
            const response = await axios.post(`${API_BASE_URL}/bulk-update`, {
                client_ids: clientIds,
                updates
            });
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to bulk update clients');
        }
    },

    // Bulk delete clients
    async bulkDelete(clientIds: number[]): Promise<ApiResponse<null>> {
        try {
            const response = await axios.post(`${API_BASE_URL}/bulk-delete`, {
                client_ids: clientIds
            });
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to bulk delete clients');
        }
    },

    // Get client interactions
    async getClientInteractions(clientId: number): Promise<ApiResponse<PaginatedResponse<ClientInteraction>>> {
        try {
            const response = await axios.get(`${API_BASE_URL}/${clientId}/interactions`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch client interactions');
        }
    },

    // Add client interaction
    async addClientInteraction(clientId: number, interactionData: {
        type: ClientInteraction['type'];
        note: string;
        date?: string;
        metadata?: any;
    }): Promise<ApiResponse<ClientInteraction>> {
        try {
            const response = await axios.post(`${API_BASE_URL}/${clientId}/interactions`, interactionData);
            return response.data;
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to add interaction');
        }
    }
};

// Utility functions
export const clientUtils = {
    // Format client name with company
    formatClientName(client: Client): string {
        if (client.company) {
            return `${client.name} (${client.company})`;
        }
        return client.name;
    },

    // Format client address
    formatClientAddress(client: Client): string {
        const parts = [
            client.address,
            client.city,
            client.state,
            client.zip_code,
            client.country
        ].filter(Boolean);
        
        return parts.join(', ');
    },

    // Get client type display name
    getClientTypeDisplay(type: string): string {
        const typeMap: Record<string, string> = {
            client: 'Client',
            lead: 'Lead',
            vendor: 'Vendor',
            trade: 'Trade'
        };
        return typeMap[type] || type;
    },

    // Get status display name
    getStatusDisplay(status: string): string {
        const statusMap: Record<string, string> = {
            active: 'Active',
            inactive: 'Inactive',
            prospect: 'Prospect',
            converted: 'Converted'
        };
        return statusMap[status] || status;
    },

    // Get status color
    getStatusColor(status: string): string {
        const colorMap: Record<string, string> = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            prospect: 'bg-blue-100 text-blue-800',
            converted: 'bg-purple-100 text-purple-800'
        };
        return colorMap[status] || 'bg-gray-100 text-gray-800';
    },

    // Get type color
    getTypeColor(type: string): string {
        const colorMap: Record<string, string> = {
            client: 'bg-blue-100 text-blue-800',
            lead: 'bg-yellow-100 text-yellow-800',
            vendor: 'bg-green-100 text-green-800',
            trade: 'bg-purple-100 text-purple-800'
        };
        return colorMap[type] || 'bg-gray-100 text-gray-800';
    },

    // Validate client data
    validateClientData(data: Partial<Client>): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (!data.name || data.name.trim() === '') {
            errors.push('Name is required');
        }

        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.push('Invalid email format');
        }

        if (data.website && !/^https?:\/\/.+/.test(data.website)) {
            errors.push('Website must be a valid URL');
        }

        if (data.budget && data.budget < 0) {
            errors.push('Budget must be a positive number');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
};

export default clientApi;

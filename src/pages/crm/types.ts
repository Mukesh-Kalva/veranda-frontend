// Entity types based on image: Clients, Leads, Vendors, Trades
export type EntityType = 'client' | 'lead' | 'vendor' | 'trade';

export interface CustomField {
    id: string;
    label: string;
    value: string;
    type: 'text' | 'select' | 'number' | 'date';
    options?: string[]; // For select type fields
}

export interface Contact {
    id: number;
    name: string;
    contact: string;
    type: EntityType;
    customFields: {
        budget?: string;
        propertyType?: string;
        renovationPhase?: string;
        clientPreferences?: string;
        industry?: string;
        source?: string;
        potential?: string;
        [key: string]: string | undefined;
    };
    dynamicCustomFields?: CustomField[]; // New field for user-defined custom fields
    interactions: Array<{
        id: number;
        date: string;
        type: 'task_assignment' | 'file_share' | 'call_note' | 'manual_note';
        note: string;
        autoLogged: boolean;
    }>;
    projectHistory: Array<{ id: number; name: string; status: string }>;
}

export interface Quote {
    id: number;
    quoteNumber: string;
    client: string | { id: number; name: string; email?: string; company?: string; };
    project: string;
    date: string;
    expires: string;
    value: string;
    status: string;
    dynamicCustomFields?: CustomField[]; // New field for user-defined custom fields
}

export interface Settings {
    notifications: {
        email: boolean;
        push: boolean;
        sms: boolean;
    };
    privacy: {
        publicProfile: boolean;
        dataSharing: boolean;
        analytics: boolean;
    };
    appearance: {
        theme: string;
        language: string;
        dateFormat: string;
    };
    integrations: {
        googleCalendar: boolean;
        slack: boolean;
        zapier: boolean;
    };
}

export interface Profile {
    personal: {
        fullName: string;
        email: string;
        phone: string;
        position: string;
        company: string;
        address: string;
    };
    professional: {
        experience: string;
        specialization: string;
        certifications: string;
        availability: string;
    };
}

export interface Metrics {
    revenueData: {
        labels: string[];
        data: number[];
    };
    leadsBySource: Array<{
        name: string;
        value: number;
        color: string;
    }>;
} 
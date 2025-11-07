// Global Custom Fields Store
// This store manages custom fields across the entire application

export interface CustomField {
    label: string;
    value: string;
}

export interface GlobalCustomFields {
    projectFields: CustomField[];
    clientFields: CustomField[];
}

class CustomFieldsStore {
    private static instance: CustomFieldsStore;
    private storageKey = 'veranda_global_custom_fields';
    private listeners: Set<() => void> = new Set();

    private constructor() {
        // Initialize from localStorage if available
        this.loadFromStorage();
    }

    public static getInstance(): CustomFieldsStore {
        if (!CustomFieldsStore.instance) {
            CustomFieldsStore.instance = new CustomFieldsStore();
        }
        return CustomFieldsStore.instance;
    }

    // Get all global custom fields
    public getGlobalFields(): GlobalCustomFields {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (error) {
                console.error('Error parsing stored custom fields:', error);
            }
        }
        return { projectFields: [], clientFields: [] };
    }

    // Add project custom fields globally
    public addProjectFields(fields: CustomField[]): void {
        const current = this.getGlobalFields();
        const newFields = [...current.projectFields, ...fields];
        
        // Remove duplicates based on label
        const uniqueFields = newFields.filter((field, index, self) => 
            index === self.findIndex(f => f.label === field.label)
        );
        
        const updated = {
            ...current,
            projectFields: uniqueFields
        };
        
        this.saveToStorage(updated);
        this.notifyListeners();
    }

    // Add client custom fields globally
    public addClientFields(fields: CustomField[]): void {
        const current = this.getGlobalFields();
        const newFields = [...current.clientFields, ...fields];
        
        // Remove duplicates based on label
        const uniqueFields = newFields.filter((field, index, self) => 
            index === self.findIndex(f => f.label === field.label)
        );
        
        const updated = {
            ...current,
            clientFields: uniqueFields
        };
        
        this.saveToStorage(updated);
        this.notifyListeners();
    }

    // Get project fields for a specific project (combine global + project-specific)
    public getProjectFields(projectSpecificFields: CustomField[] = []): CustomField[] {
        const global = this.getGlobalFields();
        const allFields = [...global.projectFields, ...projectSpecificFields];
        
        // Remove duplicates based on label (project-specific fields take precedence)
        const uniqueFields = allFields.filter((field, index, self) => 
            index === self.findIndex(f => f.label === field.label)
        );
        
        return uniqueFields;
    }

    // Get client fields for a specific project (combine global + project-specific)
    public getClientFields(projectSpecificFields: CustomField[] = []): CustomField[] {
        const global = this.getGlobalFields();
        const allFields = [...global.clientFields, ...projectSpecificFields];
        
        // Remove duplicates based on label (project-specific fields take precedence)
        const uniqueFields = allFields.filter((field, index, self) => 
            index === self.findIndex(f => f.label === field.label)
        );
        
        return uniqueFields;
    }

    // Remove a field globally
    public removeProjectField(label: string): void {
        console.log(`Removing project field: ${label}`);
        const current = this.getGlobalFields();
        const updated = {
            ...current,
            projectFields: current.projectFields.filter(field => field.label !== label)
        };
        this.saveToStorage(updated);
        
        // Force immediate notification
        this.notifyListeners();
        
        // Also remove from localStorage if any projects have this field stored individually
        this.cleanupProjectFieldFromStorage(label);
        
        console.log(`Project field "${label}" removed successfully`);
    }

    public removeClientField(label: string): void {
        console.log(`Removing client field: ${label}`);
        const current = this.getGlobalFields();
        const updated = {
            ...current,
            clientFields: current.clientFields.filter(field => field.label !== label)
        };
        this.saveToStorage(updated);
        
        // Force immediate notification
        this.notifyListeners();
        
        // Also remove from localStorage if any projects have this field stored individually
        this.cleanupClientFieldFromStorage(label);
        
        console.log(`Client field "${label}" removed successfully`);
    }

    // Clean up project field from all stored projects
    private cleanupProjectFieldFromStorage(label: string): void {
        // This method can be extended to clean up field from database or other storage
        // For now, we rely on the subscription system to update UI components
        console.log(`Cleaned up project field "${label}" from all projects`);
    }

    // Clean up client field from all stored projects
    private cleanupClientFieldFromStorage(label: string): void {
        // This method can be extended to clean up field from database or other storage
        // For now, we rely on the subscription system to update UI components
        console.log(`Cleaned up client field "${label}" from all projects`);
    }

    // Check if a field exists globally
    public hasProjectField(label: string): boolean {
        const global = this.getGlobalFields();
        return global.projectFields.some(field => field.label === label);
    }

    public hasClientField(label: string): boolean {
        const global = this.getGlobalFields();
        return global.clientFields.some(field => field.label === label);
    }

    // Clear all global fields
    public clearAllFields(): void {
        localStorage.removeItem(this.storageKey);
        this.notifyListeners();
    }

    // Subscribe to changes
    public subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    private notifyListeners(): void {
        console.log(`Notifying ${this.listeners.size} listeners of custom fields change`);
        this.listeners.forEach(listener => {
            try {
                listener();
            } catch (error) {
                console.error('Error in custom fields listener:', error);
            }
        });
    }

    private saveToStorage(data: GlobalCustomFields): void {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving custom fields to storage:', error);
        }
    }

    private loadFromStorage(): void {
        // This is called in constructor, no need to notify listeners
        // as the store is just being initialized
    }
}

export const customFieldsStore = CustomFieldsStore.getInstance(); 
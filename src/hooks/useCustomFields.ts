import { useState, useEffect } from 'react';
import { customFieldsStore, CustomField } from '@/lib/customFieldsStore';

export const useCustomFields = (projectSpecificFields: CustomField[] = [], clientSpecificFields: CustomField[] = []) => {
    const [projectFields, setProjectFields] = useState<CustomField[]>([]);
    const [clientFields, setClientFields] = useState<CustomField[]>([]);
    const [projectInputs, setProjectInputs] = useState<{ [label: string]: string }>({});
    const [clientInputs, setClientInputs] = useState<{ [label: string]: string }>({});

    // Initialize fields
    useEffect(() => {
        const globalProjectFields = customFieldsStore.getProjectFields(projectSpecificFields);
        const globalClientFields = customFieldsStore.getClientFields(clientSpecificFields);
        
        setProjectFields(globalProjectFields);
        setClientFields(globalClientFields);
        
        setProjectInputs(Object.fromEntries(globalProjectFields.map(f => [f.label, f.value])));
        setClientInputs(Object.fromEntries(globalClientFields.map(f => [f.label, f.value])));
    }, [projectSpecificFields, clientSpecificFields]);

    // Subscribe to store changes
    useEffect(() => {
        const unsubscribe = customFieldsStore.subscribe(() => {
            const updatedProjectFields = customFieldsStore.getProjectFields(projectSpecificFields);
            const updatedClientFields = customFieldsStore.getClientFields(clientSpecificFields);
            
            setProjectFields(updatedProjectFields);
            setClientFields(updatedClientFields);
            
            setProjectInputs(Object.fromEntries(updatedProjectFields.map(f => [f.label, f.value])));
            setClientInputs(Object.fromEntries(updatedClientFields.map(f => [f.label, f.value])));
        });

        return unsubscribe;
    }, [projectSpecificFields, clientSpecificFields]);

    const addProjectField = (field: CustomField) => {
        customFieldsStore.addProjectFields([field]);
    };

    const addClientField = (field: CustomField) => {
        customFieldsStore.addClientFields([field]);
    };

    const updateProjectInput = (label: string, value: string) => {
        setProjectInputs(prev => ({ ...prev, [label]: value }));
    };

    const updateClientInput = (label: string, value: string) => {
        setClientInputs(prev => ({ ...prev, [label]: value }));
    };

    return {
        projectFields,
        clientFields,
        projectInputs,
        clientInputs,
        addProjectField,
        addClientField,
        updateProjectInput,
        updateClientInput
    };
}; 
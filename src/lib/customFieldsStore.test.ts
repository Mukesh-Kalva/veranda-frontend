// Simple test for custom fields store functionality
// This is not a formal test suite, just a verification script

import { customFieldsStore, CustomField } from './customFieldsStore';

// Test data
const testProjectFields: CustomField[] = [
    { label: 'Budget', value: '$50,000' },
    { label: 'Timeline', value: '3 months' },
    { label: 'Special Requirements', value: 'Eco-friendly materials' }
];

const testClientFields: CustomField[] = [
    { label: 'Preferred Contact Method', value: 'Email' },
    { label: 'Company', value: 'ABC Corp' },
    { label: 'Notes', value: 'VIP client' }
];

// Test functions
export const testCustomFieldsStore = () => {
    console.log('🧪 Testing Custom Fields Store...');
    
    // Clear existing data
    customFieldsStore.clearAllFields();
    
    // Test 1: Add project fields
    console.log('Test 1: Adding project fields...');
    customFieldsStore.addProjectFields(testProjectFields);
    const globalFields1 = customFieldsStore.getGlobalFields();
    console.log('Global project fields:', globalFields1.projectFields);
    
    // Test 2: Add client fields
    console.log('Test 2: Adding client fields...');
    customFieldsStore.addClientFields(testClientFields);
    const globalFields2 = customFieldsStore.getGlobalFields();
    console.log('Global client fields:', globalFields2.clientFields);
    
    // Test 3: Get combined fields for a project
    console.log('Test 3: Getting combined fields for a project...');
    const projectSpecificFields: CustomField[] = [
        { label: 'Project-Specific Field', value: 'Custom value' }
    ];
    const combinedProjectFields = customFieldsStore.getProjectFields(projectSpecificFields);
    console.log('Combined project fields:', combinedProjectFields);
    
    // Test 4: Test duplicate handling
    console.log('Test 4: Testing duplicate handling...');
    customFieldsStore.addProjectFields([
        { label: 'Budget', value: '$60,000' } // Should not add duplicate
    ]);
    const globalFields3 = customFieldsStore.getGlobalFields();
    console.log('After duplicate attempt:', globalFields3.projectFields);
    
    // Test 5: Remove field
    console.log('Test 5: Removing a field...');
    customFieldsStore.removeProjectField('Timeline');
    const globalFields4 = customFieldsStore.getGlobalFields();
    console.log('After removing Timeline:', globalFields4.projectFields);
    
    console.log('✅ Custom Fields Store tests completed!');
    
    return {
        globalProjectFields: globalFields4.projectFields,
        globalClientFields: globalFields4.clientFields,
        combinedProjectFields
    };
};

// Run tests if this file is executed directly
if (typeof window !== 'undefined') {
    // Only run in browser environment
    window.testCustomFieldsStore = testCustomFieldsStore;
} 
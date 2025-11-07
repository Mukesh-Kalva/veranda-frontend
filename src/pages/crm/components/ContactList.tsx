import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Eye, Filter, Plus, Search, Trash2, User, ChevronDown, Grid3X3, List, X, Edit, ArrowUpDown, ArrowUp, ArrowDown, CheckCircle, AlertCircle } from 'lucide-react';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Contact, EntityType, CustomField } from '../types';
import { clientApi, Client, ClientFilters } from '../services/clientApi';
import { getLead, createLead, updateLead, deleteLead, bulkDelete as bulkDeleteLeads, Lead, LeadFilters } from '../services/leadApi';
import { getVendor, createVendor, updateVendor, deleteVendor, bulkDelete as bulkDeleteVendors, Vendor, VendorFilters } from '../services/vendorApi';
import { getTrade, createTrade, updateTrade, deleteTrade, bulkDelete as bulkDeleteTrades, Trade, TradeFilters } from '../services/tradeApi';
import ClientForm from './ClientForm';

interface ContactListProps {
    contacts: Contact[];
    title: string;
    onClientsUpdate?: () => void;
}

// ClickUp-style Filter Modal Content for Contacts
const ClickUpFilterModalContent = ({
    contacts,
    activeFilters,
    setActiveFilters,
    onClose,
    title
}: {
    contacts: Contact[];
    activeFilters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>;
    setActiveFilters: (filters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>) => void;
    onClose: () => void;
    title: string;
}) => {
    const [selectedField, setSelectedField] = useState('name');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'name', label: 'Name' },
        { value: 'contact', label: 'Contact' },
        { value: 'industry', label: 'Industry' },
        { value: 'budget', label: 'Budget' },
        { value: 'propertyType', label: 'Property Type' },
        { value: 'renovationPhase', label: 'Renovation Phase' },
        { value: 'source', label: 'Source' },
        { value: 'potential', label: 'Potential' },
        { value: 'clientPreferences', label: 'Preferences' },
    ];

    const operators = [
        { value: 'is', label: 'is' },
        { value: 'is not', label: 'is not' },
        { value: 'contains', label: 'contains' },
        { value: 'does not contain', label: 'does not contain' },
        { value: 'is empty', label: 'is empty' },
        { value: 'is not empty', label: 'is not empty' },
        { value: 'greater than', label: 'greater than' },
        { value: 'less than', label: 'less than' }
    ];

    const addFilter = () => {
        if (filterValue.trim()) {
            const newFilter = {
                id: `filter-${Date.now()}`,
                field: selectedField,
                operator: selectedOperator,
                value: filterValue
            };
            setActiveFilters([...activeFilters, newFilter]);
            setFilterValue('');
        }
    };

    const removeFilter = (filterId: string) => {
        setActiveFilters(activeFilters.filter(f => f.id !== filterId));
    };

    const clearAllFilters = () => {
        setActiveFilters([]);
    };

    return (
        <div className="space-y-4">
            {/* Filter Builder */}
            <div className="border border-border rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-medium">Add Filter Condition</h3>
                <div className="flex items-center gap-2">
                    <Select value={selectedField} onValueChange={setSelectedField}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {availableFields.map(field => (
                                <SelectItem key={field.value} value={field.value}>
                                    {field.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {operators.map(op => (
                                <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {!['is empty', 'is not empty'].includes(selectedOperator) && (
                        <FilterValueInput
                            field={selectedField}
                            value={filterValue}
                            onChange={setFilterValue}
                            contacts={contacts}
                        />
                    )}

                    <Button onClick={addFilter} disabled={!filterValue.trim()}>
                        Add
                    </Button>
                </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Active Filters</h3>
                        <Button variant="outline" size="sm" onClick={clearAllFilters}>
                            Clear All
                        </Button>
                    </div>
                    <div className="space-y-2">
                        {activeFilters.map((filter) => {
                            const fieldLabel = availableFields.find(f => f.value === filter.field)?.label;
                            return (
                                <div key={filter.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <span className="text-sm">
                                        <span className="font-medium">{fieldLabel}</span>
                                        <span className="mx-2">{filter.operator}</span>
                                        <span className="font-medium">"{filter.value}"</span>
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFilter(filter.id)}
                                    >
                                        ×
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {activeFilters.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No filters applied. Add a filter condition above.</p>
                </div>
            )}

            <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={onClose}>
                    Apply Filters ({activeFilters.length} conditions)
                </Button>
            </DialogFooter>
        </div>
    );
};

// Filter Value Input Component for Contacts
const FilterValueInput = ({
    field,
    value,
    onChange,
    contacts
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    contacts: Contact[];
}) => {
    const [searchValue, setSearchValue] = useState(value);
    const [showDropdown, setShowDropdown] = useState(false);

    // Update searchValue when value prop changes
    useEffect(() => {
        setSearchValue(value);
    }, [value]);

    // Get unique values for the selected field
    const getFieldValues = () => {
        const values = new Set<string>();
        contacts.forEach(contact => {
            let fieldValue: any;
            if (field === 'name') {
                fieldValue = contact.name;
            } else if (field === 'contact') {
                fieldValue = contact.contact;
            } else {
                fieldValue = contact.customFields[field as keyof typeof contact.customFields];
            }
            
            if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                values.add(fieldValue.toString());
            }
        });
        return Array.from(values).sort();
    };

    const fieldValues = getFieldValues();
    const filteredValues = fieldValues.filter(val =>
        val.toLowerCase().includes(searchValue.toLowerCase())
    );

    const handleSelect = (selectedValue: string) => {
        onChange(selectedValue);
        setSearchValue(selectedValue);
        setShowDropdown(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setSearchValue(newValue);
        onChange(newValue);
        setShowDropdown(true);
    };

    return (
        <div className="relative flex-1">
            <Input
                placeholder="Enter value or search..."
                value={searchValue}
                onChange={handleInputChange}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                className="w-full"
            />
            {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                    <div className="p-2 border-b border-border">
                        <div className="text-sm font-medium text-foreground">Available Values</div>
                    </div>
                    {filteredValues.length > 0 ? (
                        filteredValues.map((val) => (
                            <div
                                key={val}
                                className="p-2 hover:bg-muted cursor-pointer text-sm"
                                onClick={() => handleSelect(val)}
                            >
                                {val}
                            </div>
                        ))
                    ) : (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                            No values found
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const ContactList = ({ contacts, title, onClientsUpdate }: ContactListProps) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isClientFormOpen, setIsClientFormOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [loading, setLoading] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [clientToDelete, setClientToDelete] = useState<Contact | null>(null);
    const [selectedClients, setSelectedClients] = useState<Set<number>>(new Set());
    const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    
    // Function to show notification
    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => {
            setNotification(null);
        }, 4000); // Auto-hide after 4 seconds
    };
    
    const [filters, setFilters] = useState({
        budget: 'any',
        propertyType: 'any',
        renovationPhase: 'any',
        industry: 'any',
        source: 'any',
        potential: 'any',
    });
    const [activeFilters, setActiveFilters] = useState<string[]>([]);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [newContact, setNewContact] = useState<Partial<Contact>>({
        name: '',
        contact: '',
        type: title.toLowerCase().slice(0, -1) as EntityType,
        customFields: {},
    });

    // Filter criteria for basic filtering
    const [filterCriteria, setFilterCriteria] = useState({
        name: '',
        contact: '',
        industry: '',
        budget: '',
        propertyType: '',
        renovationPhase: '',
        source: '',
        potential: '',
    });

    // Column visibility state
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
        'name', 'contact', 'industry'
    ]));

    // Sort state
    const [sortConfig, setSortConfig] = useState<{
        key: string | null;
        direction: 'asc' | 'desc';
    }>({ key: null, direction: 'asc' });

    // Available columns for contacts table (including dynamic custom fields)
    const availableColumns = useMemo(() => {
        const baseColumns = [
            { key: 'name', label: 'Name' },
            { key: 'contact', label: 'Contact' },
            { key: 'industry', label: 'Industry' },
            { key: 'budget', label: 'Budget' },
            { key: 'propertyType', label: 'Property Type' },
            { key: 'renovationPhase', label: 'Renovation Phase' },
            { key: 'source', label: 'Source' },
            { key: 'potential', label: 'Potential' },
            { key: 'clientPreferences', label: 'Preferences' },
        ];

        // Add dynamic custom fields from existing contacts
        const dynamicColumns = contacts
            .flatMap(contact => contact.dynamicCustomFields || [])
            .map(field => ({
                key: `custom_${field.id}`,
                label: field.label
            }))
            .filter((column, index, self) => 
                index === self.findIndex(c => c.key === column.key)
            );

        return [...baseColumns, ...dynamicColumns];
    }, [contacts]);

    // Column management functions
    const toggleColumn = (columnKey: string) => {
        const newVisibleColumns = new Set(visibleColumns);
        if (newVisibleColumns.has(columnKey)) {
            newVisibleColumns.delete(columnKey);
        } else {
            newVisibleColumns.add(columnKey);
        }
        setVisibleColumns(newVisibleColumns);
    };

    const resetToDefaults = () => {
        setVisibleColumns(new Set(['name', 'contact', 'industry']));
    };

    const selectAllColumns = () => {
        const allColumns = new Set(availableColumns.map(col => col.key));
        setVisibleColumns(allColumns);
    };

    // Get unique values for each filter
    const filterOptions = {
        budget: [...new Set(contacts.map((c) => c.customFields.budget).filter(Boolean))],
        propertyType: [...new Set(contacts.map((c) => c.customFields.propertyType).filter(Boolean))],
        renovationPhase: [...new Set(contacts.map((c) => c.customFields.renovationPhase).filter(Boolean))],
        industry: [...new Set(contacts.map((c) => c.customFields.industry).filter(Boolean))],
        source: [...new Set(contacts.map((c) => c.customFields.source).filter(Boolean))],
        potential: [...new Set(contacts.map((c) => c.customFields.potential).filter(Boolean))],
    };

    // ClickUp-style filter state
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [clickUpActiveFilters, setClickUpActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);

    // View mode state
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    // Custom field state
    const [newCustomFields, setNewCustomFields] = useState<CustomField[]>([]);
    const [showCustomFieldForm, setShowCustomFieldForm] = useState(false);
    const [newCustomField, setNewCustomField] = useState<Partial<CustomField>>({
        label: '',
        value: '',
        type: 'text'
    });

    // Edit custom field state
    const [editingCustomFields, setEditingCustomFields] = useState<CustomField[]>([]);
    const [showEditCustomFieldForm, setShowEditCustomFieldForm] = useState(false);
    const [newEditCustomField, setNewEditCustomField] = useState<Partial<CustomField>>({
        label: '',
        value: '',
        type: 'text'
    });

    // Apply basic filters
    const applyBasicFilters = (contactList: Contact[], criteria: typeof filterCriteria) => {
        return contactList.filter((contact) => {
            const nameMatch = criteria.name === '' || contact.name.toLowerCase().includes(criteria.name.toLowerCase());
            const contactMatch = criteria.contact === '' || contact.contact.toLowerCase().includes(criteria.contact.toLowerCase());
            const industryMatch = criteria.industry === '' || criteria.industry === 'all' || contact.customFields.industry === criteria.industry;
            const budgetMatch = criteria.budget === '' || criteria.budget === 'all' || contact.customFields.budget === criteria.budget;
            const propertyTypeMatch = criteria.propertyType === '' || criteria.propertyType === 'all' || contact.customFields.propertyType === criteria.propertyType;
            const renovationPhaseMatch = criteria.renovationPhase === '' || criteria.renovationPhase === 'all' || contact.customFields.renovationPhase === criteria.renovationPhase;
            const sourceMatch = criteria.source === '' || criteria.source === 'all' || contact.customFields.source === criteria.source;
            const potentialMatch = criteria.potential === '' || criteria.potential === 'all' || contact.customFields.potential === criteria.potential;

            return nameMatch && contactMatch && industryMatch && budgetMatch && propertyTypeMatch && renovationPhaseMatch && sourceMatch && potentialMatch;
        });
    };

    // Apply search term filter
    const applySearchFilter = (contactList: Contact[]) => {
        if (!searchTerm.trim()) return contactList;
        
        return contactList.filter((contact) => {
            const searchLower = searchTerm.toLowerCase();
            return (
                contact.name.toLowerCase().includes(searchLower) ||
                contact.contact.toLowerCase().includes(searchLower) ||
                Object.values(contact.customFields).some((value) => 
                    value && value.toLowerCase().includes(searchLower)
                )
            );
        });
    };

    // Apply advanced filters
    const applyAdvancedFilters = (contactList: Contact[]) => {
        if (activeFilters.length === 0) return contactList;

        return contactList.filter((contact) => {
            return activeFilters.every((filterKey) => {
                const filterValue = filters[filterKey as keyof typeof filters];
                if (filterValue === 'any') return true;

                const contactValue = contact.customFields[filterKey as keyof typeof contact.customFields];
                return contactValue === filterValue;
            });
        });
    };

    // Apply ClickUp-style filters
    const applyClickUpFilters = (contact: Contact) => {
        if (clickUpActiveFilters.length === 0) return true;

        return clickUpActiveFilters.every(filter => {
            let fieldValue: any;
            if (filter.field === 'name') {
                fieldValue = contact.name;
            } else if (filter.field === 'contact') {
                fieldValue = contact.contact;
            } else {
                fieldValue = contact.customFields[filter.field as keyof typeof contact.customFields];
            }

            const conditionValue = filter.value;

            switch (filter.operator) {
                case 'is':
                    return fieldValue?.toString().toLowerCase() === conditionValue.toString().toLowerCase();
                case 'is not':
                    return fieldValue?.toString().toLowerCase() !== conditionValue.toString().toLowerCase();
                case 'contains':
                    return fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'does not contain':
                    return !fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'is empty':
                    return !fieldValue || fieldValue.toString().trim() === '';
                case 'is not empty':
                    return fieldValue && fieldValue.toString().trim() !== '';
                case 'greater than':
                    return Number(fieldValue) > Number(conditionValue);
                case 'less than':
                    return Number(fieldValue) < Number(conditionValue);
                default:
                    return true;
            }
        });
    };

    // Sort handlers
    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortedContacts = (contactList: Contact[]) => {
        if (!sortConfig.key) return contactList;

        return [...contactList].sort((a, b) => {
            let aValue: any;
            let bValue: any;

            // Handle different field types
            if (sortConfig.key === 'name') {
                aValue = a.name;
                bValue = b.name;
            } else if (sortConfig.key === 'contact') {
                aValue = a.contact;
                bValue = b.contact;
            } else {
                // Handle custom fields
                aValue = a.customFields[sortConfig.key as keyof typeof a.customFields];
                bValue = b.customFields[sortConfig.key as keyof typeof b.customFields];
            }

            // Handle nested objects and arrays
            if (typeof aValue === 'object' && aValue !== null) {
                aValue = JSON.stringify(aValue);
                bValue = JSON.stringify(bValue);
            }

            // Handle string comparison
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const getSortIcon = (key: string) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="h-4 w-4 ml-1" />;
        }
        return sortConfig.direction === 'asc' ? (
            <ArrowUp className="h-4 w-4 ml-1" />
        ) : (
            <ArrowDown className="h-4 w-4 ml-1" />
        );
    };

    // Combined filtering with sorting
    const filteredAndSortedContacts = useMemo(() => {
        let filtered = contacts;
        filtered = applyBasicFilters(filtered, filterCriteria);
        filtered = applySearchFilter(filtered);
        filtered = applyAdvancedFilters(filtered);
        
        // Apply ClickUp-style filters
        if (clickUpActiveFilters.length > 0) {
            filtered = filtered.filter(applyClickUpFilters);
        }

        // Apply sorting
        return getSortedContacts(filtered);
    }, [contacts, filterCriteria, searchTerm, activeFilters, filters, clickUpActiveFilters, sortConfig]);

    const applyFilters = () => {
        // Determine which filters are active
        const active = Object.entries(filters)
            .filter(([_, value]) => value !== 'any')
            .map(([key]) => key);

        setActiveFilters(active);
        setIsFilterOpen(false);
    };

    const clearFilters = () => {
        setFilters({
            budget: 'any',
            propertyType: 'any',
            renovationPhase: 'any',
            industry: 'any',
            source: 'any',
            potential: 'any',
        });
        setActiveFilters([]);
        setIsFilterOpen(false);
    };

    const handleFilterChange = (field: keyof typeof filterCriteria, value: string) => {
        setFilterCriteria(prev => ({ ...prev, [field]: value }));
    };

    const handleResetFilters = () => {
        setFilterCriteria({
            name: '',
            contact: '',
            industry: '',
            budget: '',
            propertyType: '',
            renovationPhase: '',
            source: '',
            potential: '',
        });
        setSearchTerm('');
        setActiveFilters([]);
        setFilters({
            budget: 'any',
            propertyType: 'any',
            renovationPhase: 'any',
            industry: 'any',
            source: 'any',
            potential: 'any',
        });
        setClickUpActiveFilters([]);
    };

    const handleViewContact = (contact: Contact) => {
        setSelectedContact(contact);
        setIsViewDialogOpen(true);
    };

    const handleDeleteContact = (contact: Contact) => {
        setSelectedContact(contact);
        setIsDeleteDialogOpen(true);
    };

    const handleEditContact = (contact: Contact) => {
        setEditingContact({ ...contact });
        // Initialize editing custom fields with existing dynamic custom fields
        setEditingCustomFields(contact.dynamicCustomFields || []);
        setShowEditCustomFieldForm(false);
        setNewEditCustomField({ label: '', value: '', type: 'text' });
        setIsEditDialogOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!editingContact) return;
        
        try {
            setLoading(true);
            const contactWithCustomFields = {
                ...editingContact,
                dynamicCustomFields: editingCustomFields
            };
            
            // Transform the contact data to match API expectations
            const apiData = {
                name: contactWithCustomFields.name,
                contact: contactWithCustomFields.contact,
                type: contactWithCustomFields.type,
                status: 'active',
                budget: contactWithCustomFields.customFields?.budget ? parseFloat(contactWithCustomFields.customFields.budget) : null,
                industry: contactWithCustomFields.customFields?.industry || null,
                source: contactWithCustomFields.customFields?.source || null,
                potential: contactWithCustomFields.customFields?.potential || null,
                property_type: contactWithCustomFields.customFields?.propertyType || null,
                renovation_phase: contactWithCustomFields.customFields?.renovationPhase || null,
                client_preferences: contactWithCustomFields.customFields?.clientPreferences || null,
                custom_fields: contactWithCustomFields.dynamicCustomFields || []
            };
            
            if (title === 'Leads') {
                await updateLead(editingContact.id, apiData);
                showNotification('success', 'Lead updated successfully!');
            } else if (title === 'Vendors') {
                await updateVendor(editingContact.id, apiData);
                showNotification('success', 'Vendor updated successfully!');
            } else if (title === 'Trades') {
                await updateTrade(editingContact.id, apiData);
                showNotification('success', 'Trade updated successfully!');
            } else {
                // For other contact types, you might want to implement similar API calls
                console.log('Updating contact:', apiData);
                showNotification('success', 'Contact updated successfully!');
            }
            
            setIsEditDialogOpen(false);
            setEditingContact(null);
            // Reset editing custom fields
            setEditingCustomFields([]);
            setShowEditCustomFieldForm(false);
            setNewEditCustomField({ label: '', value: '', type: 'text' });
            
            // Refresh the data
            if (onClientsUpdate) {
                onClientsUpdate();
            }
        } catch (error) {
            console.error('Failed to update contact:', error);
            showNotification('error', 'Failed to update contact. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const updateEditingContactField = (field: keyof Contact, value: any) => {
        setEditingContact((prev) => prev ? { ...prev, [field]: value } : null);
    };

    const updateEditingContactCustomField = (field: string, value: string) => {
        setEditingContact((prev) => prev ? ({
            ...prev,
            customFields: { ...prev.customFields, [field]: value },
        }) : null);
    };

    const confirmDelete = async () => {
        if (!selectedContact) return;
        
        try {
            setLoading(true);
            
            if (title === 'Leads') {
                await deleteLead(selectedContact.id);
                showNotification('success', 'Lead deleted successfully!');
            } else if (title === 'Vendors') {
                await deleteVendor(selectedContact.id);
                showNotification('success', 'Vendor deleted successfully!');
            } else if (title === 'Trades') {
                await deleteTrade(selectedContact.id);
                showNotification('success', 'Trade deleted successfully!');
            } else {
                // For other contact types, you might want to implement similar API calls
                console.log(`Deleting contact: ${selectedContact.name}`);
                showNotification('success', 'Contact deleted successfully!');
            }
            
            setIsDeleteDialogOpen(false);
            setSelectedContact(null);
            
            // Refresh the data
            if (onClientsUpdate) {
                onClientsUpdate();
            }
        } catch (error) {
            console.error('Failed to delete contact:', error);
            showNotification('error', 'Failed to delete contact. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddContact = () => {
        setIsAddDialogOpen(true);
        // Reset custom fields when opening dialog
        setNewCustomFields([]);
        setShowCustomFieldForm(false);
        setNewCustomField({ label: '', value: '', type: 'text' });
    };

    const handleAddClient = () => {
        setEditingClient(null);
        setIsClientFormOpen(true);
    };

    const handleEditClient = async (contact: Contact) => {
        try {
            setLoading(true);
            let response;
            if (title === 'Leads') {
                response = await getLead(contact.id);
            } else {
                response = await clientApi.getClient(contact.id);
            }
            setEditingClient(response.data);
            setIsClientFormOpen(true);
        } catch (error) {
            console.error('Failed to fetch contact:', error);
            alert('Failed to load contact data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClientSubmit = async (clientData: any) => {
        try {
            setLoading(true);
            if (editingClient) {
                if (title === 'Leads') {
                    await updateLead(editingClient.id, clientData);
                    showNotification('success', 'Lead updated successfully!');
                } else if (title === 'Vendors') {
                    await updateVendor(editingClient.id, clientData);
                    showNotification('success', 'Vendor updated successfully!');
                } else {
                    await clientApi.updateClient(editingClient.id, clientData);
                    showNotification('success', 'Client updated successfully!');
                }
            } else {
                if (title === 'Leads') {
                    await createLead(clientData);
                    showNotification('success', 'Lead created successfully!');
                } else if (title === 'Vendors') {
                    await createVendor(clientData);
                    showNotification('success', 'Vendor created successfully!');
                } else {
                    await clientApi.createClient(clientData);
                    showNotification('success', 'Client created successfully!');
                }
            }
            setIsClientFormOpen(false);
            setEditingClient(null);
            if (onClientsUpdate) {
                onClientsUpdate();
            }
        } catch (error) {
            console.error('Failed to save contact:', error);
            showNotification('error', 'Failed to save contact. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClient = (contact: Contact) => {
        setClientToDelete(contact);
        setDeleteConfirmOpen(true);
    };

    const confirmDeleteClient = async () => {
        if (!clientToDelete) return;
        
        try {
            setLoading(true);
            if (title === 'Leads') {
                await deleteLead(clientToDelete.id);
                showNotification('success', 'Lead deleted successfully!');
            } else if (title === 'Vendors') {
                await deleteVendor(clientToDelete.id);
                showNotification('success', 'Vendor deleted successfully!');
            } else {
                await clientApi.deleteClient(clientToDelete.id);
                showNotification('success', 'Client deleted successfully!');
            }
            if (onClientsUpdate) {
                onClientsUpdate();
            }
        } catch (error) {
            console.error('Failed to delete contact:', error);
            showNotification('error', 'Failed to delete contact. Please try again.');
        } finally {
            setLoading(false);
            setDeleteConfirmOpen(false);
            setClientToDelete(null);
        }
    };

    const handleBulkDelete = () => {
        if (selectedClients.size > 0) {
            setBulkDeleteConfirmOpen(true);
        }
    };

    const confirmBulkDelete = async () => {
        try {
            setLoading(true);
            const contactIds = Array.from(selectedClients);
            if (title === 'Leads') {
                await bulkDeleteLeads(contactIds);
                showNotification('success', `${contactIds.length} leads deleted successfully!`);
            } else if (title === 'Vendors') {
                await bulkDeleteVendors(contactIds);
                showNotification('success', `${contactIds.length} vendors deleted successfully!`);
            } else if (title === 'Trades') {
                await bulkDeleteTrades(contactIds);
                showNotification('success', `${contactIds.length} trades deleted successfully!`);
            } else {
                await clientApi.bulkDelete(contactIds);
                showNotification('success', `${contactIds.length} clients deleted successfully!`);
            }
            if (onClientsUpdate) {
                onClientsUpdate();
            }
            setSelectedClients(new Set());
        } catch (error) {
            console.error('Failed to delete contacts:', error);
            showNotification('error', 'Failed to delete contacts. Please try again.');
        } finally {
            setLoading(false);
            setBulkDeleteConfirmOpen(false);
        }
    };

    const toggleClientSelection = (clientId: number) => {
        const newSelection = new Set(selectedClients);
        if (newSelection.has(clientId)) {
            newSelection.delete(clientId);
        } else {
            newSelection.add(clientId);
        }
        setSelectedClients(newSelection);
    };

    const selectAllClients = () => {
        const allClientIds = new Set(filteredAndSortedContacts.map(contact => contact.id));
        setSelectedClients(allClientIds);
    };

    const clearSelection = () => {
        setSelectedClients(new Set());
    };

    const handleSaveNewContact = async () => {
        try {
            setLoading(true);
            const contactWithCustomFields = {
                ...newContact,
                dynamicCustomFields: newCustomFields
            };
            console.log('Creating new contact:', contactWithCustomFields);
            
            // Prepare API data
            const apiData = {
                name: contactWithCustomFields.name,
                contact: contactWithCustomFields.contact,
                type: contactWithCustomFields.type,
                status: 'active',
                budget: contactWithCustomFields.customFields?.budget ? parseFloat(contactWithCustomFields.customFields.budget) : null,
                industry: contactWithCustomFields.customFields?.industry || null,
                source: contactWithCustomFields.customFields?.source || null,
                potential: contactWithCustomFields.customFields?.potential || null,
                property_type: contactWithCustomFields.customFields?.propertyType || null,
                renovation_phase: contactWithCustomFields.customFields?.renovationPhase || null,
                client_preferences: contactWithCustomFields.customFields?.clientPreferences || null,
                custom_fields: contactWithCustomFields.dynamicCustomFields || []
            };
            
            // Call appropriate API based on type
            if (title === 'Leads') {
                await createLead(apiData);
                showNotification('success', 'Lead created successfully!');
            } else if (title === 'Vendors') {
                await createVendor(apiData);
                showNotification('success', 'Vendor created successfully!');
            } else if (title === 'Trades') {
                await createTrade(apiData);
                showNotification('success', 'Trade created successfully!');
            } else {
                // For other types, just log for now
                console.log('Creating contact:', apiData);
                showNotification('success', 'Contact created successfully!');
            }
            
            // Close dialog and reset form
            setIsAddDialogOpen(false);
            setNewContact({
                name: '',
                contact: '',
                type: title.toLowerCase().slice(0, -1) as EntityType,
                customFields: {},
            });
            setNewCustomFields([]);
            setShowCustomFieldForm(false);
            setNewCustomField({ label: '', value: '', type: 'text' });
            
            // Refresh data
            if (onClientsUpdate) {
                onClientsUpdate();
            }
        } catch (error) {
            console.error('Failed to create contact:', error);
            showNotification('error', 'Failed to create contact. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const updateNewContactField = (field: keyof Contact, value: any) => {
        setNewContact((prev) => ({ ...prev, [field]: value }));
    };

    const updateNewContactCustomField = (field: string, value: string) => {
        setNewContact((prev) => ({
            ...prev,
            customFields: { ...prev.customFields, [field]: value },
        }));
    };

    // Custom field functions
    const addCustomField = () => {
        if (newCustomField.label && newCustomField.value) {
            const customField: CustomField = {
                id: `custom-${Date.now()}`,
                label: newCustomField.label,
                value: newCustomField.value,
                type: newCustomField.type || 'text',
                options: newCustomField.options
            };
            setNewCustomFields([...newCustomFields, customField]);
            setNewCustomField({ label: '', value: '', type: 'text' });
            setShowCustomFieldForm(false);
        }
    };

    const removeCustomField = (id: string) => {
        setNewCustomFields(newCustomFields.filter(field => field.id !== id));
    };

    const updateCustomFieldValue = (id: string, value: string) => {
        setNewCustomFields(newCustomFields.map(field => 
            field.id === id ? { ...field, value } : field
        ));
    };

    // Edit custom field functions
    const addEditCustomField = () => {
        if (newEditCustomField.label && newEditCustomField.value) {
            const customField: CustomField = {
                id: `custom-${Date.now()}`,
                label: newEditCustomField.label,
                value: newEditCustomField.value,
                type: newEditCustomField.type || 'text',
                options: newEditCustomField.options
            };
            setEditingCustomFields([...editingCustomFields, customField]);
            setNewEditCustomField({ label: '', value: '', type: 'text' });
            setShowEditCustomFieldForm(false);
        }
    };

    const removeEditCustomField = (id: string) => {
        setEditingCustomFields(editingCustomFields.filter(field => field.id !== id));
    };

    const updateEditCustomFieldValue = (id: string, value: string) => {
        setEditingCustomFields(editingCustomFields.map(field => 
            field.id === id ? { ...field, value } : field
        ));
    };

    // Helper function to render cell content
    const renderCellContent = (contact: Contact, columnKey: string) => {
        const handleCellClick = () => {
            setSelectedContact(contact);
            setIsViewDialogOpen(true);
        };

        switch (columnKey) {
            case 'name':
                return (
                    <div 
                        className="flex items-center cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <div>
                            <div className="font-medium text-foreground">{contact.name}</div>
                        </div>
                    </div>
                );
            case 'contact':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Contact</span>
                        <div className="flex items-center text-foreground">{contact.contact}</div>
                    </div>
                );
            case 'industry':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Industry</span>
                        <div className="flex items-center text-foreground">{contact.customFields.industry || '-'}</div>
                    </div>
                );
            case 'budget':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Budget</span>
                        <div className="flex items-center text-foreground">{contact.customFields.budget || '-'}</div>
                    </div>
                );
            case 'propertyType':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Property Type</span>
                        <div className="flex items-center text-foreground">{contact.customFields.propertyType || '-'}</div>
                    </div>
                );
            case 'renovationPhase':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Renovation Phase</span>
                        <div className="flex items-center text-foreground">{contact.customFields.renovationPhase || '-'}</div>
                    </div>
                );
            case 'source':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Source</span>
                        <div className="flex items-center text-foreground">{contact.customFields.source || '-'}</div>
                    </div>
                );
            case 'potential':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Potential</span>
                        <div className="flex items-center text-foreground">{contact.customFields.potential || '-'}</div>
                    </div>
                );
            case 'clientPreferences':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Preferences</span>
                        <div className="flex items-center text-foreground">{contact.customFields.clientPreferences || '-'}</div>
                    </div>
                );
            default:
                // Handle dynamic custom fields
                if (columnKey.startsWith('custom_')) {
                    const customFieldId = columnKey.replace('custom_', '');
                    const customField = contact.dynamicCustomFields?.find(field => field.id === customFieldId);
                    return (
                        <div 
                            className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                            onClick={handleCellClick}
                        >
                            <span className="text-xs font-medium text-muted-foreground md:hidden">{customField?.label || 'Custom Field'}</span>
                            <div className="flex items-center text-foreground">{customField?.value || '-'}</div>
                        </div>
                    );
                }
                return <div className="text-foreground">-</div>;
        }
    };

    return (
        <div className="space-y-4 overflow-x-auto md:space-y-6">
            {/* Notification */}
            {notification && (
                <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 p-4 rounded-lg shadow-lg transition-all duration-300 ${
                    notification.type === 'success' 
                        ? 'bg-green-100 border border-green-200 text-green-800' 
                        : 'bg-red-100 border border-red-200 text-red-800'
                }`}>
                    {notification.type === 'success' ? (
                        <CheckCircle className="h-5 w-5" />
                    ) : (
                        <AlertCircle className="h-5 w-5" />
                    )}
                    <span className="font-medium">{notification.message}</span>
                    <button
                        onClick={() => setNotification(null)}
                        className="ml-2 text-gray-500 hover:text-gray-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}
            
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">{title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Manage your {title.toLowerCase()} and their information</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 rounded-lg border border-border bg-background p-1">
                        <Button
                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className="h-8 px-2"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className="h-8 px-2"
                        >
                            <Grid3X3 className="h-4 w-4" />
                        </Button>
                    </div>

                    {title === 'Clients' && selectedClients.size > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                                {selectedClients.size} selected
                            </span>
                            <Button
                                onClick={handleBulkDelete}
                                variant="destructive"
                                size="sm"
                                disabled={loading}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Selected
                            </Button>
                            <Button
                                onClick={clearSelection}
                                variant="outline"
                                size="sm"
                            >
                                Clear
                            </Button>
                        </div>
                    )}

                    <Button
                        onClick={title === 'Clients' ? handleAddClient : handleAddContact}
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add {title.slice(0, -1)}
                    </Button>
                </div>
            </div>

            {/* Contact Filters */}
            <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                    <div className="flex-1">
                        <Input
                            type="text"
                            placeholder={`Search ${title.toLowerCase()}...`}
                            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                            value={filterCriteria.name}
                            onChange={(e) => handleFilterChange('name', e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Select value={filterCriteria.industry} onValueChange={(value) => handleFilterChange('industry', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Industries" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Industries</SelectItem>
                                {filterOptions.industry.map((industry) => (
                                    <SelectItem key={industry} value={industry}>
                                        {industry}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                       
                        {title === 'Clients' && (
                            <Select value={filterCriteria.propertyType} onValueChange={(value) => handleFilterChange('propertyType', value)}>
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="All Property Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Property Types</SelectItem>
                                    {filterOptions.propertyType.map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {type}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                        {title === 'Leads' && (
                            <Select value={filterCriteria.potential} onValueChange={(value) => handleFilterChange('potential', value)}>
                                <SelectTrigger className="w-40">
                                    <SelectValue placeholder="All Potential" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Potential</SelectItem>
                                    {filterOptions.potential.map((potential) => (
                                        <SelectItem key={potential} value={potential}>
                                            {potential}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                        <Button
                            variant="outline"
                            className="border-border bg-background text-foreground hover:bg-accent"
                            onClick={() => setIsColumnModalOpen(true)}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Columns
                        </Button>
                        <Button
                            variant="outline"
                            className="border-border bg-background text-foreground hover:bg-accent"
                            onClick={() => setShowFilterModal(true)}
                        >
                            <Filter className="mr-2 h-4 w-4" />
                            Filter
                            {(Object.values(filterCriteria).some((value) => value !== '' && value !== 'all') || activeFilters.length > 0 || clickUpActiveFilters.length > 0) && (
                                <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                                    {Object.values(filterCriteria).filter((value) => value !== '' && value !== 'all').length + activeFilters.length + clickUpActiveFilters.length}
                                </span>
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleResetFilters}
                            className="border-border bg-background text-foreground hover:bg-accent"
                        >
                            Clear
                        </Button>
                    </div>
                </div>
            </div>

            <Card className="shadow-sm">
                <CardContent className="p-0">
                    {viewMode === 'list' ? (
                        // List View
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border bg-muted">
                                        {title === 'Clients' && (
                                            <th className="p-4 text-left text-sm font-medium text-foreground whitespace-nowrap">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedClients.size === filteredAndSortedContacts.length && filteredAndSortedContacts.length > 0}
                                                    onChange={selectedClients.size === filteredAndSortedContacts.length ? clearSelection : selectAllClients}
                                                    className="h-4 w-4 rounded border-border text-blue-600 focus:ring-blue-500"
                                                />
                                            </th>
                                        )}
                                        {availableColumns
                                            .filter(col => visibleColumns.has(col.key))
                                            .map((column) => (
                                                <th
                                                    key={column.key}
                                                    className="p-4 text-left text-sm font-medium text-foreground cursor-pointer hover:text-blue-600 transition-colors whitespace-nowrap"
                                                    onClick={() => handleSort(column.key)}
                                                >
                                                    <div className="flex items-center">
                                                        {column.label}
                                                        {getSortIcon(column.key)}
                                                    </div>
                                                </th>
                                            ))}
                                        <th className="p-4 text-left text-sm font-medium text-foreground whitespace-nowrap">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAndSortedContacts.length > 0 ? (
                                        filteredAndSortedContacts.map((contact) => (
                                            <tr key={contact.id} className="border-b border-border hover:bg-muted transition-colors">
                                                {title === 'Clients' && (
                                                    <td className="p-4 align-top">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedClients.has(contact.id)}
                                                            onChange={() => toggleClientSelection(contact.id)}
                                                            className="h-4 w-4 rounded border-border text-blue-600 focus:ring-blue-500"
                                                        />
                                                    </td>
                                                )}
                                                {availableColumns
                                                    .filter(col => visibleColumns.has(col.key))
                                                    .map((column) => (
                                                        <td key={column.key} className="p-4 align-top">
                                                            {renderCellContent(contact, column.key)}
                                                        </td>
                                                    ))}
                                                <td className="p-4 align-top">
                                                    <div className="flex items-center gap-1">
                                                        <Button variant="ghost" size="sm" onClick={() => handleViewContact(contact)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm" 
                                                            onClick={() => title === 'Clients' ? handleEditClient(contact) : handleEditContact(contact)} 
                                                            className="h-8 px-2 text-blue-500 hover:bg-accent"
                                                            disabled={loading}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm" 
                                                            onClick={() => title === 'Clients' ? handleDeleteClient(contact) : handleDeleteContact(contact)} 
                                                            className="h-8 px-2 text-red-500 hover:bg-accent"
                                                            disabled={loading}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={visibleColumns.size + 1} className="p-4 text-center text-muted-foreground">No matching {title.toLowerCase()} found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        // Grid View
                        <div className="p-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filteredAndSortedContacts.length > 0 ? (
                                    filteredAndSortedContacts.map((contact) => (
                                        <div key={contact.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition-shadow">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="font-medium text-foreground">{contact.name}</h3>
                                                    <p className="text-sm text-muted-foreground">{contact.contact}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button variant="ghost" size="sm" onClick={() => handleViewContact(contact)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        onClick={() => title === 'Clients' ? handleEditClient(contact) : handleEditContact(contact)} 
                                                        className="h-8 px-2 text-blue-500 hover:bg-accent"
                                                        disabled={loading}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        onClick={() => title === 'Clients' ? handleDeleteClient(contact) : handleDeleteContact(contact)} 
                                                        className="h-8 px-2 text-red-500 hover:bg-accent"
                                                        disabled={loading}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="space-y-2 mb-4">
                                                {contact.customFields.industry && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Industry:</span>
                                                        <span className="font-medium">{contact.customFields.industry}</span>
                                                    </div>
                                                )}
                                                {contact.customFields.budget && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Budget:</span>
                                                        <span className="font-medium">{contact.customFields.budget}</span>
                                                    </div>
                                                )}
                                                {contact.customFields.propertyType && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Property:</span>
                                                        <span className="font-medium">{contact.customFields.propertyType}</span>
                                                    </div>
                                                )}
                                                {contact.customFields.source && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Source:</span>
                                                        <span className="font-medium">{contact.customFields.source}</span>
                                                    </div>
                                                )}
                                                {contact.customFields.potential && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Potential:</span>
                                                        <span className="font-medium">{contact.customFields.potential}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {contact.interactions && contact.interactions.length > 0 && (
                                                <div className="pt-3 border-t border-border">
                                                    <div className="text-xs text-muted-foreground">
                                                        Last interaction: {contact.interactions[0].date}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-8 text-center text-muted-foreground">
                                        <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No matching {title.toLowerCase()} found</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Column Management Modal */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Manage Table Columns</DialogTitle>
                        <DialogDescription>
                            Select which columns to display in the {title.toLowerCase()} list table.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={selectAllColumns}>
                                    Select All
                                </Button>
                                <Button variant="outline" size="sm" onClick={resetToDefaults}>
                                    Reset to Defaults
                                </Button>
                            </div>
                            <span className="text-sm text-muted-foreground">
                                {visibleColumns.size} of {availableColumns.length} columns selected
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                            {availableColumns.map((column) => (
                                <div
                                    key={column.key}
                                    className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50"
                                >
                                    <input
                                        type="checkbox"
                                        id={column.key}
                                        checked={visibleColumns.has(column.key)}
                                        onChange={() => toggleColumn(column.key)}
                                        className="h-4 w-4 rounded border-border text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor={column.key} className="flex-1 text-sm font-medium text-foreground cursor-pointer">
                                        {column.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsColumnModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={() => setIsColumnModalOpen(false)}>
                            Apply Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ClickUp-style Filter Modal */}
            <Dialog open={showFilterModal} onOpenChange={setShowFilterModal}>
                <DialogContent className="max-w-4xl bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle>Advanced Filters</DialogTitle>
                        <DialogDescription>
                            Create complex filter conditions to find specific {title.toLowerCase()}.
                        </DialogDescription>
                    </DialogHeader>
                    <ClickUpFilterModalContent
                        contacts={contacts}
                        activeFilters={clickUpActiveFilters}
                        setActiveFilters={setClickUpActiveFilters}
                        onClose={() => setShowFilterModal(false)}
                        title={title}
                    />
                </DialogContent>
            </Dialog>

            {/* View Contact Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            {selectedContact?.name}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedContact?.type?.charAt(0).toUpperCase() + selectedContact?.type?.slice(1)} Details
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-muted-foreground">Contact Information</h3>
                            <div className="rounded-lg border border-border p-3">
                                <div className="flex items-center gap-2 pb-2">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm text-foreground">{selectedContact?.contact}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-muted-foreground">Custom Fields</h3>
                            <div className="rounded-lg border border-border p-3">
                                {selectedContact &&
                                    Object.entries(selectedContact.customFields).map(
                                        ([key, value], index) =>
                                            value && (
                                                <div key={index} className="flex items-start border-b border-border py-2 last:border-0">
                                                    <span className="min-w-[120px] text-sm font-medium text-muted-foreground capitalize">{key}:</span>
                                                    <span className="flex-1 text-sm text-foreground">{value}</span>
                                                </div>
                                            ),
                                    )}
                            </div>
                        </div>

                        {selectedContact?.interactions && selectedContact.interactions.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="text-sm font-medium text-muted-foreground">Recent Interactions</h3>
                                <div className="rounded-lg border border-border p-3">
                                    {selectedContact.interactions.map((interaction) => (
                                        <div key={interaction.id} className="border-b border-border py-2 last:border-0">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-foreground">
                                                    {interaction.type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                                                </span>
                                                <span className="text-xs text-muted-foreground">{interaction.date}</span>
                                            </div>
                                            <p className="mt-1 text-sm text-muted-foreground">{interaction.note}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedContact?.projectHistory && selectedContact.projectHistory.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="text-sm font-medium text-muted-foreground">Project History</h3>
                                <div className="rounded-lg border border-border p-3">
                                    {selectedContact.projectHistory.map((project) => (
                                        <div key={project.id} className="border-b border-border py-2 last:border-0">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-foreground">{project.name}</span>
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                                                    {project.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Delete {selectedContact?.type?.charAt(0).toUpperCase() + selectedContact?.type?.slice(1)}
                        </DialogTitle>
                        <DialogDescription>Are you sure you want to delete {selectedContact?.name}? This action cannot be undone.</DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Contact Dialog */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5" />
                            Add New {title.slice(0, -1)}
                        </DialogTitle>
                        <DialogDescription>Enter the details for the new {title.toLowerCase().slice(0, -1)}</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-6">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    value={newContact.name}
                                    onChange={(e) => updateNewContactField('name', e.target.value)}
                                    placeholder={`${title.slice(0, -1)} name`}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact">Contact</Label>
                                <Input
                                    id="contact"
                                    value={newContact.contact}
                                    onChange={(e) => updateNewContactField('contact', e.target.value)}
                                    placeholder="Email or phone number"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-foreground">Additional Details</h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {title === 'Clients' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="industry">Industry</Label>
                                            <Input
                                                id="industry"
                                                value={newContact.customFields?.industry || ''}
                                                onChange={(e) => updateNewContactCustomField('industry', e.target.value)}
                                                placeholder="Industry"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="budget">Budget</Label>
                                            <Input
                                                id="budget"
                                                value={newContact.customFields?.budget || ''}
                                                onChange={(e) => updateNewContactCustomField('budget', e.target.value)}
                                                placeholder="Budget"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="propertyType">Property Type</Label>
                                            <Input
                                                id="propertyType"
                                                value={newContact.customFields?.propertyType || ''}
                                                onChange={(e) => updateNewContactCustomField('propertyType', e.target.value)}
                                                placeholder="Property Type"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="renovationPhase">Renovation Phase</Label>
                                            <Input
                                                id="renovationPhase"
                                                value={newContact.customFields?.renovationPhase || ''}
                                                onChange={(e) => updateNewContactCustomField('renovationPhase', e.target.value)}
                                                placeholder="Renovation Phase"
                                            />
                                        </div>
                                    </>
                                )}

                                {title === 'Leads' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="source">Source</Label>
                                            <Input
                                                id="source"
                                                value={newContact.customFields?.source || ''}
                                                onChange={(e) => updateNewContactCustomField('source', e.target.value)}
                                                placeholder="Lead Source"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="potential">Potential</Label>
                                            <Select
                                                value={newContact.customFields?.potential || ''}
                                                onValueChange={(value) => updateNewContactCustomField('potential', value)}
                                            >
                                                <SelectTrigger id="potential">
                                                    <SelectValue placeholder="Select potential" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="High">High</SelectItem>
                                                    <SelectItem value="Medium">Medium</SelectItem>
                                                    <SelectItem value="Low">Low</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="budget">Budget</Label>
                                            <Input
                                                id="budget"
                                                value={newContact.customFields?.budget || ''}
                                                onChange={(e) => updateNewContactCustomField('budget', e.target.value)}
                                                placeholder="Budget"
                                            />
                                        </div>
                                    </>
                                )}

                                {title === 'Vendors' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="industry">Industry</Label>
                                            <Input
                                                id="industry"
                                                value={newContact.customFields?.industry || ''}
                                                onChange={(e) => updateNewContactCustomField('industry', e.target.value)}
                                                placeholder="Industry"
                                            />
                                        </div>
                                    </>
                                )}

                                {title === 'Trades' && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="industry">Industry</Label>
                                            <Input
                                                id="industry"
                                                value={newContact.customFields?.industry || ''}
                                                onChange={(e) => updateNewContactCustomField('industry', e.target.value)}
                                                placeholder="Trade type"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Custom Fields Section */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="text-sm font-medium text-foreground">Custom Fields</h4>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowCustomFieldForm(true)}
                                    className="h-8 px-2"
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Field
                                </Button>
                            </div>

                            {/* Existing Custom Fields */}
                            {newCustomFields.length > 0 && (
                                <div className="space-y-2">
                                    {newCustomFields.map((field) => (
                                        <div key={field.id} className="flex items-center gap-2 p-2 border border-border rounded-md">
                                            <div className="flex-1">
                                                <Label className="text-xs text-muted-foreground">{field.label}</Label>
                                                <Input
                                                    value={field.value}
                                                    onChange={(e) => updateCustomFieldValue(field.id, e.target.value)}
                                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeCustomField(field.id)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add Custom Field Form */}
                            {showCustomFieldForm && (
                                <div className="p-3 border border-border rounded-md space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h5 className="text-sm font-medium">Add Custom Field</h5>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowCustomFieldForm(false)}
                                            className="h-6 w-6 p-0"
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Field Label</Label>
                                            <Input
                                                value={newCustomField.label}
                                                onChange={(e) => setNewCustomField({ ...newCustomField, label: e.target.value })}
                                                placeholder="e.g., Client Preference"
                                                className="h-8"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Field Type</Label>
                                            <Select
                                                value={newCustomField.type}
                                                onValueChange={(value) => setNewCustomField({ ...newCustomField, type: value as any })}
                                            >
                                                <SelectTrigger className="h-8">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="text">Text</SelectItem>
                                                    <SelectItem value="number">Number</SelectItem>
                                                    <SelectItem value="date">Date</SelectItem>
                                                    <SelectItem value="select">Select</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Field Value</Label>
                                        <Input
                                            value={newCustomField.value}
                                            onChange={(e) => setNewCustomField({ ...newCustomField, value: e.target.value })}
                                            placeholder="Enter value"
                                            className="h-8"
                                        />
                                    </div>
                                    <Button
                                        type="button"
                                        onClick={addCustomField}
                                        disabled={!newCustomField.label || !newCustomField.value}
                                        className="w-full h-8"
                                    >
                                        Add Field
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveNewContact}>Save {title.slice(0, -1)}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Contact Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Edit className="h-5 w-5" />
                            Edit {title.slice(0, -1)}
                        </DialogTitle>
                        <DialogDescription>Update the details for {editingContact?.name}</DialogDescription>
                    </DialogHeader>

                    {editingContact && (
                        <div className="grid gap-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-name">Name</Label>
                                    <Input
                                        id="edit-name"
                                        value={editingContact.name}
                                        onChange={(e) => updateEditingContactField('name', e.target.value)}
                                        placeholder={`${title.slice(0, -1)} name`}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-contact">Contact</Label>
                                    <Input
                                        id="edit-contact"
                                        value={editingContact.contact}
                                        onChange={(e) => updateEditingContactField('contact', e.target.value)}
                                        placeholder="Email or phone number"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="text-sm font-medium text-foreground">Additional Details</h4>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {title === 'Clients' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-industry">Industry</Label>
                                                <Input
                                                    id="edit-industry"
                                                    value={editingContact.customFields?.industry || ''}
                                                    onChange={(e) => updateEditingContactCustomField('industry', e.target.value)}
                                                    placeholder="Industry"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-budget">Budget</Label>
                                                <Input
                                                    id="edit-budget"
                                                    value={editingContact.customFields?.budget || ''}
                                                    onChange={(e) => updateEditingContactCustomField('budget', e.target.value)}
                                                    placeholder="Budget"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-propertyType">Property Type</Label>
                                                <Input
                                                    id="edit-propertyType"
                                                    value={editingContact.customFields?.propertyType || ''}
                                                    onChange={(e) => updateEditingContactCustomField('propertyType', e.target.value)}
                                                    placeholder="Property Type"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-renovationPhase">Renovation Phase</Label>
                                                <Input
                                                    id="edit-renovationPhase"
                                                    value={editingContact.customFields?.renovationPhase || ''}
                                                    onChange={(e) => updateEditingContactCustomField('renovationPhase', e.target.value)}
                                                    placeholder="Renovation Phase"
                                                />
                                            </div>
                                        </>
                                    )}

                                    {title === 'Leads' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-source">Source</Label>
                                                <Input
                                                    id="edit-source"
                                                    value={editingContact.customFields?.source || ''}
                                                    onChange={(e) => updateEditingContactCustomField('source', e.target.value)}
                                                    placeholder="Lead Source"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-potential">Potential</Label>
                                                <Select
                                                    value={editingContact.customFields?.potential || ''}
                                                    onValueChange={(value) => updateEditingContactCustomField('potential', value)}
                                                >
                                                    <SelectTrigger id="edit-potential">
                                                        <SelectValue placeholder="Select potential" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="High">High</SelectItem>
                                                        <SelectItem value="Medium">Medium</SelectItem>
                                                        <SelectItem value="Low">Low</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-budget">Budget</Label>
                                                <Input
                                                    id="edit-budget"
                                                    value={editingContact.customFields?.budget || ''}
                                                    onChange={(e) => updateEditingContactCustomField('budget', e.target.value)}
                                                    placeholder="Budget"
                                                />
                                            </div>
                                        </>
                                    )}

                                    {title === 'Vendors' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-industry">Industry</Label>
                                                <Input
                                                    id="edit-industry"
                                                    value={editingContact.customFields?.industry || ''}
                                                    onChange={(e) => updateEditingContactCustomField('industry', e.target.value)}
                                                    placeholder="Industry"
                                                />
                                            </div>
                                        </>
                                    )}

                                    {title === 'Trades' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="edit-industry">Industry</Label>
                                                <Input
                                                    id="edit-industry"
                                                    value={editingContact.customFields?.industry || ''}
                                                    onChange={(e) => updateEditingContactCustomField('industry', e.target.value)}
                                                    placeholder="Trade type"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Custom Fields Section for Edit */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-medium text-foreground">Custom Fields</h4>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowEditCustomFieldForm(true)}
                                        className="h-8 px-2"
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Field
                                    </Button>
                                </div>

                                {/* Existing Custom Fields */}
                                {editingCustomFields.length > 0 && (
                                    <div className="space-y-2">
                                        {editingCustomFields.map((field) => (
                                            <div key={field.id} className="flex items-center gap-2 p-2 border border-border rounded-md">
                                                <div className="flex-1">
                                                    <Label className="text-xs text-muted-foreground">{field.label}</Label>
                                                    <Input
                                                        value={field.value}
                                                        onChange={(e) => updateEditCustomFieldValue(field.id, e.target.value)}
                                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeEditCustomField(field.id)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add Custom Field Form for Edit */}
                                {showEditCustomFieldForm && (
                                    <div className="p-3 border border-border rounded-md space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h5 className="text-sm font-medium">Add Custom Field</h5>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setShowEditCustomFieldForm(false)}
                                                className="h-6 w-6 p-0"
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <Label className="text-xs">Field Label</Label>
                                                <Input
                                                    value={newEditCustomField.label}
                                                    onChange={(e) => setNewEditCustomField({ ...newEditCustomField, label: e.target.value })}
                                                    placeholder="e.g., Client Preference"
                                                    className="h-8"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Field Type</Label>
                                                <Select
                                                    value={newEditCustomField.type}
                                                    onValueChange={(value) => setNewEditCustomField({ ...newEditCustomField, type: value as any })}
                                                >
                                                    <SelectTrigger className="h-8">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="text">Text</SelectItem>
                                                        <SelectItem value="number">Number</SelectItem>
                                                        <SelectItem value="date">Date</SelectItem>
                                                        <SelectItem value="select">Select</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Field Value</Label>
                                            <Input
                                                value={newEditCustomField.value}
                                                onChange={(e) => setNewEditCustomField({ ...newEditCustomField, value: e.target.value })}
                                                placeholder="Enter value"
                                                className="h-8"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={addEditCustomField}
                                            disabled={!newEditCustomField.label || !newEditCustomField.value}
                                            className="w-full h-8"
                                        >
                                            Add Field
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Client Form Modal */}
            <ClientForm
                isOpen={isClientFormOpen}
                onClose={() => {
                    setIsClientFormOpen(false);
                    setEditingClient(null);
                }}
                onSubmit={handleClientSubmit}
                client={editingClient}
                type={title.toLowerCase().slice(0, -1) as EntityType}
                loading={loading}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Delete Client
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>"{clientToDelete?.name}"</strong>? 
                            This action cannot be undone and will permanently remove all client data.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button 
                            variant="outline" 
                            onClick={() => {
                                setDeleteConfirmOpen(false);
                                setClientToDelete(null);
                            }}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={confirmDeleteClient}
                            disabled={loading}
                        >
                            {loading ? 'Deleting...' : 'Delete Client'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Bulk Delete Confirmation Dialog */}
            <Dialog open={bulkDeleteConfirmOpen} onOpenChange={setBulkDeleteConfirmOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Delete Multiple Clients
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{selectedClients.size} clients</strong>? 
                            This action cannot be undone and will permanently remove all selected client data.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button 
                            variant="outline" 
                            onClick={() => setBulkDeleteConfirmOpen(false)}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={confirmBulkDelete}
                            disabled={loading}
                        >
                            {loading ? 'Deleting...' : `Delete ${selectedClients.size} Clients`}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ContactList;

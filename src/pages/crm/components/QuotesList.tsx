import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, Eye, Filter, Plus, Search, Trash2, Grid3X3, List, X, Edit, ArrowUpDown, ArrowUp, ArrowDown, CheckCircle, AlertCircle } from 'lucide-react';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Quote, CustomField } from '../types';
import { createQuote, updateQuote, deleteQuote, getClients, Client } from '../services/quoteApi';

interface QuotesListProps {
    quotes: Quote[];
    clients: Array<{ id: number; name: string }>;
    onQuotesUpdate?: () => void;
}

// ClickUp-style Filter Modal Content for Quotes
const ClickUpFilterModalContent = ({
    quotes,
    activeFilters,
    setActiveFilters,
    onClose
}: {
    quotes: Quote[];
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
}) => {
    const [selectedField, setSelectedField] = useState('quoteNumber');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'quoteNumber', label: 'Quote Number' },
        { value: 'client', label: 'Client' },
        { value: 'project', label: 'Project' },
        { value: 'date', label: 'Date' },
        { value: 'expires', label: 'Expires' },
        { value: 'value', label: 'Value' },
        { value: 'status', label: 'Status' },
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
                            quotes={quotes}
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

// Filter Value Input Component for Quotes
const FilterValueInput = ({
    field,
    value,
    onChange,
    quotes
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    quotes: Quote[];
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
        quotes.forEach(quote => {
            const fieldValue = (quote as any)[field];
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

const QuotesList = ({ quotes, clients, onQuotesUpdate }: QuotesListProps) => {
    const [isCreateQuoteOpen, setIsCreateQuoteOpen] = useState(false);
    const [isEditQuoteOpen, setIsEditQuoteOpen] = useState(false);
    const [isViewQuoteOpen, setIsViewQuoteOpen] = useState(false);
    const [viewingQuote, setViewingQuote] = useState<Quote | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    
    // Helper function to safely get client name
    const getClientName = (client: any): string => {
        if (typeof client === 'string') {
            return client;
        }
        if (client && typeof client === 'object' && client.name) {
            return client.name;
        }
        return 'Unknown Client';
    };
    
    // Function to show notification
    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => {
            setNotification(null);
        }, 4000); // Auto-hide after 4 seconds
    };
    const [newQuote, setNewQuote] = useState<Omit<Quote, 'id'>>({
        quoteNumber: `Q-${String(quotes.length + 1).padStart(3, '0')}`,
        client: '',
        project: '',
        date: new Date().toISOString().split('T')[0],
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: '',
        status: 'Pending',
    });
    const [editingQuote, setEditingQuote] = useState<Quote | null>(null);

    // Filter criteria for basic filtering
    const [filterCriteria, setFilterCriteria] = useState({
        quoteNumber: '',
        client: '',
        project: '',
        status: '',
        value: '',
        date: '',
    });

    // Advanced filters
    const [filters, setFilters] = useState({
        status: 'any',
        client: 'any',
        value: 'any',
    });

    const [activeFilters, setActiveFilters] = useState<string[]>([]);

    // Column visibility state
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
        'quoteNumber', 'client', 'project', 'date', 'status'
    ]));

    // Sort state
    const [sortConfig, setSortConfig] = useState<{
        key: string | null;
        direction: 'asc' | 'desc';
    }>({ key: null, direction: 'asc' });

    // Available columns for quotes table (including dynamic custom fields)
    const availableColumns = useMemo(() => {
        const baseColumns = [
            { key: 'quoteNumber', label: 'Quote #' },
            { key: 'client', label: 'Client' },
            { key: 'project', label: 'Project' },
            { key: 'date', label: 'Date' },
            { key: 'expires', label: 'Expires' },
            { key: 'value', label: 'Value' },
            { key: 'status', label: 'Status' },
        ];

        // Add dynamic custom fields from existing quotes
        const dynamicColumns = quotes
            .flatMap(quote => quote.dynamicCustomFields || [])
            .map(field => ({
                key: `custom_${field.id}`,
                label: field.label
            }))
            .filter((column, index, self) => 
                index === self.findIndex(c => c.key === column.key)
            );

        return [...baseColumns, ...dynamicColumns];
    }, [quotes]);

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
        setVisibleColumns(new Set(['quoteNumber', 'client', 'project', 'date', 'status']));
    };

    const selectAllColumns = () => {
        const allColumns = new Set(availableColumns.map(col => col.key));
        setVisibleColumns(allColumns);
    };

    // Get unique values for each filter
    const filterOptions = {
        status: [...new Set(quotes.map((q) => q.status).filter(Boolean))],
        client: [...new Set(quotes.map((q) => getClientName(q.client)).filter(Boolean))],
        value: [...new Set(quotes.map((q) => q.value).filter(Boolean))],
    };

    // ClickUp-style filter state
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [clickUpActiveFilters, setClickUpActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);

    // Apply basic filters
    const applyBasicFilters = (quoteList: Quote[], criteria: typeof filterCriteria) => {
        return quoteList.filter((quote) => {
            const quoteNumberMatch = criteria.quoteNumber === '' || quote.quoteNumber.toLowerCase().includes(criteria.quoteNumber.toLowerCase());
            const clientMatch = criteria.client === '' || criteria.client === 'all' || getClientName(quote.client) === criteria.client;
            const projectMatch = criteria.project === '' || quote.project.toLowerCase().includes(criteria.project.toLowerCase());
            const statusMatch = criteria.status === '' || criteria.status === 'all' || quote.status === criteria.status;
            const valueMatch = criteria.value === '' || criteria.value === 'all' || quote.value === criteria.value;
            const dateMatch = criteria.date === '' || quote.date === criteria.date;

            return quoteNumberMatch && clientMatch && projectMatch && statusMatch && valueMatch && dateMatch;
        });
    };

    // Apply search term filter
    const applySearchFilter = (quoteList: Quote[]) => {
        if (!searchTerm.trim()) return quoteList;
        
        return quoteList.filter((quote) => {
            const searchLower = searchTerm.toLowerCase();
            return (
                quote.quoteNumber.toLowerCase().includes(searchLower) ||
                getClientName(quote.client).toLowerCase().includes(searchLower) ||
                quote.project.toLowerCase().includes(searchLower) ||
                quote.value.toLowerCase().includes(searchLower) ||
                quote.status.toLowerCase().includes(searchLower)
            );
        });
    };

    // Apply advanced filters
    const applyAdvancedFilters = (quoteList: Quote[]) => {
        if (activeFilters.length === 0) return quoteList;

        return quoteList.filter((quote) => {
            return activeFilters.every((filterKey) => {
                const filterValue = filters[filterKey as keyof typeof filters];
                if (filterValue === 'any') return true;

                const quoteValue = quote[filterKey as keyof Quote];
                return quoteValue === filterValue;
            });
        });
    };

    // Apply ClickUp-style filters
    const applyClickUpFilters = (quote: Quote) => {
        if (clickUpActiveFilters.length === 0) return true;

        return clickUpActiveFilters.every(filter => {
            const fieldValue = (quote as any)[filter.field];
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

    const getSortedQuotes = (quoteList: Quote[]) => {
        if (!sortConfig.key) return quoteList;

        return [...quoteList].sort((a, b) => {
            let aValue: any = (a as any)[sortConfig.key!];
            let bValue: any = (b as any)[sortConfig.key!];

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
    const filteredAndSortedQuotes = useMemo(() => {
        let filtered = quotes;
        filtered = applyBasicFilters(filtered, filterCriteria);
        filtered = applySearchFilter(filtered);
        filtered = applyAdvancedFilters(filtered);
        
        // Apply ClickUp-style filters
        if (clickUpActiveFilters.length > 0) {
            filtered = filtered.filter(applyClickUpFilters);
        }

        // Apply sorting
        return getSortedQuotes(filtered);
    }, [quotes, filterCriteria, searchTerm, activeFilters, filters, clickUpActiveFilters, sortConfig]);

    const handleCreateQuote = async () => {
        try {
            setLoading(true);
            const quoteWithCustomFields = {
                ...newQuote,
                dynamicCustomFields: newCustomFields
            };
            console.log('New quote created:', quoteWithCustomFields);
            
            // Find client ID from client name
            const selectedClient = clients.find(c => c.name === getClientName(quoteWithCustomFields.client));
            if (!selectedClient) {
                showNotification('error', 'Please select a valid client.');
                return;
            }
            
            // Validate required fields
            if (!quoteWithCustomFields.quoteNumber) {
                showNotification('error', 'Quote number is required.');
                return;
            }
            
            if (!quoteWithCustomFields.value) {
                showNotification('error', 'Quote value is required.');
                return;
            }
            
            // Parse amount
            const amount = parseFloat(quoteWithCustomFields.value);
            if (isNaN(amount) || amount <= 0) {
                showNotification('error', 'Please enter a valid quote amount (numbers only).');
                return;
            }
            
            // Prepare API data
            const apiData = {
                title: quoteWithCustomFields.quoteNumber,
                description: quoteWithCustomFields.project || '',
                amount: amount,
                currency: 'USD',
                status: 'draft',
                valid_until: quoteWithCustomFields.expires || null,
                total_amount: amount,
                client_id: selectedClient.id,
                line_items: quoteWithCustomFields.dynamicCustomFields || []
            };
            
            console.log('API Data being sent:', apiData);
            
            await createQuote(apiData);
            showNotification('success', 'Quote created successfully!');
            
            setIsCreateQuoteOpen(false);
            
            // Reset form
            setNewQuote({
                quoteNumber: `Q-${String(quotes.length + 2).padStart(3, '0')}`,
                client: '',
                project: '',
                date: new Date().toISOString().split('T')[0],
                expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                value: '',
                status: 'Pending',
            });
            
            // Reset custom fields
            setNewCustomFields([]);
            setShowCustomFieldForm(false);
            setNewCustomField({ label: '', value: '', type: 'text' });
            
            // Refresh data
            if (onQuotesUpdate) {
                onQuotesUpdate();
            }
        } catch (error) {
            console.error('Failed to create quote:', error);
            showNotification('error', 'Failed to create quote. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const updateQuoteField = (field: keyof Omit<Quote, 'id'>, value: string) => {
        // Special handling for value field to ensure it's numeric
        if (field === 'value') {
            // Allow empty string or valid numbers
            if (value === '' || !isNaN(parseFloat(value))) {
                setNewQuote((prev) => ({
                    ...prev,
                    [field]: value,
                }));
            }
        } else {
            setNewQuote((prev) => ({
                ...prev,
                [field]: value,
            }));
        }
    };

    const handleViewQuote = (quote: Quote) => {
        setViewingQuote({ ...quote });
        setIsViewQuoteOpen(true);
    };

    const handleEditQuote = (quote: Quote) => {
        setEditingQuote({ ...quote });
        // Initialize editing custom fields with existing dynamic custom fields
        setEditingCustomFields(quote.dynamicCustomFields || []);
        setShowEditCustomFieldForm(false);
        setNewEditCustomField({ label: '', value: '', type: 'text' });
        setIsEditQuoteOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!editingQuote) return;
        
        try {
            setLoading(true);
            
            const quoteWithCustomFields = {
                ...editingQuote,
                dynamicCustomFields: editingCustomFields
            };
            
            // Find client ID from client name
            const selectedClient = clients.find(c => c.name === getClientName(quoteWithCustomFields.client));
            if (!selectedClient) {
                showNotification('error', 'Please select a valid client.');
                return;
            }
            
            // Validate required fields
            if (!quoteWithCustomFields.quoteNumber) {
                showNotification('error', 'Quote number is required.');
                return;
            }
            
            if (!quoteWithCustomFields.value) {
                showNotification('error', 'Quote value is required.');
                return;
            }
            
            // Parse amount
            const amount = parseFloat(quoteWithCustomFields.value);
            if (isNaN(amount) || amount <= 0) {
                showNotification('error', 'Please enter a valid quote amount (numbers only).');
                return;
            }
            
            // Prepare API data
            const apiData = {
                title: quoteWithCustomFields.quoteNumber,
                description: quoteWithCustomFields.project || '',
                amount: amount,
                currency: 'USD',
                status: quoteWithCustomFields.status.toLowerCase() === 'pending' ? 'draft' : quoteWithCustomFields.status.toLowerCase(),
                valid_until: quoteWithCustomFields.expires || null,
                total_amount: amount,
                client_id: selectedClient.id,
                line_items: quoteWithCustomFields.dynamicCustomFields || []
            };
            
            console.log('Updating quote:', apiData);
            
            await updateQuote(editingQuote.id, apiData);
            showNotification('success', 'Quote updated successfully!');
            
            setIsEditQuoteOpen(false);
            setEditingQuote(null);
            
            // Reset editing custom fields
            setEditingCustomFields([]);
            setShowEditCustomFieldForm(false);
            setNewEditCustomField({ label: '', value: '', type: 'text' });
            
            // Refresh data
            if (onQuotesUpdate) {
                onQuotesUpdate();
            }
        } catch (error) {
            console.error('Failed to update quote:', error);
            showNotification('error', 'Failed to update quote. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const updateEditingQuoteField = (field: keyof Quote, value: any) => {
        setEditingQuote((prev) => prev ? { ...prev, [field]: value } : null);
    };

    const handleDeleteQuote = async (quote: Quote) => {
        if (!confirm(`Are you sure you want to delete quote "${quote.quoteNumber}"? This action cannot be undone.`)) {
            return;
        }
        
        try {
            setLoading(true);
            await deleteQuote(quote.id);
            showNotification('success', 'Quote deleted successfully!');
            
            // Refresh data
            if (onQuotesUpdate) {
                onQuotesUpdate();
            }
        } catch (error) {
            console.error('Failed to delete quote:', error);
            showNotification('error', 'Failed to delete quote. Please try again.');
        } finally {
            setLoading(false);
        }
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
            status: 'any',
            client: 'any',
            value: 'any',
        });
        setActiveFilters([]);
        setIsFilterOpen(false);
    };

    const handleFilterChange = (field: keyof typeof filterCriteria, value: string) => {
        setFilterCriteria(prev => ({ ...prev, [field]: value }));
    };

    const handleResetFilters = () => {
        setFilterCriteria({
            quoteNumber: '',
            client: '',
            project: '',
            status: '',
            value: '',
            date: '',
        });
        setSearchTerm('');
        setActiveFilters([]);
        setFilters({
            status: 'any',
            client: 'any',
            value: 'any',
        });
        setClickUpActiveFilters([]);
    };

    // Helper function to render cell content
    const renderCellContent = (quote: Quote, columnKey: string) => {
        const handleCellClick = () => {
            // For quotes, we'll open the read dialog when clicking on cells
            setViewingQuote(quote);
            setIsViewQuoteOpen(true);
        };

        switch (columnKey) {
            case 'quoteNumber':
                return (
                    <div 
                        className="flex items-center cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <div className="font-medium text-foreground">{quote.quoteNumber}</div>
                    </div>
                );
            case 'client':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Client</span>
                        <div className="flex items-center text-foreground">{getClientName(quote.client)}</div>
                    </div>
                );
            case 'project':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Project</span>
                        <div className="flex items-center text-muted-foreground">{quote.project}</div>
                    </div>
                );
            case 'date':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Date</span>
                        <div className="flex items-center text-muted-foreground">{quote.date}</div>
                    </div>
                );
            case 'expires':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Expires</span>
                        <div className="flex items-center text-muted-foreground">{quote.expires}</div>
                    </div>
                );
            case 'value':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Value</span>
                        <div className="flex items-center font-medium text-foreground">{quote.value}</div>
                    </div>
                );
            case 'status':
                return (
                    <div 
                        className="flex flex-col cursor-pointer hover:text-[rgb(43,127,255)] rounded px-2 py-1 transition-colors"
                        onClick={handleCellClick}
                    >
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Status</span>
                        <div className="flex items-center">
                            <span
                                className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                    quote.status === 'Accepted'
                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                        : quote.status === 'Pending'
                                          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                          : 'bg-muted text-muted-foreground border border-border'
                                }`}
                            >
                                {quote.status}
                            </span>
                        </div>
                    </div>
                );
            default:
                // Handle dynamic custom fields
                if (columnKey.startsWith('custom_')) {
                    const customFieldId = columnKey.replace('custom_', '');
                    const customField = quote.dynamicCustomFields?.find(field => field.id === customFieldId);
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
    
    // Fetch clients when component mounts
    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await getClients();
                if (response.success) {
                    // Update the clients prop if needed, or store in local state
                    console.log('Clients loaded:', response.data);
                }
            } catch (error) {
                console.error('Failed to fetch clients:', error);
            }
        };
        
        fetchClients();
    }, []);

    // Edit custom field state
    const [editingCustomFields, setEditingCustomFields] = useState<CustomField[]>([]);
    const [showEditCustomFieldForm, setShowEditCustomFieldForm] = useState(false);
    const [newEditCustomField, setNewEditCustomField] = useState<Partial<CustomField>>({
        label: '',
        value: '',
        type: 'text'
    });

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
                    <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Quotes</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Manage your quotes and proposals</p>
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

                    <Button
                        onClick={() => {
                            setIsCreateQuoteOpen(true);
                            // Reset custom fields when opening dialog
                            setNewCustomFields([]);
                            setShowCustomFieldForm(false);
                            setNewCustomField({ label: '', value: '', type: 'text' });
                        }}
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Create Quote
                    </Button>
                </div>
            </div>

            {/* Quote Filters */}
            <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                    <div className="flex-1">
                        <Input
                            type="text"
                            placeholder="Search quotes..."
                            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                            value={filterCriteria.quoteNumber}
                            onChange={(e) => handleFilterChange('quoteNumber', e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Select value={filterCriteria.client} onValueChange={(value) => handleFilterChange('client', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Clients" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Clients</SelectItem>
                                {filterOptions.client.map((client) => (
                                    <SelectItem key={client} value={client}>
                                        {client}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={filterCriteria.status} onValueChange={(value) => handleFilterChange('status', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                {filterOptions.status.map((status) => (
                                    <SelectItem key={status} value={status}>
                                        {status}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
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
                                    {filteredAndSortedQuotes.length > 0 ? (
                                        filteredAndSortedQuotes.map((quote) => (
                                            <tr key={quote.id} className="border-b border-border hover:bg-muted transition-colors">
                                                {availableColumns
                                                    .filter(col => visibleColumns.has(col.key))
                                                    .map((column) => (
                                                        <td key={column.key} className="p-4 align-top">
                                                            {renderCellContent(quote, column.key)}
                                                        </td>
                                                    ))}
                                                <td className="p-4 align-top">
                                                    <div className="flex items-center gap-1">
                                                        <Button variant="ghost" size="sm" onClick={() => handleViewQuote(quote)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleEditQuote(quote)} disabled={loading} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteQuote(quote)} disabled={loading} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={visibleColumns.size + 1} className="p-4 text-center text-muted-foreground">No matching quotes found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        // Grid View
                        <div className="p-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filteredAndSortedQuotes.length > 0 ? (
                                    filteredAndSortedQuotes.map((quote) => (
                                        <div key={quote.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition-shadow">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="font-medium text-foreground">{quote.quoteNumber}</h3>
                                                    <p className="text-sm text-muted-foreground">{getClientName(quote.client)}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button variant="ghost" size="sm" onClick={() => handleViewQuote(quote)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" onClick={() => handleEditQuote(quote)} disabled={loading} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="sm" onClick={() => handleDeleteQuote(quote)} disabled={loading} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="space-y-2 mb-4">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">Project:</span>
                                                    <span className="font-medium">{quote.project}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">Value:</span>
                                                    <span className="font-medium">{quote.value}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">Date:</span>
                                                    <span className="font-medium">{quote.date}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">Expires:</span>
                                                    <span className="font-medium">{quote.expires}</span>
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-border">
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                                            quote.status === 'Accepted'
                                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                                : quote.status === 'Pending'
                                                                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                                                  : 'bg-muted text-muted-foreground border border-border'
                                                        }`}
                                                    >
                                                        {quote.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full p-8 text-center text-muted-foreground">
                                        <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No matching quotes found</p>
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
                            Select which columns to display in the quotes list table.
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
                            Create complex filter conditions to find specific quotes.
                        </DialogDescription>
                    </DialogHeader>
                    <ClickUpFilterModalContent
                        quotes={quotes}
                        activeFilters={clickUpActiveFilters}
                        setActiveFilters={setClickUpActiveFilters}
                        onClose={() => setShowFilterModal(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Create Quote Dialog */}
            <Dialog open={isCreateQuoteOpen} onOpenChange={setIsCreateQuoteOpen}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <DollarSign className="h-5 w-5" />
                            Create New Quote
                        </DialogTitle>
                        <DialogDescription>Enter the details for the new quote</DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-6">
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="quoteNumber">Quote Number</Label>
                                <Input
                                    id="quoteNumber"
                                    value={newQuote.quoteNumber}
                                    onChange={(e) => updateQuoteField('quoteNumber', e.target.value)}
                                    placeholder="Quote number"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="client">Client</Label>
                                <Select value={newQuote.client} onValueChange={(value) => updateQuoteField('client', value)}>
                                    <SelectTrigger id="client">
                                        <SelectValue placeholder="Select client" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map((client) => (
                                            <SelectItem key={client.id} value={client.name}>
                                                {client.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="project">Project</Label>
                                <Input
                                    id="project"
                                    value={newQuote.project}
                                    onChange={(e) => updateQuoteField('project', e.target.value)}
                                    placeholder="Project name"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="date">Date</Label>
                                <Input
                                    id="date"
                                    type="date"
                                    value={newQuote.date}
                                    onChange={(e) => updateQuoteField('date', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="expires">Expires</Label>
                                <Input
                                    id="expires"
                                    type="date"
                                    value={newQuote.expires}
                                    onChange={(e) => updateQuoteField('expires', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="value">Value</Label>
                                <Input
                                    id="value"
                                    type="number"
                                    value={newQuote.value}
                                    onChange={(e) => updateQuoteField('value', e.target.value)}
                                    placeholder="Enter amount (e.g., 15000)"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select value={newQuote.status} onValueChange={(value) => updateQuoteField('status', value)}>
                                    <SelectTrigger id="status">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Pending">Pending</SelectItem>
                                        <SelectItem value="Accepted">Accepted</SelectItem>
                                        <SelectItem value="Rejected">Rejected</SelectItem>
                                        <SelectItem value="Expired">Expired</SelectItem>
                                    </SelectContent>
                                </Select>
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
                                                placeholder="e.g., Payment Terms"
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
                        <Button variant="outline" onClick={() => setIsCreateQuoteOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateQuote}>Create Quote</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Quote Dialog */}
            <Dialog open={isViewQuoteOpen} onOpenChange={setIsViewQuoteOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>View Quote Details</DialogTitle>
                        <DialogDescription>
                            View the complete details of this quote.
                        </DialogDescription>
                    </DialogHeader>

                    {viewingQuote && (
                        <div className="space-y-6">
                            {/* Quote Information */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Quote Number</Label>
                                    <p className="text-sm font-medium">{viewingQuote.quoteNumber}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Client</Label>
                                    <p className="text-sm font-medium">{viewingQuote.client}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Project</Label>
                                    <p className="text-sm font-medium">{viewingQuote.project}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Date</Label>
                                    <p className="text-sm font-medium">{viewingQuote.date}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Expires</Label>
                                    <p className="text-sm font-medium">{viewingQuote.expires}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Value</Label>
                                    <p className="text-sm font-medium">{viewingQuote.value}</p>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                                    <span
                                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                            viewingQuote.status === 'Accepted'
                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                : viewingQuote.status === 'Pending'
                                                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                                  : viewingQuote.status === 'Rejected'
                                                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                    : 'bg-muted text-muted-foreground border border-border'
                                        }`}
                                    >
                                        {viewingQuote.status}
                                    </span>
                                </div>
                            </div>

                            {/* Custom Fields Section */}
                            {viewingQuote.dynamicCustomFields && viewingQuote.dynamicCustomFields.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-medium text-foreground">Custom Fields</h4>
                                    <div className="space-y-2">
                                        {viewingQuote.dynamicCustomFields.map((field) => (
                                            <div key={field.id} className="flex items-center gap-2 p-2 border border-border rounded-md">
                                                <div className="flex-1">
                                                    <Label className="text-xs text-muted-foreground">{field.label}</Label>
                                                    <p className="text-sm font-medium mt-1">{field.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsViewQuoteOpen(false)}>
                            Close
                        </Button>
                        <Button onClick={() => {
                            setIsViewQuoteOpen(false);
                            if (viewingQuote) {
                                handleEditQuote(viewingQuote);
                            }
                        }}>
                            Edit Quote
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Quote Dialog */}
            <Dialog open={isEditQuoteOpen} onOpenChange={setIsEditQuoteOpen}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Edit className="h-5 w-5" />
                            Edit Quote
                        </DialogTitle>
                        <DialogDescription>Update the details for {editingQuote?.quoteNumber}</DialogDescription>
                    </DialogHeader>

                    {editingQuote && (
                        <div className="grid gap-6">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-quoteNumber">Quote Number</Label>
                                    <Input
                                        id="edit-quoteNumber"
                                        value={editingQuote.quoteNumber}
                                        onChange={(e) => updateEditingQuoteField('quoteNumber', e.target.value)}
                                        placeholder="Quote number"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-client">Client</Label>
                                    <Select value={getClientName(editingQuote.client)} onValueChange={(value) => updateEditingQuoteField('client', value)}>
                                        <SelectTrigger id="edit-client">
                                            <SelectValue placeholder="Select client" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {clients.map((client) => (
                                                <SelectItem key={client.id} value={client.name}>
                                                    {client.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-project">Project</Label>
                                    <Input
                                        id="edit-project"
                                        value={editingQuote.project}
                                        onChange={(e) => updateEditingQuoteField('project', e.target.value)}
                                        placeholder="Project name"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-date">Date</Label>
                                    <Input
                                        id="edit-date"
                                        type="date"
                                        value={editingQuote.date}
                                        onChange={(e) => updateEditingQuoteField('date', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-expires">Expires</Label>
                                    <Input
                                        id="edit-expires"
                                        type="date"
                                        value={editingQuote.expires}
                                        onChange={(e) => updateEditingQuoteField('expires', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-value">Value</Label>
                                    <Input
                                        id="edit-value"
                                        value={editingQuote.value}
                                        onChange={(e) => updateEditingQuoteField('value', e.target.value)}
                                        placeholder="Quote value"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-status">Status</Label>
                                    <Select value={editingQuote.status} onValueChange={(value) => updateEditingQuoteField('status', value)}>
                                        <SelectTrigger id="edit-status">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Pending">Pending</SelectItem>
                                            <SelectItem value="Accepted">Accepted</SelectItem>
                                            <SelectItem value="Rejected">Rejected</SelectItem>
                                            <SelectItem value="Expired">Expired</SelectItem>
                                        </SelectContent>
                                    </Select>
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
                                                    placeholder="e.g., Payment Terms"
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
                        <Button variant="outline" onClick={() => setIsEditQuoteOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveEdit} disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default QuotesList;

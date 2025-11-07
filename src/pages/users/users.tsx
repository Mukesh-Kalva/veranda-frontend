import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Edit, Filter, Shield, Trash2, User, Users, UserPlus, ArrowUpDown, ArrowUp, ArrowDown, Grid3X3, List, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';

interface Permission {
    view: boolean;
    edit: boolean;
    delete: boolean;
    assign: boolean;
    export: boolean;
}

interface ModulePermissions {
    [key: string]: Permission;
}

interface UserData {
    id: number | string;
    name: string;
    email: string;
    role: string;
    access: string;
    status: string;
    photo?: string;
    contact?: string;
    specialty?: string;
    timezone?: string;
    permissions?: ModulePermissions;
    isFromDatabase?: boolean;
    originalId?: number;
}

interface MemberData {
    id: number;
    name: string;
    email: string;
    status: string;
    role?: string;
    access_level?: string;
    contact?: string;
    specialty?: string;
    timezone?: string;
    photo?: string;
    created_at: string;
}

// Mock data for users
const mockUsers: UserData[] = [
    {
        id: 1,
        name: 'John Smith',
        email: 'john.smith@example.com',
        role: 'Admin',
        access: 'Admin',
        status: 'Active',
        specialty: 'Project Management',
        contact: '+1 (555) 123-4567',
        timezone: 'EST',
        permissions: {
            projects: { view: true, edit: true, delete: true, assign: true, export: true },
            users: { view: true, edit: true, delete: true, assign: true, export: true },
            reports: { view: true, edit: true, delete: true, assign: true, export: true },
        },
    },
    {
        id: 2,
        name: 'Emma Wilson',
        email: 'emma.wilson@example.com',
        role: 'Designer',
        access: 'Editor',
        status: 'Active',
        specialty: 'Interior Design',
        contact: '+1 (555) 234-5678',
        timezone: 'PST',
        permissions: {
            projects: { view: true, edit: true, delete: false, assign: false, export: true },
            users: { view: false, edit: false, delete: false, assign: false, export: false },
            reports: { view: true, edit: false, delete: false, assign: false, export: true },
        },
    },
    {
        id: 3,
        name: 'Michael Brown',
        email: 'michael.brown@example.com',
        role: 'Developer',
        access: 'Editor',
        status: 'Away',
        specialty: 'Software Development',
        contact: '+1 (555) 345-6789',
        timezone: 'CST',
        permissions: {
            projects: { view: true, edit: true, delete: false, assign: false, export: true },
            users: { view: false, edit: false, delete: false, assign: false, export: false },
            reports: { view: true, edit: false, delete: false, assign: false, export: true },
        },
    },
    {
        id: 4,
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        role: 'Manager',
        access: 'Editor',
        status: 'Active',
        specialty: 'Team Leadership',
        contact: '+1 (555) 456-7890',
        timezone: 'EST',
        permissions: {
            projects: { view: true, edit: true, delete: false, assign: true, export: true },
            users: { view: true, edit: true, delete: false, assign: true, export: false },
            reports: { view: true, edit: true, delete: false, assign: false, export: true },
        },
    },
    {
        id: 5,
        name: 'David Lee',
        email: 'david.lee@example.com',
        role: 'Subcontractor',
        access: 'Viewer',
        status: 'Inactive',
        specialty: 'Electrical Work',
        contact: '+1 (555) 567-8901',
        timezone: 'MST',
        permissions: {
            projects: { view: true, edit: false, delete: false, assign: false, export: false },
            users: { view: false, edit: false, delete: false, assign: false, export: false },
            reports: { view: false, edit: false, delete: false, assign: false, export: false },
        },
    },
];

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md rounded-lg bg-card p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
};

// ClickUp-style Filter Modal Content for Users
const ClickUpFilterModalContent = ({
    users,
    activeFilters,
    setActiveFilters,
    onClose
}: {
    users: UserData[];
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
    const [selectedField, setSelectedField] = useState('name');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'name', label: 'Name' },
        { value: 'email', label: 'Email' },
        { value: 'role', label: 'Role' },
        { value: 'access', label: 'Access Level' },
        { value: 'status', label: 'Status' },
        { value: 'contact', label: 'Contact' },
        { value: 'specialty', label: 'Specialty' },
        { value: 'timezone', label: 'Timezone' }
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
                            users={users}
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

// Filter Value Input Component for Users
const FilterValueInput = ({
    field,
    value,
    onChange,
    users
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    users: UserData[];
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
        users.forEach(user => {
            const fieldValue = (user as any)[field];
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

// Timezone data with UTC offsets and names
const timezoneData = [
    { value: 'UTC-12:00', label: 'UTC-12:00', name: 'Baker Island, Howland Island' },
    { value: 'UTC-11:00', label: 'UTC-11:00', name: 'American Samoa, Niue' },
    { value: 'UTC-10:00', label: 'UTC-10:00', name: 'Hawaii, Tahiti' },
    { value: 'UTC-09:30', label: 'UTC-09:30', name: 'Marquesas Islands' },
    { value: 'UTC-09:00', label: 'UTC-09:00', name: 'Alaska (AKST)' },
    { value: 'UTC-08:00', label: 'UTC-08:00', name: 'Pacific Time (PST/PDT)' },
    { value: 'UTC-07:00', label: 'UTC-07:00', name: 'Mountain Time (MST/MDT)' },
    { value: 'UTC-06:00', label: 'UTC-06:00', name: 'Central Time (CST/CDT)' },
    { value: 'UTC-05:00', label: 'UTC-05:00', name: 'Eastern Time (EST/EDT)' },
    { value: 'UTC-04:00', label: 'UTC-04:00', name: 'Atlantic Time (AST/ADT)' },
    { value: 'UTC-03:30', label: 'UTC-03:30', name: 'Newfoundland Time (NST/NDT)' },
    { value: 'UTC-03:00', label: 'UTC-03:00', name: 'Brasília Time, Argentina Time' },
    { value: 'UTC-02:00', label: 'UTC-02:00', name: 'South Georgia, Fernando de Noronha' },
    { value: 'UTC-01:00', label: 'UTC-01:00', name: 'Azores, Cape Verde' },
    { value: 'UTC+00:00', label: 'UTC+00:00', name: 'Greenwich Mean Time (GMT)' },
    { value: 'UTC+01:00', label: 'UTC+01:00', name: 'Central European Time (CET)' },
    { value: 'UTC+02:00', label: 'UTC+02:00', name: 'Eastern European Time (EET)' },
    { value: 'UTC+03:00', label: 'UTC+03:00', name: 'Moscow Time, Arabia Standard Time' },
    { value: 'UTC+03:30', label: 'UTC+03:30', name: 'Iran Standard Time' },
    { value: 'UTC+04:00', label: 'UTC+04:00', name: 'Gulf Standard Time, Samara Time' },
    { value: 'UTC+04:30', label: 'UTC+04:30', name: 'Afghanistan Time' },
    { value: 'UTC+05:00', label: 'UTC+05:00', name: 'Pakistan Standard Time' },
    { value: 'UTC+05:30', label: 'UTC+05:30', name: 'India Standard Time (IST)' },
    { value: 'UTC+05:45', label: 'UTC+05:45', name: 'Nepal Time' },
    { value: 'UTC+06:00', label: 'UTC+06:00', name: 'Bangladesh Standard Time' },
    { value: 'UTC+06:30', label: 'UTC+06:30', name: 'Myanmar Time' },
    { value: 'UTC+07:00', label: 'UTC+07:00', name: 'Indochina Time, Western Indonesian Time' },
    { value: 'UTC+08:00', label: 'UTC+08:00', name: 'China Standard Time, Singapore Time' },
    { value: 'UTC+08:30', label: 'UTC+08:30', name: 'North Korea Standard Time' },
    { value: 'UTC+08:45', label: 'UTC+08:45', name: 'Australian Central Western Time' },
    { value: 'UTC+09:00', label: 'UTC+09:00', name: 'Japan Standard Time (JST), Korea Standard Time' },
    { value: 'UTC+09:30', label: 'UTC+09:30', name: 'Australian Central Standard Time' },
    { value: 'UTC+10:00', label: 'UTC+10:00', name: 'Australian Eastern Standard Time' },
    { value: 'UTC+10:30', label: 'UTC+10:30', name: 'Lord Howe Standard Time' },
    { value: 'UTC+11:00', label: 'UTC+11:00', name: 'Solomon Islands Time, Vanuatu Time' },
    { value: 'UTC+11:30', label: 'UTC+11:30', name: 'Norfolk Island Time' },
    { value: 'UTC+12:00', label: 'UTC+12:00', name: 'New Zealand Standard Time' },
    { value: 'UTC+12:45', label: 'UTC+12:45', name: 'Chatham Standard Time' },
    { value: 'UTC+13:00', label: 'UTC+13:00', name: 'Phoenix Islands Time, Tokelau Time' },
    { value: 'UTC+14:00', label: 'UTC+14:00', name: 'Line Islands Time' },
];

// TimezoneSelect Component
const TimezoneSelect = ({ defaultValue }: { defaultValue?: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [selectedValue, setSelectedValue] = useState(defaultValue || '');
    const selectRef = useRef<HTMLDivElement>(null);
    
    // Update selectedValue when defaultValue changes
    useEffect(() => {
        console.log('TimezoneSelect defaultValue changed:', defaultValue);
        setSelectedValue(defaultValue || '');
    }, [defaultValue]);

    // Filter timezones based on search
    const filteredTimezones = timezoneData.filter(timezone =>
        timezone.label.toLowerCase().includes(searchValue.toLowerCase()) ||
        timezone.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    // Handle click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Get selected timezone display text
    const getSelectedDisplay = () => {
        if (!selectedValue) return 'Select timezone';
        const selected = timezoneData.find(tz => tz.value === selectedValue);
        return selected ? `${selected.label} - ${selected.name}` : selectedValue;
    };

    const handleSelect = (value: string) => {
        console.log('TimezoneSelect handleSelect called with:', value, 'Type:', typeof value);
        setSelectedValue(value);
        setIsOpen(false);
        setSearchValue('');
    };

    return (
        <div ref={selectRef} className="relative">
            <input type="hidden" name="timezone" value={selectedValue} />
            {console.log('TimezoneSelect rendering with selectedValue:', selectedValue, 'Type:', typeof selectedValue)}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input  px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <span className={selectedValue ? 'text-foreground' : 'text-muted-foreground'}>
                    {getSelectedDisplay()}
                </span>
                <svg
                    className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-card shadow-lg">
                    {/* Search Input */}
                    <div className="p-2 border-b border-border">
                        <Input
                            placeholder="Search timezones..."
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                            autoFocus
                        />
                    </div>

                    {/* Timezone Options */}
                    <div className="max-h-60 overflow-y-auto">
                        {filteredTimezones.length > 0 ? (
                            filteredTimezones.map((timezone) => (
                                <button
                                    key={timezone.value}
                                    type="button"
                                    onClick={() => handleSelect(timezone.value)}
                                    className={`w-full px-3 py-2 text-left text-sm hover:bg-accent focus:bg-accent focus:outline-none ${
                                        selectedValue === timezone.value ? 'bg-accent' : ''
                                    }`}
                                >
                                    <div className="font-medium text-foreground">{timezone.label}</div>
                                    <div className="text-xs text-muted-foreground">{timezone.name}</div>
                                </button>
                            ))
                        ) : (
                            <div className="px-3 py-2 text-sm text-muted-foreground">
                                No timezones found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const UserList = () => {
    const [users, setUsers] = useState<UserData[]>(mockUsers);
    const [members, setMembers] = useState<MemberData[]>([]);
    const [editingMember, setEditingMember] = useState<any>(null);
    
    // Fetch members on component mount
    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            console.log('Fetching members...');
            const response = await fetch('/api/members', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                credentials: 'same-origin'
            });
            const result = await response.json();
            console.log('Members API response:', result);
            if (result.success) {
                setMembers(result.members);
                console.log('Members set:', result.members);
            } else {
                console.error('API returned error:', result.message);
            }
        } catch (error) {
            console.error('Error fetching members:', error);
        }
    };






    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);

    const [filterCriteria, setFilterCriteria] = useState({
        name: '',
        role: '',
        access: '',
        status: '',
        specialty: '',
    });

    const [sortConfig, setSortConfig] = useState<{
        key: keyof UserData | null;
        direction: 'asc' | 'desc';
    }>({ key: null, direction: 'asc' });

    // Group by state
    const [groupBy, setGroupBy] = useState<'none' | 'role' | 'access' | 'status'>('none');
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

    // Column visibility state
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
        'name', 'role', 'access', 'status', 'specialty'
    ]));

    // Available columns for users table
    const availableColumns = [
        { key: 'name', label: 'Member' },
        { key: 'role', label: 'Role' },
        { key: 'access', label: 'Access Level' },
        { key: 'status', label: 'Status' },
        { key: 'specialty', label: 'Specialty' },
        { key: 'contact', label: 'Contact' },
        { key: 'timezone', label: 'Timezone' },
        { key: 'email', label: 'Email' },
    ];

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
        setVisibleColumns(new Set(['name', 'role', 'access', 'status', 'specialty']));
    };

    const selectAllColumns = () => {
        const allColumns = new Set(availableColumns.map(col => col.key));
        setVisibleColumns(allColumns);
    };

    // Group by functions
    const toggleGroup = (groupName: string) => {
        const newCollapsedGroups = new Set(collapsedGroups);
        if (newCollapsedGroups.has(groupName)) {
            newCollapsedGroups.delete(groupName);
        } else {
            newCollapsedGroups.add(groupName);
        }
        setCollapsedGroups(newCollapsedGroups);
    };

    const expandAllGroups = () => {
        setCollapsedGroups(new Set());
    };

    const collapseAllGroups = () => {
        // Create a temporary list for grouping
        const tempMembers = [...users, ...members.map(member => ({
            id: member.id,
            name: member.name,
            email: member.email,
            role: member.role || 'Member',
            access: member.access_level || 'Member',
            status: member.status,
            specialty: member.specialty || '',
            contact: member.contact || '',
            timezone: member.timezone || '',
            photo: member.photo || '',
            isFromDatabase: true
        }))];
        
        const groupedUsers = getGroupedUsers(tempMembers);
        const allGroupNames = Object.keys(groupedUsers);
        setCollapsedGroups(new Set(allGroupNames));
    };

    const getGroupedUsers = (membersList: UserData[]) => {
        if (groupBy === 'none') {
            return { 'All Members': membersList };
        }

        if (groupBy === 'role') {
            const groups: { [key: string]: UserData[] } = {};
            membersList.forEach(user => {
                const role = user.role || 'Unknown';
                if (!groups[role]) {
                    groups[role] = [];
                }
                groups[role].push(user);
            });
            return groups;
        }

        if (groupBy === 'access') {
            const groups: { [key: string]: UserData[] } = {};
            membersList.forEach(user => {
                const access = user.access || 'Unknown';
                if (!groups[access]) {
                    groups[access] = [];
                }
                groups[access].push(user);
            });
            return groups;
        }

        if (groupBy === 'status') {
            const groups: { [key: string]: UserData[] } = {};
            membersList.forEach(user => {
                const status = user.status || 'Unknown';
                if (!groups[status]) {
                    groups[status] = [];
                }
                groups[status].push(user);
            });
            return groups;
        }

        return { 'All Members': membersList };
    };

    const handleAddUser = (userData: Omit<UserData, 'id'>) => {
        const newUser: UserData = {
            ...userData,
            id: users.length + 1,
            permissions: {
                projects: { view: true, edit: false, delete: false, assign: false, export: false },
                users: { view: false, edit: false, delete: false, assign: false, export: false },
                reports: { view: true, edit: false, delete: false, assign: false, export: false },
            },
        };
        setUsers([...users, newUser]);
    };

    const handleCreateMember = async (userData: any) => {
        try {
            console.log('Creating member with data:', userData);
            const memberData = {
                name: userData.name,
                email: userData.email,
                password: 'defaultpassword123', // You might want to add password field to the form
                role: userData.role || 'Member',
                access_level: userData.access || 'Member',
                contact: userData.contact || '',
                specialty: userData.specialty || '',
                timezone: userData.timezone || '',
                photo: userData.photo || '',
            };

            console.log('Sending member data:', memberData);
            const response = await fetch('/api/members', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify(memberData)
            });
            
            const result = await response.json();
            console.log('Create member response:', result);
            if (result.success) {
                console.log('Member created successfully, refreshing list...');
                alert('Member created successfully!');
                fetchMembers(); // Refresh the list
            } else {
                console.error('Failed to create member:', result.message);
                alert(result.message || 'Failed to create member');
            }
        } catch (error) {
            console.error('Error creating member:', error);
            alert('Failed to create member. Please try again.');
        }
    };

    const handleUpdateMember = async (userData: any) => {
        try {
            console.log('Updating member with data:', userData);
            if (!editingMember || !editingMember.originalId) {
                alert('No member selected for editing');
                return;
            }

            const memberData = {
                name: userData.name,
                email: userData.email,
                role: userData.role || 'Member',
                access_level: userData.access || 'Member',
                status: userData.status || 'Active',
                contact: userData.contact || '',
                specialty: userData.specialty || '',
                timezone: userData.timezone ? String(userData.timezone) : '',
                photo: userData.photo || '',
            };

            console.log('Sending update data:', memberData);
            console.log('Timezone value:', userData.timezone, 'Type:', typeof userData.timezone);
            console.log('Updating member ID:', editingMember.originalId);
            const response = await fetch(`/api/members/${editingMember.originalId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                credentials: 'same-origin',
                body: JSON.stringify(memberData)
            });
            
            const result = await response.json();
            console.log('Update member response:', result);
            if (result.success) {
                console.log('Member updated successfully, refreshing list...');
                alert('Member updated successfully!');
                fetchMembers(); // Refresh the list
                setEditingMember(null); // Clear editing state
            } else {
                console.error('Failed to update member:', result.message);
                alert(result.message || 'Failed to update member');
            }
        } catch (error) {
            console.error('Error updating member:', error);
            alert('Failed to update member. Please try again.');
        }
    };

    const handleDeleteMember = async (memberId: number) => {
        try {
            const response = await fetch(`/api/members/${memberId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                credentials: 'same-origin'
            });
            
            const result = await response.json();
            if (result.success) {
                alert('Member deleted successfully!');
                fetchMembers(); // Refresh the list
            } else {
                alert(result.message || 'Failed to delete member');
            }
        } catch (error) {
            console.error('Error deleting member:', error);
            alert('Failed to delete member. Please try again.');
        }
    };

    const handleEditUser = (user: UserData) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const handleEditPermissions = (user: UserData) => {
        setEditingUser(user);
        setIsPermissionModalOpen(true);
    };

    const handleUpdateUser = (updatedUserData: Omit<UserData, 'id'>) => {
        const updatedUsers = users.map((u) =>
            u.id === editingUser?.id
                ? {
                      ...u,
                      ...updatedUserData,
                      permissions: editingUser?.permissions || {},
                  }
                : u,
        );
        setUsers(updatedUsers);
        setEditingUser(null);
    };

    const handleUpdatePermissions = (modulePermissions: ModulePermissions) => {
        const updatedUsers = users.map((u) =>
            u.id === editingUser?.id
                ? {
                      ...u,
                      permissions: modulePermissions,
                  }
                : u,
        );
        setUsers(updatedUsers);
        setEditingUser(null);
    };

    const handleDeleteUser = (id: number | string) => {
        const updatedUsers = users.filter((u) => u.id !== id);
        setUsers(updatedUsers);
    };

    const handleActivateDeactivateUser = (id: number | string) => {
        const updatedUsers = users.map((u) =>
            u.id === id
                ? {
                      ...u,
                      status: u.status === 'Active' ? 'Inactive' : 'Active',
                  }
                : u,
        );
        setUsers(updatedUsers);
    };

    const applyFilters = (userList: UserData[], criteria: typeof filterCriteria) => {
        return userList.filter((user) => {
            const nameMatch = criteria.name === '' || user.name.toLowerCase().includes(criteria.name.toLowerCase());
            const roleMatch = criteria.role === '' || criteria.role === 'all' || user.role === criteria.role;
            const accessMatch = criteria.access === '' || criteria.access === 'all' || user.access === criteria.access;
            const statusMatch = criteria.status === '' || criteria.status === 'all' || user.status === criteria.status;
            const specialtyMatch =
                criteria.specialty === '' || (user.specialty && user.specialty.toLowerCase().includes(criteria.specialty.toLowerCase()));

            return nameMatch && roleMatch && accessMatch && statusMatch && specialtyMatch;
        });
    };

    const handleFilterChange = (field: keyof typeof filterCriteria, value: string) => {
        const updatedCriteria = { ...filterCriteria, [field]: value };
        setFilterCriteria(updatedCriteria);
    };

    const handleResetFilters = () => {
        const resetCriteria = {
            name: '',
            role: '',
            access: '',
            status: '',
            specialty: '',
        };
        setFilterCriteria(resetCriteria);
        setActiveFilters([]); // Clear ClickUp filters as well
    };

    // ClickUp-style filter state
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [activeFilters, setActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);

    // View mode state
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    // Apply ClickUp-style filters
    const applyClickUpFilters = (user: UserData) => {
        if (activeFilters.length === 0) return true;

        return activeFilters.every(filter => {
            const fieldValue = (user as any)[filter.field];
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

    // Apply both basic filters and ClickUp filters
    const filteredUsers = useMemo(() => {
        let filtered = applyFilters(users, filterCriteria);

        // Apply ClickUp-style filters
        if (activeFilters.length > 0) {
            filtered = filtered.filter(applyClickUpFilters);
        }

        return filtered;
    }, [users, filterCriteria, activeFilters]);

    const handleApplyFilters = () => {
        setIsFilterModalOpen(false);
    };

    const handleSort = (key: keyof UserData) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortedUsers = (userList: UserData[]) => {
        if (!sortConfig.key) return userList;

        return [...userList].sort((a, b) => {
            let aValue: any = a[sortConfig.key!];
            let bValue: any = b[sortConfig.key!];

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

    const getSortIcon = (key: keyof UserData) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="h-4 w-4 ml-1" />;
        }
        return sortConfig.direction === 'asc' ? (
            <ArrowUp className="h-4 w-4 ml-1" />
        ) : (
            <ArrowDown className="h-4 w-4 ml-1" />
        );
    };

    // Helper function to render cell content
    const renderCellContent = (user: UserData, columnKey: string) => {
        switch (columnKey) {
            case 'name':
                return (
                                                                <div className="flex items-center">
                                                <div>
                                                    <div className="font-medium text-foreground">{user.name}</div>
                                                </div>
                                            </div>
                );
            case 'role':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Role</span>
                        <div className="flex items-center">
                            <span className="">{user.role}</span>
                        </div>
                    </div>
                );
            case 'access':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Access</span>
                        <div className="flex items-center text-foreground">{user.access}</div>
                    </div>
                );
            case 'status':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Status</span>
                        <div className="flex items-center">
                            <span
                                className={`rounded-full px-2 py-1 text-xs font-medium ${
                                    user.status === 'Active'
                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                        : user.status === 'Away'
                                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                        : 'bg-muted text-muted-foreground border border-border'
                                }`}
                            >
                                {user.status}
                            </span>
                        </div>
                    </div>
                );
            case 'specialty':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Specialty</span>
                        <div className="flex items-center text-foreground">{user.specialty || '-'}</div>
                    </div>
                );
            case 'contact':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Contact</span>
                        <div className="flex items-center text-foreground">{user.contact || '-'}</div>
                    </div>
                );
            case 'timezone':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Timezone</span>
                        <div className="flex items-center text-foreground">{user.timezone || '-'}</div>
                    </div>
                );
            case 'email':
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-muted-foreground md:hidden">Email</span>
                        <div className="flex items-center text-foreground">{user.email}</div>
                    </div>
                );
            default:
                return <div className="text-foreground">-</div>;
        }
    };

    return (
        <div className="space-y-4 overflow-x-auto md:space-y-6">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Member Management</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Manage your members</p>
                </div>
                

            </div>

            {/* Action Buttons */}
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
                        setEditingUser(null);
                        setIsModalOpen(true);
                    }}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add Member
                </Button>
            </div>


            {/* User Filters */}
            <div className="rounded-lg border bg-muted p-3 md:p-4 dark:bg-slate-800/50">
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
                    <div className="flex-1">
                        <Input
                            type="text"
                            placeholder="Search members..."
                            className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                            value={filterCriteria.name}
                            onChange={(e) => handleFilterChange('name', e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Select value={filterCriteria.role} onValueChange={(value) => handleFilterChange('role', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Roles" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Designer">Designer</SelectItem>
                                <SelectItem value="Developer">Developer</SelectItem>
                                <SelectItem value="Manager">Manager</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={filterCriteria.access} onValueChange={(value) => handleFilterChange('access', value)}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="All Access Levels" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Access Levels</SelectItem>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Editor">Editor</SelectItem>
                                <SelectItem value="Viewer">Viewer</SelectItem>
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
                            {(Object.values(filterCriteria).some((value) => value !== '' && value !== 'all') || activeFilters.length > 0) && (
                                <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                                    {Object.values(filterCriteria).filter((value) => value !== '' && value !== 'all').length + activeFilters.length}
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

  {/* Group By Controls */}
            {(viewMode === 'list' || viewMode === 'grid') && (
                <div className="flex flex-wrap items-center gap-3 mt-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">Group by:</span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm">
                                    {groupBy === 'none' ? 'None' : groupBy === 'role' ? 'Role' : groupBy === 'access' ? 'Access Level' : 'Status'}
                                    <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuItem onClick={() => setGroupBy('none')}>
                                    None
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setGroupBy('role')}>
                                    Role
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setGroupBy('access')}>
                                    Access Level
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setGroupBy('status')}>
                                    Status
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Expand/Collapse All buttons - Only show when grouping is active */}
                    {groupBy !== 'none' && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={expandAllGroups}
                                className="text-xs"
                            >
                                Expand All
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={collapseAllGroups}
                                className="text-xs"
                            >
                                Collapse All
                            </Button>
                        </div>
                    )}
                </div>
            )}


            <Card className="shadow-sm">
                <CardContent className="p-0">
                    {(() => {
                        // Combine mock users and database members with unique IDs
                        const allMembers = [
                            ...users.map(user => ({ ...user, isFromDatabase: false })),
                            ...members.map(member => ({
                                id: `db_${member.id}`, // Prefix with 'db_' to make unique
                                name: member.name,
                                email: member.email,
                                role: member.role || 'Member',
                                access: member.access_level || 'Member',
                                status: member.status,
                                specialty: member.specialty || '',
                                contact: member.contact || '',
                                timezone: member.timezone || '',
                                photo: member.photo || '',
                                isFromDatabase: true,
                                originalId: member.id // Keep original ID for API calls
                            }))
                        ];
                        console.log('All members combined:', allMembers);
                        console.log('Mock users count:', users.length);
                        console.log('Database members count:', members.length);
                        
                        const groupedUsers = getGroupedUsers(allMembers);

                        // For list and grid views, apply grouping
                        if (groupBy === 'none') {
                            return viewMode === 'list' ? (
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
                                                            onClick={() => handleSort(column.key as keyof UserData)}
                                                        >
                                                            <div className="flex items-center">
                                                                {column.label}
                                                                {getSortIcon(column.key as keyof UserData)}
                                                            </div>
                                                        </th>
                                                    ))}
                                                <th className="p-4 text-left text-sm font-medium text-foreground whitespace-nowrap">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {getSortedUsers(allMembers).map((user) => (
                                                <tr key={user.id} className="border-b border-border hover:bg-muted transition-colors">
                                                    {availableColumns
                                                        .filter(col => visibleColumns.has(col.key))
                                                        .map((column) => (
                                                            <td key={column.key} className="p-4 align-top">
                                                                {renderCellContent(user, column.key)}
                                                            </td>
                                                        ))}
                                                    <td className="p-4 align-top">
                                                        <div className="flex items-center gap-1">
                                                            <Button variant="ghost" size="sm" onClick={() => {
                                                                if (user.isFromDatabase) {
                                                                    setEditingMember(user);
                                                                } else {
                                                                    handleEditUser(user);
                                                                }
                                                                setIsModalOpen(true);
                                                            }} className="h-8 px-2 text-foreground hover:bg-accent">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <Button variant="ghost" size="sm" onClick={() => handleEditPermissions(user)} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                                <Shield className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleActivateDeactivateUser(user.id)}
                                                                className="h-8 px-2 text-yellow-500 hover:bg-accent"
                                                            >
                                                                {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                            </Button>
                                                            <Button variant="ghost" size="sm" onClick={() => {
                                                                if (user.isFromDatabase) {
                                                                    if (confirm('Are you sure you want to delete this member?')) {
                                                                        handleDeleteMember(user.originalId!);
                                                                    }
                                                                } else {
                                                                    handleDeleteUser(user.id);
                                                                }
                                                            }} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                // Grid View
                                <div className="p-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {getSortedUsers(filteredUsers).map((user) => (
                                            <div key={user.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3 className="font-medium text-foreground">{user.name}</h3>
                                                        <p className="text-sm text-muted-foreground">{user.email}</p>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                                                            user.status === 'Active'
                                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                                : user.status === 'Away'
                                                                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                                                : 'bg-muted text-muted-foreground border border-border'
                                                        }`}
                                                    >
                                                        {user.status}
                                                    </span>
                                                </div>

                                                <div className="space-y-2 mb-4">
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Role:</span>
                                                        <span className="font-medium">{user.role}</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Access:</span>
                                                        <span className="font-medium">{user.access}</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-muted-foreground">Specialty:</span>
                                                        <span className="font-medium">{user.specialty || '-'}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between pt-3 border-t border-border">
                                                    <div className="flex space-x-1">
                                                        <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleEditPermissions(user)} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                            <Shield className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <div className="flex space-x-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleActivateDeactivateUser(user.id)}
                                                            className="h-8 px-2 text-yellow-500 hover:bg-accent"
                                                        >
                                                            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        // Grouped view
                        return (
                            <div className="space-y-6">
                                {Object.entries(groupedUsers).map(([groupName, groupUsers]) => (
                                    groupUsers.length > 0 && (
                                        <div key={groupName} className="space-y-4">
                                            <div
                                                className="flex items-center justify-between cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                                                onClick={() => toggleGroup(groupName)}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {collapsedGroups.has(groupName) ? (
                                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                    ) : (
                                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                    )}
                                                    <h3 className="text-lg font-semibold text-foreground">{groupName}</h3>
                                                </div>
                                                <Badge variant="secondary" className="text-sm">
                                                    {groupUsers.length} {groupUsers.length === 1 ? 'user' : 'users'}
                                                </Badge>
                                            </div>
                                            {!collapsedGroups.has(groupName) && (
                                                <div className="pl-6">
                                                    {viewMode === 'list' ? (
                                                        // Grouped List View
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
                                                                                    onClick={() => handleSort(column.key as keyof UserData)}
                                                                                >
                                                                                    <div className="flex items-center">
                                                                                        {column.label}
                                                                                        {getSortIcon(column.key as keyof UserData)}
                                                                                    </div>
                                                                                </th>
                                                                            ))}
                                                                        <th className="p-4 text-left text-sm font-medium text-foreground whitespace-nowrap">
                                                                            Actions
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {getSortedUsers(groupUsers).map((user) => (
                                                                        <tr key={user.id} className="border-b border-border hover:bg-muted transition-colors">
                                                                            {availableColumns
                                                                                .filter(col => visibleColumns.has(col.key))
                                                                                .map((column) => (
                                                                                    <td key={column.key} className="p-4 align-top">
                                                                                        {renderCellContent(user, column.key)}
                                                                                    </td>
                                                                                ))}
                                                                            <td className="p-4 align-top">
                                                                                <div className="flex items-center gap-1">
                                                                                    <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                                                        <Edit className="h-4 w-4" />
                                                                                    </Button>
                                                                                    <Button variant="ghost" size="sm" onClick={() => handleEditPermissions(user)} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                                                        <Shield className="h-4 w-4" />
                                                                                    </Button>
                                                                                    <Button
                                                                                        variant="ghost"
                                                                                        size="sm"
                                                                                        onClick={() => handleActivateDeactivateUser(user.id)}
                                                                                        className="h-8 px-2 text-yellow-500 hover:bg-accent"
                                                                                    >
                                                                                        {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                                                    </Button>
                                                                                    <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                                                        <Trash2 className="h-4 w-4" />
                                                                                    </Button>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    ) : (
                                                        // Grouped Grid View
                                                        <div className="p-4">
                                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                                                {getSortedUsers(groupUsers).map((user) => (
                                                                    <div key={user.id} className="rounded-lg border border-border bg-card p-4 hover:shadow-md transition-shadow">
                                                                        <div className="flex items-start justify-between mb-3">
                                                                            <div>
                                                                                <h3 className="font-medium text-foreground">{user.name}</h3>
                                                                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                                                            </div>
                                                                            <span
                                                                                className={`rounded-full px-2 py-1 text-xs font-medium ${
                                                                                    user.status === 'Active'
                                                                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                                                        : user.status === 'Away'
                                                                                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                                                                        : 'bg-muted text-muted-foreground border border-border'
                                                                                }`}
                                                                            >
                                                                                {user.status}
                                                                            </span>
                                                                        </div>

                                                                        <div className="space-y-2 mb-4">
                                                                            <div className="flex justify-between text-sm">
                                                                                <span className="text-muted-foreground">Role:</span>
                                                                                <span className="font-medium">{user.role}</span>
                                                                            </div>
                                                                            <div className="flex justify-between text-sm">
                                                                                <span className="text-muted-foreground">Access:</span>
                                                                                <span className="font-medium">{user.access}</span>
                                                                            </div>
                                                                            <div className="flex justify-between text-sm">
                                                                                <span className="text-muted-foreground">Specialty:</span>
                                                                                <span className="font-medium">{user.specialty || '-'}</span>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex items-center justify-between pt-3 border-t border-border">
                                                                            <div className="flex space-x-1">
                                                                                <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)} className="h-8 px-2 text-foreground hover:bg-accent">
                                                                                    <Edit className="h-4 w-4" />
                                                                                </Button>
                                                                                <Button variant="ghost" size="sm" onClick={() => handleEditPermissions(user)} className="h-8 px-2 text-blue-500 hover:bg-accent">
                                                                                    <Shield className="h-4 w-4" />
                                                                                </Button>
                                                                            </div>
                                                                            <div className="flex space-x-1">
                                                                                <Button
                                                                                    variant="ghost"
                                                                                    size="sm"
                                                                                    onClick={() => handleActivateDeactivateUser(user.id)}
                                                                                    className="h-8 px-2 text-yellow-500 hover:bg-accent"
                                                                                >
                                                                                    {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                                                </Button>
                                                                                <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)} className="h-8 px-2 text-red-500 hover:bg-accent">
                                                                                    <Trash2 className="h-4 w-4" />
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )
                                ))}
                            </div>
                        );
                    })()}
                </CardContent>
            </Card>

            {/* Add/Edit User Modal */}
            <Modal isOpen={isModalOpen} onClose={() => {
                setIsModalOpen(false);
                setEditingUser(null);
                setEditingMember(null);
            }} title={editingUser || editingMember ? 'Edit Member' : 'Add Member'}>
                <form
                    onSubmit={async (e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget as HTMLFormElement);
                        let photoUrl = editingUser?.photo || editingMember?.photo || '';
                        const fileInput = (e.currentTarget as HTMLFormElement).elements.namedItem('photo') as HTMLInputElement;
                        if (fileInput && fileInput.files && fileInput.files[0]) {
                            photoUrl = URL.createObjectURL(fileInput.files[0]);
                        }
                        
                        const timezoneValue = formData.get('timezone');
                        const statusValue = formData.get('status');
                        console.log('Form timezone value:', timezoneValue, 'Type:', typeof timezoneValue);
                        console.log('Form status value:', statusValue, 'Type:', typeof statusValue);
                        
                        const userData = {
                            name: formData.get('name') as string,
                            email: formData.get('email') as string,
                            role: formData.get('role') as string,
                            access: formData.get('access') as string,
                            status: formData.get('status') as string,
                            contact: formData.get('contact') as string,
                            specialty: formData.get('specialty') as string,
                            timezone: timezoneValue ? String(timezoneValue) : '',
                            photo: photoUrl,
                        };
                        
                        if (editingUser) {
                            handleUpdateUser(userData);
                            setEditingUser(null);
                        } else if (editingMember) {
                            // Update member in database
                            await handleUpdateMember(userData);
                            setEditingMember(null);
                        } else {
                            // Create member in database
                            await handleCreateMember(userData);
                        }
                        setIsModalOpen(false);
                    }}
                    className="space-y-4"
                    encType="multipart/form-data"
                >


                    {/* Simple Profile Picture Upload */}
                    <div>
                        <label htmlFor="photo" className="mb-1 block text-sm font-medium text-foreground">
                            Profile Picture
                        </label>
                        <input
                            id="photo"
                            name="photo"
                            type="file"
                            accept="image/*"
                            className="flex h-10 w-full rounded-md border border-input px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>

                    <div>
                        <label htmlFor="name" className="mb-1 block text-sm font-medium text-foreground">
                            Name
                        </label>
                        <Input id="name" name="name" type="text" defaultValue={editingUser?.name || editingMember?.name} required />
                    </div>
                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-medium text-foreground">
                            Email
                        </label>
                        <Input id="email" name="email" type="email" defaultValue={editingUser?.email || editingMember?.email} required />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="role" className="mb-1 block text-sm font-medium text-foreground">
                                Role
                            </label>
                            <Select name="role" defaultValue={editingUser?.role || editingMember?.role}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                    <SelectItem value="Manager">Manager</SelectItem>
                                    <SelectItem value="Designer">Designer</SelectItem>
                                    <SelectItem value="Developer">Developer</SelectItem>
                                    <SelectItem value="Subcontractor">Subcontractor</SelectItem>
                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label htmlFor="access" className="mb-1 block text-sm font-medium text-foreground">
                                Access Level
                            </label>
                            <Select name="access" defaultValue={editingUser?.access || editingMember?.access}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select access level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Admin">Admin</SelectItem>
                                    <SelectItem value="Editor">Editor</SelectItem>
                                    <SelectItem value="Viewer">Viewer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="status" className="mb-1 block text-sm font-medium text-foreground">
                                Status
                            </label>
                            <Select name="status" defaultValue={editingUser?.status || editingMember?.status}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Active">Active</SelectItem>
                                    <SelectItem value="Inactive">Inactive</SelectItem>
                                    <SelectItem value="Away">Away</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label htmlFor="timezone" className="mb-1 block text-sm font-medium text-foreground">
                                Timezone
                            </label>
                            <TimezoneSelect defaultValue={editingUser?.timezone || editingMember?.timezone} />
                        </div>
                    </div>

                    {/* Full width Contact input */}
                    <div>
                        <label htmlFor="contact" className="mb-1 block text-sm font-medium text-foreground">
                            Contact
                        </label>
                        <Input id="contact" name="contact" type="text" defaultValue={editingUser?.contact || editingMember?.contact} />
                    </div>

                    {/* Full width Specialty input */}
                    <div>
                        <label htmlFor="specialty" className="mb-1 block text-sm font-medium text-foreground">
                            Specialty
                        </label>
                        <Input id="specialty" name="specialty" type="text" defaultValue={editingUser?.specialty || editingMember?.specialty} placeholder="e.g., Project Management, Interior Design, Software Development" />
                    </div>

                    <div className="flex flex-col gap-2 pt-4 sm:flex-row sm:justify-end sm:gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto">
                            Cancel
                        </Button>
                        <Button type="submit" className="w-full sm:w-auto">
                            {editingUser || editingMember ? 'Update' : 'Add'} Member
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Permissions Modal */}
            <Modal isOpen={isPermissionModalOpen} onClose={() => setIsPermissionModalOpen(false)} title="Edit Permissions">
                <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                        Configure permissions for <strong>{editingUser?.name}</strong>
                    </div>
                    <div className="space-y-4">
                        {editingUser?.permissions &&
                            Object.entries(editingUser.permissions).map(([module, permissions]) => (
                                <div key={module} className="space-y-2">
                                    <h3 className="font-medium text-foreground capitalize">{module}</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(permissions).map(([permission, value]) => (
                                            <label key={permission} className="flex items-center space-x-2">
                                                <input
                                                    type="checkbox"
                                                    checked={value}
                                                    onChange={(e) => {
                                                        const currentModulePermissions = editingUser.permissions?.[module] || { view: false, edit: false, delete: false, assign: false, export: false };
                                                        const updatedPermissions = {
                                                            ...(editingUser.permissions || {}),
                                                            [module]: {
                                                                ...currentModulePermissions,
                                                                [permission]: e.target.checked,
                                                            },
                                                        };
                                                        handleUpdatePermissions(updatedPermissions);
                                                    }}
                                                    className="rounded border-gray-300"
                                                />
                                                <span className="text-sm text-foreground capitalize">{permission}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                    </div>
                    <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setIsPermissionModalOpen(false)}>
                            Close
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Column Management Modal */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Manage Table Columns</DialogTitle>
                        <DialogDescription>
                            Select which columns to display in the user list table.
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
                            Create complex filter conditions to find specific team members.
                        </DialogDescription>
                    </DialogHeader>
                    <ClickUpFilterModalContent
                        users={users}
                        activeFilters={activeFilters}
                        setActiveFilters={setActiveFilters}
                        onClose={() => setShowFilterModal(false)}
                    />
                </DialogContent>
            </Dialog>


        </div>
    );
};

// Breadcrumbs for navigation
const breadcrumbs: Array<{ title: string; href: string }> = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Users', href: '/users' },
];

export { UserList };

import { Bath, ChefHat, Home, LayoutTemplate, Plus, Filter } from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { type BreadcrumbItem } from '@/types';

// WorkflowTemplate interface
export interface WorkflowTemplate {
    id: number;
    name: string;
    icon: React.ElementType;
    description: string;
    steps: {
        id: number;
        name: string;
        status: 'required' | 'optional' | 'recommended';
    }[];
}

// Custom workflow templates for renovation types
export const workflowTemplates: WorkflowTemplate[] = [
    {
        id: 1,
        name: 'Bathroom Renovation',
        icon: Bath,
        description: 'Standard workflow for bathroom renovation projects',
        steps: [
            { id: 1, name: 'Initial Consultation', status: 'required' },
            { id: 2, name: 'Site Measurement', status: 'required' },
            { id: 3, name: 'Design Concept', status: 'required' },
            { id: 4, name: 'Material Selection', status: 'required' },
            { id: 5, name: '3D Rendering', status: 'optional' },
            { id: 6, name: 'Quote Preparation', status: 'required' },
            { id: 7, name: 'Client Approval', status: 'required' },
            { id: 8, name: 'Demolition', status: 'required' },
            { id: 9, name: 'Plumbing Rough-in', status: 'required' },
            { id: 10, name: 'Electrical Rough-in', status: 'required' },
            { id: 11, name: 'Waterproofing', status: 'required' },
            { id: 12, name: 'Tiling', status: 'required' },
            { id: 13, name: 'Fixture Installation', status: 'required' },
            { id: 14, name: 'Final Inspection', status: 'required' },
            { id: 15, name: 'Handover', status: 'required' },
        ],
    },
    {
        id: 2,
        name: 'Kitchen Renovation',
        icon: ChefHat,
        description: 'Comprehensive workflow for kitchen remodeling',
        steps: [
            { id: 1, name: 'Initial Consultation', status: 'required' },
            { id: 2, name: 'Site Measurement', status: 'required' },
            { id: 3, name: 'Design Concept', status: 'required' },
            { id: 4, name: 'Material Selection', status: 'required' },
            { id: 5, name: 'Appliance Selection', status: 'required' },
            { id: 6, name: '3D Rendering', status: 'recommended' },
            { id: 7, name: 'Quote Preparation', status: 'required' },
            { id: 8, name: 'Client Approval', status: 'required' },
            { id: 9, name: 'Demolition', status: 'required' },
            { id: 10, name: 'Plumbing Rough-in', status: 'required' },
            { id: 11, name: 'Electrical Rough-in', status: 'required' },
            { id: 12, name: 'Cabinet Installation', status: 'required' },
            { id: 13, name: 'Countertop Installation', status: 'required' },
            { id: 14, name: 'Backsplash Installation', status: 'required' },
            { id: 15, name: 'Appliance Installation', status: 'required' },
            { id: 16, name: 'Final Inspection', status: 'required' },
            { id: 17, name: 'Handover', status: 'required' },
        ],
    },
    {
        id: 3,
        name: 'Full Home Renovation',
        icon: Home,
        description: 'Complete workflow for whole house renovations',
        steps: [
            { id: 1, name: 'Initial Consultation', status: 'required' },
            { id: 2, name: 'Site Assessment', status: 'required' },
            { id: 3, name: 'Architectural Planning', status: 'required' },
            { id: 4, name: 'Design Development', status: 'required' },
            { id: 5, name: 'Material Selection', status: 'required' },
            { id: 6, name: '3D Visualization', status: 'recommended' },
            { id: 7, name: 'Quote Preparation', status: 'required' },
            { id: 8, name: 'Permit Application', status: 'required' },
            { id: 9, name: 'Client Approval', status: 'required' },
            { id: 10, name: 'Demolition', status: 'required' },
            { id: 11, name: 'Structural Work', status: 'required' },
            { id: 12, name: 'Plumbing Rough-in', status: 'required' },
            { id: 13, name: 'Electrical Rough-in', status: 'required' },
            { id: 14, name: 'HVAC Installation', status: 'required' },
            { id: 15, name: 'Insulation', status: 'required' },
            { id: 16, name: 'Drywall', status: 'required' },
            { id: 17, name: 'Flooring', status: 'required' },
            { id: 18, name: 'Kitchen Installation', status: 'required' },
            { id: 19, name: 'Bathroom Installation', status: 'required' },
            { id: 20, name: 'Painting', status: 'required' },
            { id: 21, name: 'Fixtures & Finishing', status: 'required' },
            { id: 22, name: 'Final Inspection', status: 'required' },
            { id: 23, name: 'Handover', status: 'required' },
        ],
    },
    {
        id: 4,
        name: 'Custom Workflow',
        icon: LayoutTemplate,
        description: 'Create a custom workflow for specialized projects',
        steps: [],
    },
];

// For displaying workflow templates in a modal
export const WorkflowTemplateModal = ({
    isOpen,
    onClose,
    templates,
    selectedTemplate,
    setSelectedTemplate,
    onApply,
}: {
    isOpen: boolean;
    onClose: () => void;
    templates: WorkflowTemplate[];
    selectedTemplate: number | null;
    setSelectedTemplate: (id: number) => void;
    onApply: () => void;
}) => {
    if (!isOpen) return null;

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
            <div className="max-h-[90vh] w-11/12 max-w-4xl overflow-y-auto rounded-lg bg-card p-6 shadow-lg md:w-3/4">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-foreground dark:text-[rgb(43,127,255)]">Project Workflow Templates</h2>
                    <button className="rounded-full p-2 hover:bg-accent" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {templates.map((template) => (
                        <div
                            key={template.id}
                            className={`cursor-pointer rounded-lg border p-5 transition-all hover:shadow-md ${
                                selectedTemplate === template.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'hover:border-border'
                            }`}
                            onClick={() => setSelectedTemplate(template.id)}
                        >
                            <div className="mb-3 flex items-center space-x-3">
                                <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
                                    <template.icon className="h-5 w-5 text-blue-600" />
                                </div>
                                <h3 className="font-medium text-foreground">{template.name}</h3>
                            </div>
                            <p className="mb-3 text-sm text-muted-foreground">{template.description}</p>
                            {template.steps.length > 0 && <p className="text-xs text-muted-foreground">{template.steps.length} workflow steps</p>}
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex justify-end space-x-4">
                    <button
                        className="rounded-md border border-border bg-background px-5 py-2 text-sm font-medium text-foreground hover:bg-accent"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!selectedTemplate}
                        onClick={() => {
                            onApply();
                            onClose();
                        }}
                    >
                        Apply Template
                    </button>
                </div>
            </div>
        </div>
    );
};

// Project Settings Modal
export const ProjectSettingsModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    if (!isOpen) return null;

    return (
        <div className="bg-opacity-50 fixed inset-0 z-50 flex items-center justify-center bg-black">
            <div className="max-h-[90vh] w-11/12 max-w-3xl overflow-y-auto rounded-lg bg-card p-6 shadow-lg md:w-3/4">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-foreground dark:text-[rgb(43,127,255)]">Project Settings</h2>
                    <button className="rounded-full p-2 hover:bg-accent" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="mb-8">
                    <h3 className="mb-4 text-lg font-medium">General Settings</h3>
                    <div className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-foreground">Project Visibility</label>
                            <select className="block w-full rounded-md border border-border bg-background px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none text-foreground">
                                <option value="public">Public - Visible to all team members</option>
                                <option value="private">Private - Visible only to selected members</option>
                                <option value="client">Client Visible - Include client access</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-foreground">Project Status</label>
                            <select className="block w-full rounded-md border border-border bg-background px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none text-foreground">
                                <option value="planning">Planning</option>
                                <option value="in-progress">In Progress</option>
                                <option value="on-hold">On Hold</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium text-foreground">Project Priority</label>
                            <select className="block w-full rounded-md border border-border bg-background px-4 py-2 shadow-sm focus:border-blue-500 focus:outline-none text-foreground">
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="mb-4 text-lg font-medium">Notification Settings</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                                <h4 className="font-medium text-foreground">Email Notifications</h4>
                                <p className="text-sm text-muted-foreground">Receive updates about this project via email</p>
                            </div>
                            <label className="relative inline-flex cursor-pointer items-center">
                                <input type="checkbox" className="peer sr-only" defaultChecked />
                                <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                                <h4 className="font-medium text-foreground">Task Reminders</h4>
                                <p className="text-sm text-muted-foreground">Get reminders about upcoming and overdue tasks</p>
                            </div>
                            <label className="relative inline-flex cursor-pointer items-center">
                                <input type="checkbox" className="peer sr-only" defaultChecked />
                                <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                                <h4 className="font-medium">Client Updates</h4>
                                <p className="text-sm text-gray-500">Notify client about project status changes</p>
                            </div>
                            <label className="relative inline-flex cursor-pointer items-center">
                                <input type="checkbox" className="peer sr-only" />
                                <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end space-x-4">
                    <button
                        className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700" onClick={onClose}>
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

// Project filters component
export const ProjectFilters = ({
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    searchQuery,
    setSearchQuery,
    onColumnClick,
    onFilterClick,
    customColumns = [],
    onAddColumn,
    onToggleColumn,
    visibleColumns = [],
    viewMode = 'list',
    customStatuses = [],
}: {
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    typeFilter: string;
    setTypeFilter: (value: string) => void;
    searchQuery: string;
    setSearchQuery: (value: string) => void;
    onColumnClick?: () => void;
    onFilterClick?: () => void;
    customColumns?: string[];
    onAddColumn?: (columnName: string) => void;
    onToggleColumn?: (columnName: string, isVisible: boolean) => void;
    visibleColumns?: string[];
    viewMode?: 'list' | 'grid' | 'kanban' | 'calendar' | 'gantt';
    customStatuses?: string[];
}) => {
    const [columnSearch, setColumnSearch] = useState('');
    const [showColumnDropdown, setShowColumnDropdown] = useState(false);

    // Get custom fields from localStorage
    const [projectCustomFields, setProjectCustomFields] = useState<Array<{ label: string; value: string; projectId: number; projectTitle: string }>>([]);

    useEffect(() => {
        const loadCustomFields = () => {
            const storedCustomFields = localStorage.getItem('projectCustomFields');
            if (storedCustomFields) {
                try {
                    const customFields = JSON.parse(storedCustomFields);
                    setProjectCustomFields(customFields);
                } catch (error) {
                    console.error('Error parsing project custom fields:', error);
                }
            }
        };

        // Load initially
        loadCustomFields();

        // Listen for custom events (for same-tab updates)
        const handleCustomFieldsUpdate = () => {
            loadCustomFields();
        };

        window.addEventListener('customFieldsUpdated', handleCustomFieldsUpdate);

        return () => {
            window.removeEventListener('customFieldsUpdated', handleCustomFieldsUpdate);
        };
    }, []);

    // All available column options including default table columns
    const allAvailableColumns = useMemo(() => {
        const defaultColumns = [
            // Default table columns (current headings except Actions)
            'Project',
            'Client',
            'Type',
            'Assignee',
            'Progress',
            'Priority',
            'Status',
            // Additional columns from projectData.tsx
            'Budget',
            'Team Size',
            'Due Date',
            'Start Date',
            'End Date',
            'Description',
            'Custom Requests',
            'Client Email',
            'Client Phone',
            'Client Address',
            'Tasks Count',
            'Completed Tasks',
            'Module Link',
            'Tags',
            'Relationships',
        ];
        
        // Get unique custom field labels
        const customFieldLabels = [...new Set(projectCustomFields.map(field => field.label))];
        
        // Combine and ensure uniqueness
        const allColumns = [...defaultColumns, ...customFieldLabels];
        const uniqueColumns = [...new Set(allColumns)];
        
        return uniqueColumns;
    }, [projectCustomFields]);

    const filteredColumns = allAvailableColumns.filter(col => 
        col.toLowerCase().includes(columnSearch.toLowerCase())
    );

    const handleToggleColumn = (columnName: string, isVisible: boolean) => {
        if (onToggleColumn) {
            onToggleColumn(columnName, isVisible);
        }
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Element;
            if (!target.closest('.column-dropdown')) {
                setShowColumnDropdown(false);
            }
        };

        if (showColumnDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showColumnDropdown]);

    return (
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-y-0 md:space-x-4">
            <div className="flex-1">
                <input
                    type="text"
                    placeholder="Search projects..."
                    className="w-full rounded-md border border-border bg-background px-4 py-2 text-foreground focus:border-blue-500 focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <div className="flex flex-wrap gap-3">
                <select
                    className="w-40 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                >
                    <option value="all">Stage</option>
                    <option value="open-projects-leads">Open Projects/Leads</option>
                    <option value="active-in-progress">Active/In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="archive">Archive</option>
                    {customStatuses.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>
                <select
                    className="w-40 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">Statuses</option>
                    <option value="To-Do">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="completed">Completed</option>
                    {customColumns.map((column) => (
                        <option key={column} value={column.toLowerCase()}>
                            {column}
                        </option>
                    ))}
                    {customStatuses.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>
                {viewMode === 'list' && (
                    <div className="relative column-dropdown">
                        <button
                            onClick={() => {
                                // Test: Add a sample custom field for testing
                                const testField = { label: 'Color', value: 'Blue', projectId: 0, projectTitle: 'Global' };
                                const existingFields = JSON.parse(localStorage.getItem('projectCustomFields') || '[]');
                                if (!existingFields.find((f: any) => f.label === 'Color')) {
                                    existingFields.push(testField);
                                    localStorage.setItem('projectCustomFields', JSON.stringify(existingFields));
                                    setProjectCustomFields(existingFields);
                                }
                                setShowColumnDropdown(!showColumnDropdown);
                            }}
                            className="w-32 flex items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground hover:bg-accent"
                        >
                            <Plus className="h-4 w-4" />
                            Column
                        </button>
                        {showColumnDropdown && (
                            <div className="absolute top-full left-0 mt-1 w-64 bg-card border border-border rounded-md shadow-lg z-50">
                                <div className="p-2 border-b border-border">
                                    <input
                                        type="text"
                                        placeholder="Search columns..."
                                        className="w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:border-blue-500 focus:outline-none"
                                        value={columnSearch}
                                        onChange={(e) => setColumnSearch(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <div className="max-h-48 overflow-y-auto">
                                    {filteredColumns.length > 0 ? (
                                        filteredColumns.map((column) => {
                                            const isVisible = visibleColumns.includes(column);
                                            return (
                                                <label
                                                    key={column}
                                                    className="flex items-center px-3 py-2 text-sm text-foreground hover:bg-accent cursor-pointer"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isVisible}
                                                        onChange={(e) => handleToggleColumn(column, e.target.checked)}
                                                        className="mr-2 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                    {column}
                                                </label>
                                            );
                                        })
                                    ) : (
                                        <div className="px-3 py-2 text-sm text-muted-foreground">
                                            No columns found
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
                <button
                    onClick={onFilterClick}
                    className="w-32 flex items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground hover:bg-accent"
                >
                    <Filter className="h-4 w-4" />
                    Filter
                </button>
            </div>
        </div>
    );
};

// Generate breadcrumbs for workflow templates
export const generateWorkflowBreadcrumbs = (templateId?: number): BreadcrumbItem[] => {
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Projects', href: '/projects' }];

    if (templateId) {
        const template = workflowTemplates.find((t) => t.id === templateId);
        if (template) {
            breadcrumbs.push({
                title: template.name,
                href: `/project/workflows/${templateId}`,
            });
        }
    }

    return breadcrumbs;
};

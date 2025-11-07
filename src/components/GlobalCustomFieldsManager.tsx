import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Settings, X, Trash2, AlertTriangle } from 'lucide-react';
import { customFieldsStore, CustomField } from '@/lib/customFieldsStore';

interface GlobalCustomFieldsManagerProps {
    onFieldsAdded?: (fields: CustomField[]) => void;
    children?: React.ReactNode;
}

export const GlobalCustomFieldsManager = ({ onFieldsAdded, children }: GlobalCustomFieldsManagerProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [newProjectField, setNewProjectField] = useState({ label: '', value: '' });
    const [newClientField, setNewClientField] = useState({ label: '', value: '' });
    const [tempProjectFields, setTempProjectFields] = useState<CustomField[]>([]);
    const [tempClientFields, setTempClientFields] = useState<CustomField[]>([]);
    const [activeTab, setActiveTab] = useState<'project' | 'client'>('project');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [fieldToDelete, setFieldToDelete] = useState<{ type: 'project' | 'client', label: string } | null>(null);

    const globalFields = customFieldsStore.getGlobalFields();

    const addTempProjectField = () => {
        if (newProjectField.label && newProjectField.value) {
            setTempProjectFields([...tempProjectFields, newProjectField]);
            setNewProjectField({ label: '', value: '' });
        }
    };

    const addTempClientField = () => {
        if (newClientField.label && newClientField.value) {
            setTempClientFields([...tempClientFields, newClientField]);
            setNewClientField({ label: '', value: '' });
        }
    };

    const removeTempProjectField = (index: number) => {
        setTempProjectFields(tempProjectFields.filter((_, i) => i !== index));
    };

    const removeTempClientField = (index: number) => {
        setTempClientFields(tempClientFields.filter((_, i) => i !== index));
    };

    const saveAllProjectFields = () => {
        if (tempProjectFields.length > 0) {
            customFieldsStore.addProjectFields(tempProjectFields);
            setTempProjectFields([]);
            onFieldsAdded?.(tempProjectFields);
        }
    };

    const saveAllClientFields = () => {
        if (tempClientFields.length > 0) {
            customFieldsStore.addClientFields(tempClientFields);
            setTempClientFields([]);
            onFieldsAdded?.(tempClientFields);
        }
    };

    const removeGlobalProjectField = (label: string) => {
        setFieldToDelete({ type: 'project', label });
        setShowDeleteConfirm(true);
    };

    const removeGlobalClientField = (label: string) => {
        setFieldToDelete({ type: 'client', label });
        setShowDeleteConfirm(true);
    };

    const confirmDelete = () => {
        if (fieldToDelete) {
            // Show immediate feedback
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="animate-spin h-6 w-6 text-blue-500 mr-4" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg></div>
                    <div>
                        <p class="font-bold">Deleting Custom Field...</p>
                        <p class="text-sm">Removing "${fieldToDelete.label}" from all projects...</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);

            // Perform the deletion
            if (fieldToDelete.type === 'project') {
                customFieldsStore.removeProjectField(fieldToDelete.label);
            } else {
                customFieldsStore.removeClientField(fieldToDelete.label);
            }
            
            setShowDeleteConfirm(false);
            setFieldToDelete(null);

            // Update notification to success after a short delay
            setTimeout(() => {
                notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Custom Field Deleted Successfully!</p>
                            <p class="text-sm">The "${fieldToDelete.label}" field has been removed from all projects and will no longer appear anywhere in the application.</p>
                        </div>
                    </div>
                `;
            }, 500);

            // Remove notification after 3 seconds
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setFieldToDelete(null);
    };

    const handleClose = () => {
        setTempProjectFields([]);
        setTempClientFields([]);
        setNewProjectField({ label: '', value: '' });
        setNewClientField({ label: '', value: '' });
        setIsOpen(false);
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    {children || (
                        <Button variant="outline" size="sm">
                            <Settings className="mr-2 h-4 w-4" />
                            Global Custom Fields
                        </Button>
                    )}
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Manage Global Custom Fields</DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                        {/* Tab Navigation */}
                        <div className="flex space-x-1 border-b">
                            <button
                                className={`px-4 py-2 text-sm font-medium ${
                                    activeTab === 'project' 
                                        ? 'border-b-2 border-blue-500 text-blue-600' 
                                        : 'text-gray-500 hover:text-gray-700'
                                }`}
                                onClick={() => setActiveTab('project')}
                            >
                                Project Fields ({globalFields.projectFields.length})
                            </button>
                            <button
                                className={`px-4 py-2 text-sm font-medium ${
                                    activeTab === 'client' 
                                        ? 'border-b-2 border-blue-500 text-blue-600' 
                                        : 'text-gray-500 hover:text-gray-700'
                                }`}
                                onClick={() => setActiveTab('client')}
                            >
                                Client Fields ({globalFields.clientFields.length})
                            </button>
                        </div>

                        {/* Project Fields Tab */}
                        {activeTab === 'project' && (
                            <div className="space-y-4">
                                {/* Add New Project Fields */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Add New Project Fields</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="project-field-label">Field Label</Label>
                                            <Input
                                                id="project-field-label"
                                                placeholder="e.g., Budget, Timeline, Special Requirements"
                                                value={newProjectField.label}
                                                onChange={(e) => setNewProjectField({ ...newProjectField, label: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="project-field-value">Field Value</Label>
                                            <Input
                                                id="project-field-value"
                                                placeholder="Enter the value for this field"
                                                value={newProjectField.value}
                                                onChange={(e) => setNewProjectField({ ...newProjectField, value: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <Button onClick={addTempProjectField} variant="outline" className="w-full">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add to List
                                    </Button>

                                    {/* Temporary Project Fields */}
                                    {tempProjectFields.length > 0 && (
                                        <div className="space-y-2">
                                            <Label>Fields to be added:</Label>
                                            <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                                                {tempProjectFields.map((field, index) => (
                                                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                                        <div className="flex-1">
                                                            <div className="text-sm font-medium">{field.label}</div>
                                                            <div className="text-xs text-muted-foreground">{field.value}</div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeTempProjectField(index)}
                                                            className="h-6 w-6 p-0"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                            <Button onClick={saveAllProjectFields} className="w-full">
                                                Save All Project Fields ({tempProjectFields.length})
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Existing Global Project Fields */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Existing Global Project Fields</h3>
                                    {globalFields.projectFields.length > 0 ? (
                                        <div className="space-y-2">
                                            {globalFields.projectFields.map((field, index) => (
                                                <div key={index} className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md border border-blue-200 dark:border-blue-800">
                                                    <div className="flex-1">
                                                        <div className="text-sm font-medium text-blue-700 dark:text-blue-300">{field.label}</div>
                                                        <div className="text-xs text-blue-600 dark:text-blue-400">{field.value}</div>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeGlobalProjectField(field.label)}
                                                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        title={`Remove ${field.label} field`}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No global project fields defined yet.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Client Fields Tab */}
                        {activeTab === 'client' && (
                            <div className="space-y-4">
                                {/* Add New Client Fields */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Add New Client Fields</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="client-field-label">Field Label</Label>
                                            <Input
                                                id="client-field-label"
                                                placeholder="e.g., Preferred Contact Method, Company, Notes"
                                                value={newClientField.label}
                                                onChange={(e) => setNewClientField({ ...newClientField, label: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="client-field-value">Field Value</Label>
                                            <Input
                                                id="client-field-value"
                                                placeholder="Enter the value for this field"
                                                value={newClientField.value}
                                                onChange={(e) => setNewClientField({ ...newClientField, value: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <Button onClick={addTempClientField} variant="outline" className="w-full">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add to List
                                    </Button>

                                    {/* Temporary Client Fields */}
                                    {tempClientFields.length > 0 && (
                                        <div className="space-y-2">
                                            <Label>Fields to be added:</Label>
                                            <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                                                {tempClientFields.map((field, index) => (
                                                    <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                                        <div className="flex-1">
                                                            <div className="text-sm font-medium">{field.label}</div>
                                                            <div className="text-xs text-muted-foreground">{field.value}</div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeTempClientField(index)}
                                                            className="h-6 w-6 p-0"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                            <Button onClick={saveAllClientFields} className="w-full">
                                                Save All Client Fields ({tempClientFields.length})
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Existing Global Client Fields */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Existing Global Client Fields</h3>
                                    {globalFields.clientFields.length > 0 ? (
                                        <div className="space-y-2">
                                            {globalFields.clientFields.map((field, index) => (
                                                <div key={index} className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 p-3 rounded-md border border-green-200 dark:border-green-800">
                                                    <div className="flex-1">
                                                        <div className="text-sm font-medium text-green-700 dark:text-green-300">{field.label}</div>
                                                        <div className="text-xs text-green-600 dark:text-green-400">{field.value}</div>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => removeGlobalClientField(field.label)}
                                                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        title={`Remove ${field.label} field`}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No global client fields defined yet.</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <DialogContent className="bg-card dark:bg-card">
                    <DialogHeader>
                        <DialogTitle className="flex items-center space-x-2">
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                            <span>Confirm Delete</span>
                        </DialogTitle>
                                            <DialogDescription>
                        Are you sure you want to remove the "{fieldToDelete?.label}" field? 
                        This action will remove this field from all projects and cannot be undone.
                        <br /><br />
                        <strong>Impact:</strong> This field will be permanently deleted from the global custom fields and will no longer appear in any project details or dashboard views.
                    </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={cancelDelete}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Field
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}; 
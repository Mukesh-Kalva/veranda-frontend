import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';

type FieldType = 'text' | 'number' | 'date' | 'dropdown' | 'currency';

interface CustomFieldsManagerProps {
    fields: Record<string, string>;
    onChange: (fields: Record<string, string>) => void;
}

export function CustomFieldsManager({ fields, onChange }: CustomFieldsManagerProps) {
    const [newFieldName, setNewFieldName] = useState('');
    const [newFieldType, setNewFieldType] = useState<FieldType>('text');
    const [newFieldValue, setNewFieldValue] = useState('');

    const handleAddField = () => {
        if (!newFieldName.trim()) return;

        // Create a new fields object with the new field
        const updatedFields = {
            ...fields,
            [newFieldName.trim()]: newFieldValue.trim(),
        };

        onChange(updatedFields);

        // Reset form
        setNewFieldName('');
        setNewFieldValue('');
    };

    const handleRemoveField = (fieldName: string) => {
        // Create a new object without the specified field
        const updatedFields = { ...fields };
        delete updatedFields[fieldName];
        onChange(updatedFields);
    };

    const handleUpdateFieldValue = (fieldName: string, value: string) => {
        onChange({
            ...fields,
            [fieldName]: value,
        });
    };

    return (
        <div className="space-y-4">
            {/* Existing custom fields */}
            <div className="space-y-3">
                {Object.entries(fields).map(([name, value]) => (
                    <div key={name} className="flex items-center gap-2">
                        <div className="w-1/3 font-medium text-gray-700">{name}</div>
                        <Input value={value} onChange={(e) => handleUpdateFieldValue(name, e.target.value)} className="flex-1" />
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveField(name)}
                            className="h-8 w-8 text-gray-500 hover:text-red-500"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>

            {/* Add new custom field */}
            <div className="flex gap-2">
                <Input placeholder="Field name" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)} className="w-1/3" />
                <Select value={newFieldType} onValueChange={(value) => setNewFieldType(value as FieldType)}>
                    <SelectTrigger className="w-1/4">
                        <SelectValue placeholder="Field type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="dropdown">Dropdown</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                    </SelectContent>
                </Select>
                <Input placeholder="Field value" value={newFieldValue} onChange={(e) => setNewFieldValue(e.target.value)} className="flex-1" />
                <Button onClick={handleAddField} disabled={!newFieldName.trim()}>
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                </Button>
            </div>
        </div>
    );
}

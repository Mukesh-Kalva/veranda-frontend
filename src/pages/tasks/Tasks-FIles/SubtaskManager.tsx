import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, Clock, GripVertical, Plus, X } from 'lucide-react';
import { useState } from 'react';

interface Subtask {
    id: number;
    title: string;
    completed: boolean;
    signedOff?: boolean;
    signedOffBy?: string;
    signedOffDate?: string;
    category?: string;
}

export interface SubtaskManagerProps {
    subtasks: Array<{
        id: number;
        title: string;
        completed: boolean;
        signedOff?: boolean;
        signedOffBy?: string;
        signedOffDate?: string;
        category?: string;
    }>;
    onChange: (subtasks: Array<{
        id: number;
        title: string;
        completed: boolean;
        signedOff?: boolean;
        signedOffBy?: string;
        signedOffDate?: string;
        category?: string;
    }>) => void;
    showSignOff?: boolean;
    currentUser?: string;
}

// Predefined categories for common construction tasks
const SUBTASK_CATEGORIES = [
    'Rough-in',
    'Inspection',
    'Waterproofing',
    'Electrical',
    'Plumbing',
    'Framing',
    'Drywall',
    'Painting',
    'Flooring',
    'Cabinetry',
    'Finishing',
    'Other',
];

export function SubtaskManager({ subtasks, onChange, showSignOff = false, currentUser = '' }: SubtaskManagerProps) {
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
    const [newSubtaskCategory, setNewSubtaskCategory] = useState<string>('Other');

    const handleAddSubtask = () => {
        if (!newSubtaskTitle.trim()) return;

        const newSubtask: Subtask = {
            id: Date.now(),
            title: newSubtaskTitle.trim(),
            completed: false,
            category: newSubtaskCategory,
        };

        onChange([...subtasks, newSubtask]);
        setNewSubtaskTitle('');
    };

    const handleRemoveSubtask = (id: number) => {
        onChange(subtasks.filter((subtask) => subtask.id !== id));
    };

    const handleToggleComplete = (id: number) => {
        onChange(subtasks.map((subtask) => (subtask.id === id ? { ...subtask, completed: !subtask.completed } : subtask)));
    };

    const handleUpdateTitle = (id: number, title: string) => {
        onChange(subtasks.map((subtask) => (subtask.id === id ? { ...subtask, title } : subtask)));
    };

    const handleSignOff = (id: number) => {
        const now = new Date();
        onChange(
            subtasks.map((subtask) =>
                subtask.id === id
                    ? {
                          ...subtask,
                          signedOff: true,
                          signedOffBy: currentUser,
                          signedOffDate: now.toISOString().split('T')[0],
                      }
                    : subtask,
            ),
        );
    };

    const handleUpdateCategory = (id: number, category: string) => {
        onChange(subtasks.map((subtask) => (subtask.id === id ? { ...subtask, category } : subtask)));
    };

    // Group subtasks by category
    const groupedSubtasks = subtasks.reduce(
        (acc, subtask) => {
            const category = subtask.category || 'Other';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(subtask);
            return acc;
        },
        {} as Record<string, Subtask[]>,
    );

    return (
        <div className="space-y-4">
            {Object.entries(groupedSubtasks).map(([category, tasks]) => (
                <div key={category} className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-700">{category}</h3>
                    <div className="space-y-2 pl-2">
                        {tasks.map((subtask) => (
                            <div key={subtask.id} className="flex items-center gap-2 rounded-md border bg-card p-2">
                                <div className="cursor-grab text-gray-400">
                                    <GripVertical className="h-4 w-4" />
                                </div>
                                <Checkbox checked={subtask.completed} onCheckedChange={() => handleToggleComplete(subtask.id)} />
                                <Input
                                    value={subtask.title}
                                    onChange={(e) => handleUpdateTitle(subtask.id, e.target.value)}
                                    className={`flex-1 ${subtask.completed ? 'text-gray-500 line-through' : ''}`}
                                />

                                {showSignOff &&
                                    (subtask.signedOff ? (
                                        <div className="flex items-center text-xs text-green-600">
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                            <span>Signed: {subtask.signedOffBy}</span>
                                        </div>
                                    ) : subtask.completed ? (
                                        <Button variant="outline" size="sm" onClick={() => handleSignOff(subtask.id)} className="text-xs">
                                            Sign Off
                                        </Button>
                                    ) : (
                                        <div className="flex items-center text-xs text-gray-400">
                                            <Clock className="mr-1 h-4 w-4" />
                                            <span>Pending</span>
                                        </div>
                                    ))}

                                <Select value={subtask.category || 'Other'} onValueChange={(value) => handleUpdateCategory(subtask.id, value)}>
                                    <SelectTrigger className="w-[120px]">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {SUBTASK_CATEGORIES.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleRemoveSubtask(subtask.id)}
                                    className="h-8 w-8 text-gray-500 hover:text-red-500"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            <div className="mt-4 flex gap-2">
                <Input
                    placeholder="Add a subtask..."
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            handleAddSubtask();
                        }
                    }}
                    className="flex-1"
                />

                <Select value={newSubtaskCategory} onValueChange={setNewSubtaskCategory}>
                    <SelectTrigger className="w-[120px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {SUBTASK_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category}>
                                {category}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Button onClick={handleAddSubtask} disabled={!newSubtaskTitle.trim()}>
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                </Button>
            </div>
        </div>
    );
}

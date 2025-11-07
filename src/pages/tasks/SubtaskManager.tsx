import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Task } from './types';

interface SubtaskManagerProps {
    task: Task;
    onUpdate: (task: Task) => void;
    users?: { id: string; name: string }[];
}

export const SubtaskManager = ({ task, onUpdate, users = [] }: SubtaskManagerProps) => {
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
    const [newSubtaskCategory, setNewSubtaskCategory] = useState('');
    const [customCategory, setCustomCategory] = useState('');
    const [error, setError] = useState('');
    const [showCustomCategory, setShowCustomCategory] = useState(false);

    // Extract all unique categories from existing subtasks
    const existingCategories = Array.from(new Set(task.subtasks.map((subtask) => subtask.category).filter(Boolean)));

    const handleAddSubtask = () => {
        if (!newSubtaskTitle.trim()) {
            setError('Subtask title cannot be empty');
            return;
        }

        const subtaskId = Math.max(0, ...task.subtasks.map((s) => s.id)) + 1;

        const category = showCustomCategory ? customCategory : newSubtaskCategory;

        const newSubtask = {
            id: subtaskId,
            title: newSubtaskTitle,
            completed: false,
            category: category || undefined,
        };

        const updatedTask = {
            ...task,
            subtasks: [...task.subtasks, newSubtask],
        };

        onUpdate(updatedTask);
        setNewSubtaskTitle('');
        setNewSubtaskCategory('');
        setCustomCategory('');
        setShowCustomCategory(false);
        setError('');
    };

    const handleDeleteSubtask = (subtaskId: number) => {
        const updatedTask = {
            ...task,
            subtasks: task.subtasks.filter((s) => s.id !== subtaskId),
        };

        onUpdate(updatedTask);
    };

    const handleToggleSubtask = (subtaskId: number, completed: boolean) => {
        const updatedTask = {
            ...task,
            subtasks: task.subtasks.map((s) => (s.id === subtaskId ? { ...s, completed } : s)),
        };

        onUpdate(updatedTask);
    };

    const handleSignOffSubtask = (subtaskId: number, userId: string) => {
        const user = users.find((u) => u.id === userId);

        if (!user) return;

        const updatedTask = {
            ...task,
            subtasks: task.subtasks.map((s) =>
                s.id === subtaskId
                    ? {
                          ...s,
                          signedOff: true,
                          signedOffBy: user.name,
                          signedOffDate: new Date().toISOString().split('T')[0],
                      }
                    : s,
            ),
        };

        onUpdate(updatedTask);
    };

    const handleRemoveSignOff = (subtaskId: number) => {
        const updatedTask = {
            ...task,
            subtasks: task.subtasks.map((s) =>
                s.id === subtaskId
                    ? {
                          ...s,
                          signedOff: false,
                          signedOffBy: undefined,
                          signedOffDate: undefined,
                      }
                    : s,
            ),
        };

        onUpdate(updatedTask);
    };

    const handleCategoryChange = (value: string) => {
        if (value === 'custom') {
            setShowCustomCategory(true);
            setNewSubtaskCategory('');
        } else {
            setShowCustomCategory(false);
            setNewSubtaskCategory(value);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Subtasks</h3>
                <Button variant="outline" size="sm" onClick={handleAddSubtask}>
                    <Plus className="mr-1 h-4 w-4" /> Add Subtask
                </Button>
            </div>

            <div className="space-y-2">
                {task.subtasks.length > 0 ? (
                    <div className="space-y-3">
                        {task.subtasks.map((subtask) => (
                            <div key={subtask.id} className="flex items-start justify-between rounded-md border p-3">
                                <div className="flex items-start gap-3">
                                    <Checkbox
                                        checked={subtask.completed}
                                        onCheckedChange={(checked) => handleToggleSubtask(subtask.id, checked === true)}
                                        className="mt-1"
                                    />
                                    <div>
                                        <p className={subtask.completed ? 'text-gray-500 line-through' : ''}>{subtask.title}</p>
                                        {subtask.category && (
                                            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                                                {subtask.category}
                                            </span>
                                        )}
                                        {subtask.signedOff && (
                                            <div className="mt-1 flex items-center gap-1 text-xs text-green-600">
                                                <Check className="h-3 w-3" />
                                                <span>
                                                    Signed off by {subtask.signedOffBy} on {subtask.signedOffDate}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {subtask.completed && !subtask.signedOff && users.length > 0 && (
                                        <Select onValueChange={(value) => handleSignOffSubtask(subtask.id, value)}>
                                            <SelectTrigger className="h-8 w-[130px]">
                                                <SelectValue placeholder="Sign off" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {users.map((user) => (
                                                    <SelectItem key={user.id} value={user.id}>
                                                        {user.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}

                                    {subtask.signedOff && (
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveSignOff(subtask.id)} className="h-8 w-8">
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}

                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteSubtask(subtask.id)} className="h-8 w-8">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-md border border-dashed p-6 text-center text-gray-500">
                        <p>No subtasks yet. Add your first subtask to track progress.</p>
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="subtaskTitle" className="text-sm font-medium">
                            Subtask Title
                        </Label>
                        <Input
                            id="subtaskTitle"
                            value={newSubtaskTitle}
                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            placeholder="Enter subtask title"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subtaskCategory" className="text-sm font-medium">
                            Category (Optional)
                        </Label>
                        <Select value={newSubtaskCategory} onValueChange={handleCategoryChange}>
                            <SelectTrigger id="subtaskCategory">
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">None</SelectItem>
                                {existingCategories.map((category) => (
                                    <SelectItem key={category} value={category || ''}>
                                        {category}
                                    </SelectItem>
                                ))}
                                <SelectItem value="Preparation">Preparation</SelectItem>
                                <SelectItem value="Design">Design</SelectItem>
                                <SelectItem value="Implementation">Implementation</SelectItem>
                                <SelectItem value="Testing">Testing</SelectItem>
                                <SelectItem value="Documentation">Documentation</SelectItem>
                                <SelectItem value="Review">Review</SelectItem>
                                <SelectItem value="Inspection">Inspection</SelectItem>
                                <SelectItem value="Materials">Materials</SelectItem>
                                <SelectItem value="Installation">Installation</SelectItem>
                                <SelectItem value="custom">Add Custom Category</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {showCustomCategory && (
                    <div className="mt-2">
                        <Label htmlFor="customCategory" className="text-sm font-medium">
                            Custom Category
                        </Label>
                        <Input
                            id="customCategory"
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value)}
                            placeholder="Enter custom category"
                            className="mt-1"
                        />
                    </div>
                )}

                {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
        </div>
    );
};

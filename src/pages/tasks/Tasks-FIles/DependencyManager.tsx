import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, Clock, Link, X } from 'lucide-react';

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Completed Tasks' | 'Archive Tasks';
    project: string;
    assignees: string[];
    dependencies: Array<{ id: number; type: string; title: string; fromTaskId?: number; toTaskId?: number; critical?: boolean }>;
    subtasks: Array<{
        id: number;
        title: string;
        completed: boolean;
        signedOff?: boolean;
        signedOffBy?: string;
        signedOffDate?: string;
        category?: string;
    }>;
    customFields: Record<string, string>;
    tags: string[];
    comments: Array<{
        id: number;
        user: string;
        text: string;
        timestamp: string;
        mentions?: string[];
        attachments: string[];
    }>;
}

interface DependencyManagerProps {
    task: Task;
    allTasks: Task[];
    isOpen: boolean;
    onClose: () => void;
    onSave: (taskId: number, dependencies: Task['dependencies']) => void;
}

const dependencyTypes = [
    { value: 'Blocking', label: 'Blocking', icon: AlertTriangle, color: 'text-red-500' },
    { value: 'Waiting for', label: 'Waiting for', icon: Clock, color: 'text-orange-500' },
    { value: 'Related', label: 'Related', icon: Link, color: 'text-blue-500' },
];

export function DependencyManager({ task, allTasks, isOpen, onClose, onSave }: DependencyManagerProps) {
    const [dependencies, setDependencies] = useState<Task['dependencies']>(task.dependencies);
    const [newDependency, setNewDependency] = useState({
        fromTaskId: '',
        type: 'Blocking',
        critical: false
    });

    useEffect(() => {
        setDependencies(task.dependencies);
    }, [task]);

    const availableTasks = allTasks.filter(t => 
        t.id !== task.id && 
        !dependencies.some(dep => dep.fromTaskId === t.id)
    );

    const addDependency = () => {
        if (!newDependency.fromTaskId) return;

        const fromTask = allTasks.find(t => t.id === parseInt(newDependency.fromTaskId));
        if (!fromTask) return;

        const newDep = {
            id: Date.now(),
            type: newDependency.type,
            title: fromTask.title,
            fromTaskId: fromTask.id,
            toTaskId: task.id,
            critical: newDependency.critical
        };

        setDependencies([...dependencies, newDep]);
        setNewDependency({
            fromTaskId: '',
            type: 'Blocking',
            critical: false
        });
    };

    const removeDependency = (dependencyId: number) => {
        setDependencies(dependencies.filter(dep => dep.id !== dependencyId));
    };

    const handleSave = () => {
        onSave(task.id, dependencies);
        onClose();
    };

    const getDependencyIcon = (type: string) => {
        const depType = dependencyTypes.find(dt => dt.value === type);
        if (!depType) return <Link className="h-4 w-4" />;
        const Icon = depType.icon;
        return <Icon className={`h-4 w-4 ${depType.color}`} />;
    };

    const getDependencyColor = (type: string) => {
        const depType = dependencyTypes.find(dt => dt.value === type);
        return depType?.color || 'text-gray-500';
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Manage Dependencies</DialogTitle>
                    <DialogDescription>
                        Configure dependencies for "{task.title}". Dependencies show the relationships between tasks.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Current Dependencies */}
                    <div>
                        <Label className="text-sm font-medium">Current Dependencies</Label>
                        <div className="mt-2 space-y-2">
                            {dependencies.length === 0 ? (
                                <div className="text-sm text-muted-foreground py-4 text-center">
                                    No dependencies configured
                                </div>
                            ) : (
                                dependencies.map(dep => {
                                    const fromTask = allTasks.find(t => t.id === dep.fromTaskId);
                                    return (
                                        <div key={dep.id} className="flex items-center justify-between p-3 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {getDependencyIcon(dep.type)}
                                                <div>
                                                    <div className="font-medium text-sm">{dep.title}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {dep.type} • {fromTask?.project}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {dep.critical && (
                                                    <Badge variant="destructive" className="text-xs">Critical</Badge>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeDependency(dep.id)}
                                                    className="h-6 w-6 p-0"
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Add New Dependency */}
                    <div>
                        <Label className="text-sm font-medium">Add New Dependency</Label>
                        <div className="mt-2 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <Select
                                    value={newDependency.fromTaskId}
                                    onValueChange={(value) => setNewDependency(prev => ({ ...prev, fromTaskId: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select task" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableTasks.map(t => (
                                            <SelectItem key={t.id} value={t.id.toString()}>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{t.title}</span>
                                                    <span className="text-xs text-muted-foreground">{t.project}</span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={newDependency.type}
                                    onValueChange={(value) => setNewDependency(prev => ({ ...prev, type: value }))}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {dependencyTypes.map(type => (
                                            <SelectItem key={type.value} value={type.value}>
                                                <div className="flex items-center gap-2">
                                                    <type.icon className={`h-4 w-4 ${type.color}`} />
                                                    {type.label}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="critical"
                                        checked={newDependency.critical}
                                        onCheckedChange={(checked) => 
                                            setNewDependency(prev => ({ ...prev, critical: checked as boolean }))
                                        }
                                    />
                                    <Label htmlFor="critical" className="text-sm">Critical</Label>
                                </div>
                            </div>

                            <Button
                                onClick={addDependency}
                                disabled={!newDependency.fromTaskId}
                                className="w-full"
                            >
                                Add Dependency
                            </Button>
                        </div>
                    </div>

                    {/* Dependency Types Explanation */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                        <Label className="text-sm font-medium mb-3 block">Dependency Types</Label>
                        <div className="space-y-2 text-sm">
                            {dependencyTypes.map(type => (
                                <div key={type.value} className="flex items-center gap-2">
                                    <type.icon className={`h-4 w-4 ${type.color}`} />
                                    <span className="font-medium">{type.label}:</span>
                                    <span className="text-muted-foreground">
                                        {type.value === 'Blocking' && 'This task blocks the dependent task'}
                                        {type.value === 'Waiting for' && 'This task waits for the dependent task'}
                                        {type.value === 'Related' && 'This task is related to the dependent task'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave}>
                        Save Dependencies
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
} 
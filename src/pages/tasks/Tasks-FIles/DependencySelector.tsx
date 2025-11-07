import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CheckIcon, ChevronsUpDown, X } from 'lucide-react';
import { useState } from 'react';

interface Task {
    id: number;
    title: string;
}

interface DependencyType {
    value: string;
    label: string;
}

const dependencyTypes: DependencyType[] = [
    { value: 'blocks', label: 'Blocks' },
    { value: 'blocked_by', label: 'Blocked By' },
    { value: 'relates_to', label: 'Relates To' },
    { value: 'duplicates', label: 'Duplicates' },
];

interface DependencySelectorProps {
    availableTasks: Task[];
    selectedDependencies: Array<{
        id: number;
        type: string;
        title: string;
    }>;
    onChange: (dependencies: Array<{ id: number; type: string; title: string }>) => void;
}

export function DependencySelector({ availableTasks, selectedDependencies, onChange }: DependencySelectorProps) {
    const [open, setOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [selectedType, setSelectedType] = useState<DependencyType>(dependencyTypes[0]);
    const [typeOpen, setTypeOpen] = useState(false);

    const handleAddDependency = () => {
        if (!selectedTask) return;

        const newDependency = {
            id: selectedTask.id,
            type: selectedType.value,
            title: selectedTask.title,
        };

        // Check if dependency already exists
        const exists = selectedDependencies.some((dep) => dep.id === selectedTask.id && dep.type === selectedType.value);

        if (!exists) {
            onChange([...selectedDependencies, newDependency]);
        }

        setSelectedTask(null);
    };

    const handleRemoveDependency = (id: number, type: string) => {
        onChange(selectedDependencies.filter((dep) => !(dep.id === id && dep.type === type)));
    };

    const filteredTasks = availableTasks.filter((task) => !selectedDependencies.some((dep) => dep.id === task.id));

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {selectedDependencies.map((dependency) => (
                    <Badge key={`${dependency.id}-${dependency.type}`} variant="secondary" className="px-2 py-1">
                        <span className="mr-1 text-xs text-gray-500">{dependency.type}:</span>
                        {dependency.title}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="ml-1 h-4 w-4 p-0 hover:bg-transparent"
                            onClick={() => handleRemoveDependency(dependency.id, dependency.type)}
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    </Badge>
                ))}
            </div>

            <div className="flex gap-2">
                <Popover open={typeOpen} onOpenChange={setTypeOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" aria-expanded={typeOpen} className="w-[130px] justify-between">
                            {selectedType.label}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[130px] p-0">
                        <Command>
                            <CommandList>
                                <CommandGroup>
                                    {dependencyTypes.map((type) => (
                                        <CommandItem
                                            key={type.value}
                                            onSelect={() => {
                                                setSelectedType(type);
                                                setTypeOpen(false);
                                            }}
                                            className="cursor-pointer"
                                        >
                                            <CheckIcon
                                                className={cn('mr-2 h-4 w-4', selectedType.value === type.value ? 'opacity-100' : 'opacity-0')}
                                            />
                                            {type.label}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" aria-expanded={open} className="w-[380px] justify-between">
                            {selectedTask ? selectedTask.title : 'Select task...'}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[370px] p-0">
                        <Command>
                            <CommandInput placeholder="Search tasks..." />
                            <CommandEmpty>No task found.</CommandEmpty>
                            <CommandList>
                                <CommandGroup>
                                    {filteredTasks.map((task) => (
                                        <CommandItem
                                            key={task.id}
                                            onSelect={() => {
                                                setSelectedTask(task);
                                                setOpen(false);
                                            }}
                                            className="cursor-pointer"
                                        >
                                            <CheckIcon className={cn('mr-2 h-4 w-4', selectedTask?.id === task.id ? 'opacity-100' : 'opacity-0')} />
                                            {task.title}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

                <Button onClick={handleAddDependency} disabled={!selectedTask} className="shrink-0">
                    Add
                </Button>
            </div>
        </div>
    );
}

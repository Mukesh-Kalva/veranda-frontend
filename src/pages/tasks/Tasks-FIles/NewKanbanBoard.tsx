import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock,
    Edit,
    MoreHorizontal,
    Plus,
    Trash,
    User,
    Tag,
    MessageSquare,
    Paperclip
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Task } from '../types';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

interface NewKanbanBoardProps {
    tasks: Task[];
    users: User[];
    onTaskClick: (task: Task) => void;
    onAddTask: (status: Task['status']) => void;
    onMoveTask: (taskId: number, newStatus: Task['status']) => void;
    onEditTask: (task: Task) => void;
    onDeleteTask: (taskId: number) => void;
    customStatuses?: string[];
}

// Priority indicator component matching dashboard style
const PriorityIndicator = ({ priority }: { priority: Task['priority'] }) => {
    const getColor = () => {
        switch (priority) {
            case 'Low':
                return 'bg-blue-500';
            case 'Medium':
                return 'bg-green-500';
            case 'High':
                return 'bg-yellow-500';
            case 'Urgent':
                return 'bg-red-500';
            default:
                return 'bg-gray-500';
        }
    };

    return (
        <div className={`h-3 w-3 rounded-full ${getColor()}`} title={priority} />
    );
};

// Status badge component
const StatusBadge = ({ status }: { status: Task['status'] }) => {
    const getStatusColor = () => {
        switch (status) {
            case 'Open Tasks':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
            case 'Active Tasks':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
            case 'Archive Tasks':
                return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300';
            case 'Completed Tasks':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
        }
    };

    return (
        <Badge className={cn('text-xs font-medium', getStatusColor())}>
            {status}
        </Badge>
    );
};

export function NewKanbanBoard({
    tasks,
    users,
    onTaskClick,
    onAddTask,
    onMoveTask,
    onEditTask,
    onDeleteTask,
    customStatuses
}: NewKanbanBoardProps) {
    const [draggedTask, setDraggedTask] = useState<Task | null>(null);
    const [taskStates, setTaskStates] = useState<Task[]>(tasks);
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

    // Update task states when props change
    useEffect(() => {
        setTaskStates(tasks);
    }, [tasks]);

    // Default statuses if custom ones aren't provided
    const columns = customStatuses || ['Open Tasks', 'Active Tasks', 'Completed Tasks', 'Archive Tasks'];

    // Column display names mapping
    const getColumnDisplayName = (status: string) => {
        switch (status) {
            case 'Open Tasks':
                return 'Open Tasks';
            case 'Active Tasks':
                return 'Active Tasks';
            case 'Archive Tasks':
                return 'Archive Tasks';
            case 'Completed Tasks':
                return 'Completed Tasks';
            default:
                return status;
        }
    };

    // Get tasks for each column
    const getColumnTasks = (columnId: string) => {
        return taskStates.filter((task) => task.status === columnId);
    };

    // Enhanced drag and drop handlers
    const handleDragStart = (e: React.DragEvent, task: Task) => {
        setDraggedTask(task);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', task.id.toString());
    };

    const handleDragOver = (e: React.DragEvent, column: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverColumn(column);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOverColumn(null);
    };

    const handleDrop = (e: React.DragEvent, targetColumn: string) => {
        e.preventDefault();
        setDragOverColumn(null);

        if (!draggedTask) return;

        // Update the task's status
        const updatedTasks = taskStates.map(task =>
            task.id === draggedTask.id
                ? { ...task, status: targetColumn as Task['status'] }
                : task
        );

        setTaskStates(updatedTasks);
        onMoveTask(draggedTask.id, targetColumn as Task['status']);
        setDraggedTask(null);
    };

    const handleDragEnd = () => {
        setDraggedTask(null);
        setDragOverColumn(null);
    };

    // Helper functions
    const findUser = (name: string) => {
        return users.find((user) => user.name === name);
    };

    const isOverdue = (task: Task) => {
        if (!task.dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(task.dueDate);
        return dueDate < today && task.status !== 'Completed Tasks';
    };

    const getTaskProgress = (task: Task) => {
        if (task.progress !== undefined) return task.progress;
        if (!task.subtasks || task.subtasks.length === 0) return 0;

        const completed = task.subtasks.filter((subtask) => subtask.completed).length;
        const total = task.subtasks.length;
        return Math.round((completed / total) * 100);
    };

    const parseTag = (tag: string) => {
        const [name, color = 'gray'] = tag.split(':');
        return { name, color };
    };

    const getTagColor = (color: string) => {
        const colorMap: Record<string, string> = {
            red: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800',
            blue: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800',
            green: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800',
            yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800',
            purple: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800',
            orange: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800',
            teal: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/20 dark:text-teal-300 dark:border-teal-800',
            gray: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
            indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800',
            pink: 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-800',
        };

        return colorMap[color] || colorMap.gray;
    };

    return (
        <div className="overflow-x-auto pb-4">
            {/* Dynamic flex layout for kanban columns */}
            <div className="flex gap-4 min-w-max">
                {columns.map((column) => {
                    const columnTasks = getColumnTasks(column);
                    const isDragOver = dragOverColumn === column;

                    return (
                        <div
                            key={column}
                            className={`flex flex-col w-full transition-all duration-200 ${
                                isDragOver ? 'rounded-lg p-2 bg-blue-50 dark:bg-white/10' : ''
                            }`}
                            onDragOver={(e) => handleDragOver(e, column)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, column)}
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-gray-500 md:text-base">
                                    {getColumnDisplayName(column)} ({columnTasks.length})
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="md:p-2"
                                    onClick={() => onAddTask(column as Task['status'])}
                                >
                                    <Plus className="h-4 w-4 md:h-5 md:w-5" />
                                </Button>
                            </div>
                            <div className={`flex flex-col space-y-2 min-h-[200px] transition-all duration-200 ${
                                isDragOver ? 'rounded-lg p-2 bg-blue-100 dark:bg-white/10' : ''
                            }`}>
                                {columnTasks.map((task) => {
                                    const progress = getTaskProgress(task);
                                    const isOverdueTask = isOverdue(task);

                                    return (
                                        <Card
                                            key={task.id}
                                            className={`shadow-sm transition-all duration-200 hover:shadow-md cursor-move ${
                                                draggedTask?.id === task.id ? 'opacity-50 scale-95' : ''
                                            } ${isOverdueTask ? 'border-red-300 bg-red-50/50 dark:border-red-600 dark:bg-red-900/10' : ''}`}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, task)}
                                            onDragEnd={handleDragEnd}
                                            onClick={(e) => {
                                                // Only navigate if not dragging
                                                if (!draggedTask) {
                                                    onTaskClick(task);
                                                }
                                            }}
                                        >
                                            <CardHeader className="p-3 pb-0 md:p-4 md:pb-0">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1 min-w-0">
                                                        <CardTitle className="line-clamp-2 text-sm md:text-base mb-1">
                                                            {task.title}
                                                        </CardTitle>
                                                        <CardDescription className="text-xs md:text-sm line-clamp-1">
                                                            {task.project}
                                                        </CardDescription>
                                                    </div>
                                                    <div className="flex items-center gap-1 ml-2">
                                                        <PriorityIndicator priority={task.priority} />
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                                                    <MoreHorizontal className="h-3 w-3" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onEditTask(task);
                                                                }}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onDeleteTask(task.id);
                                                                }} className="text-red-600">
                                                                    <Trash className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="p-3 pt-2 md:p-4 md:pt-2">
                                                {/* Progress Bar */}
                                                <div className="mb-3">
                                                    <div className="mb-1 flex justify-between text-xs md:text-sm">
                                                        <span className="text-gray-500">Progress</span>
                                                        <span className="font-medium">{progress}%</span>
                                                    </div>
                                                    <div className="h-1.5 w-full rounded-full bg-gray-100 md:h-2">
                                                        <div
                                                            className={`h-1.5 rounded-full transition-all duration-300 md:h-2 ${
                                                                progress === 100
                                                                    ? 'bg-green-500'
                                                                    : progress >= 70
                                                                      ? 'bg-blue-500'
                                                                      : progress >= 40
                                                                        ? 'bg-yellow-500'
                                                                        : 'bg-gray-500'
                                                            }`}
                                                            style={{ width: `${progress}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Tags */}
                                                {task.tags.length > 0 && (
                                                    <div className="mb-3 flex gap-1 flex-wrap">
                                                        {task.tags.slice(0, 2).map((tag, i) => {
                                                            const { name, color } = parseTag(tag);
                                                            return (
                                                                <Badge key={i} variant="outline" className={cn('text-xs', getTagColor(color))}>
                                                                    {name}
                                                                </Badge>
                                                            );
                                                        })}
                                                        {task.tags.length > 2 && (
                                                            <Badge variant="outline" className="text-xs">
                                                                +{task.tags.length - 2} more
                                                            </Badge>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Due Date */}
                                                {task.dueDate && (
                                                    <div className="mb-3 flex items-center text-xs">
                                                        {isOverdueTask ? (
                                                            <>
                                                                <AlertCircle className="mr-1.5 h-3.5 w-3.5 text-red-500" />
                                                                <span className="text-red-500 font-medium">
                                                                    Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <CalendarClock className="mr-1.5 h-3.5 w-3.5 text-gray-500" />
                                                                <span className="text-muted-foreground">Due {format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Assignees */}
                                                {task.assignees.length > 0 && (
                                                    <div className="mb-3">
                                                        <div className="flex items-center -space-x-1.5">
                                                            {task.assignees.slice(0, 3).map((assignee, i) => {
                                                                const user = findUser(assignee);
                                                                // Ensure assignee is a string and get the first character safely
                                                                const assigneeName = typeof assignee === 'string' ? assignee : String(assignee || '');
                                                                const firstChar = assigneeName.charAt(0) || '?';
                                                                
                                                                return (
                                                                    <Avatar key={i} className="h-6 w-6 border-2 border-background shadow-sm">
                                                                        {user?.avatar && user.avatar.trim() !== '' ? (
                                                                            <AvatarImage
                                                                                src={user.avatar}
                                                                                alt={user.name}
                                                                                onError={(e) => {
                                                                                    const target = e.target as HTMLImageElement;
                                                                                    target.style.display = 'none';
                                                                                }}
                                                                            />
                                                                        ) : null}
                                                                        <AvatarFallback className="text-xs font-medium">{firstChar}</AvatarFallback>
                                                                    </Avatar>
                                                                );
                                                            })}
                                                            {task.assignees.length > 3 && (
                                                                <Avatar className="h-6 w-6 border-2 border-white bg-gray-100 shadow-sm">
                                                                    <AvatarFallback className="text-xs font-medium">+{task.assignees.length - 3}</AvatarFallback>
                                                                </Avatar>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Task Stats */}
                                                <div className="flex items-center justify-between text-xs text-gray-500">
                                                    <div className="flex items-center gap-3">
                                                        {task.subtasks && task.subtasks.length > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                <CheckCircle2 className="h-3 w-3" />
                                                                <span>{task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}</span>
                                                            </div>
                                                        )}
                                                        {task.comments && task.comments.length > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                <MessageSquare className="h-3 w-3" />
                                                                <span>{task.comments.length}</span>
                                                            </div>
                                                        )}
                                                        {task.dependencies && task.dependencies.length > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                <span>{task.dependencies.length}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <StatusBadge status={task.status} />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                                {columnTasks.length === 0 && (
                                    <div className={`flex h-32 items-center justify-center rounded-lg border-2 border-dashed transition-all duration-200 ${
                                        isDragOver
                                            ? 'border-blue-400 bg-blue-50 text-blue-600'
                                            : 'border-gray-300 text-gray-500'
                                    }`}>
                                        <p className="text-sm">
                                            {isDragOver ? 'Drop here!' : 'Drop tasks here'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

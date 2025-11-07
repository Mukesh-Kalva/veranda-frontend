import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, Clock, Edit, MoreHorizontal, Plus, Trash } from 'lucide-react';
import { useRef, useState } from 'react';
import { Task } from '../types';

interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

interface KanbanBoardProps {
    tasks: Task[];
    users: User[];
    onTaskClick: (task: Task) => void;
    onAddTask: (status: Task['status']) => void;
    onMoveTask: (taskId: number, newStatus: Task['status']) => void;
    onEditTask: (task: Task) => void;
    onDeleteTask: (taskId: number) => void;
    customStatuses?: string[];
}

export function KanbanBoard({ tasks, users, onTaskClick, onAddTask, onMoveTask, onEditTask, onDeleteTask, customStatuses }: KanbanBoardProps) {
    const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);
    const [expandedTasks, setExpandedTasks] = useState<number[]>([]);
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
    const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});

    // Default statuses if custom ones aren't provided
    const statuses: Task['status'][] = (customStatuses as Task['status'][]) || ['Open Tasks', 'Active Tasks', 'Completed Tasks', 'Archive Tasks'];

    // Group tasks by status
    const tasksByStatus = statuses.reduce<Record<string, Task[]>>(
        (acc, status) => {
            acc[status] = tasks.filter((task) => task.status === status);
            return acc;
        },
        {} as Record<string, Task[]>,
    );

    // Get color for priority
    const getPriorityColor = (priority: Task['priority']) => {
        switch (priority) {
            case 'Low':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
            case 'Medium':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
            case 'High':
                return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-300';
            case 'Urgent':
                return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
        }
    };

    // Parse tag information (format is tag:color)
    const parseTag = (tag: string) => {
        const [name, color = 'gray'] = tag.split(':');
        return { name, color };
    };

    // Get color class for tag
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

    // Enhanced drag and drop handlers
    const handleDragStart = (taskId: number, e: React.DragEvent<HTMLDivElement>) => {
        e.stopPropagation();
        setDraggingTaskId(taskId);
        e.dataTransfer.setData('text/plain', taskId.toString());
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, columnStatus: string) => {
        e.preventDefault();
        e.stopPropagation();
        e.dataTransfer.dropEffect = 'move';
        setDragOverColumn(columnStatus);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        // Only clear if we're leaving the column entirely, not just entering a child element
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setDragOverColumn(null);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: Task['status']) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOverColumn(null);
        
        const taskId = Number(e.dataTransfer.getData('text/plain'));
        if (taskId && taskId !== 0 && draggingTaskId) {
            onMoveTask(taskId, targetStatus);
        }
        setDraggingTaskId(null);
    };

    const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggingTaskId(null);
        setDragOverColumn(null);
    };

    // Toggle task expansion
    const toggleTaskExpansion = (taskId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        setExpandedTasks((prev) => (prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]));
    };

    // Find user by name
    const findUser = (name: string) => {
        return users.find((user) => user.name === name);
    };

    // Check if a task is overdue
    const isOverdue = (task: Task) => {
        if (!task.dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(task.dueDate);
        return dueDate < today && task.status !== 'Completed Tasks';
    };

    // Calculate task completion based on subtasks
    const getTaskCompletion = (task: Task) => {
        if (!task.subtasks || task.subtasks.length === 0) return null;

        const completed = task.subtasks.filter((subtask) => subtask.completed).length;
        const total = task.subtasks.length;
        const percentage = Math.round((completed / total) * 100);

        return { completed, total, percentage };
    };

    // Move task to previous status
    const moveTaskBack = (taskId: number, currentStatus: Task['status']) => {
        const currentStatusIndex = statuses.indexOf(currentStatus);
        if (currentStatusIndex > 0) {
            const newStatus = statuses[currentStatusIndex - 1];
            onMoveTask(taskId, newStatus);
        }
    };

    // Move task to next status
    const moveTaskForward = (taskId: number, currentStatus: Task['status']) => {
        const currentStatusIndex = statuses.indexOf(currentStatus);
        if (currentStatusIndex < statuses.length - 1) {
            const newStatus = statuses[currentStatusIndex + 1];
            onMoveTask(taskId, newStatus);
        }
    };

    // Get status color
    const getStatusColor = (status: Task['status']) => {
        switch (status) {
            case 'Open Tasks':
                return 'bg-gray-100 dark:bg-gray-800';
            case 'Active Tasks':
                return 'bg-blue-100 dark:bg-blue-900/20';
            case 'Archive Tasks':
                return 'bg-amber-100 dark:bg-amber-900/20';
            case 'Completed Tasks':
                return 'bg-green-100 dark:bg-green-900/20';
            default:
                return 'bg-gray-100 dark:bg-gray-800';
        }
    };

    // Map status to custom heading
    const getColumnHeading = (status: Task['status']) => {
        switch (status) {
            case 'Open Tasks':
                return 'Open Tasks';
            case 'Active Tasks':
                return 'Active Tasks';
            case 'Completed Tasks':
                return 'Completed Tasks';
            case 'Archive Tasks':
                return 'Archive Tasks';
            default:
                return status;
        }
    };

    return (
        <div className="flex h-full w-full gap-3 px-4 overflow-x-auto">
            {statuses.map((status) => (
                <div
                    key={status}
                    ref={(el) => {
                        columnRefs.current[status] = el;
                    }}
                    className={cn(
                        "flex h-full flex-shrink-0 flex-col min-w-[280px] w-[320px] lg:w-[100px]",
                        dragOverColumn === status && "bg-blue-50/50 dark:bg-blue-900/10 rounded-lg"
                    )}
                    onDragOver={(e) => handleDragOver(e, status)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, status)}
                >
                    <div className={cn('rounded-lg p-4 font-medium mb-4', getStatusColor(status))}>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="font-semibold text-base">{getColumnHeading(status)}</h3>
                            <Badge variant="outline" className="text-xs font-medium">
                                {tasksByStatus[status]?.length || 0}
                            </Badge>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-muted-foreground w-full justify-start hover:bg-card/50 text-xs" 
                            onClick={() => onAddTask(status)}
                        >
                            <Plus className="mr-2 h-3 w-3" />
                            Add Task
                        </Button>
                    </div>
                    
                    <ScrollArea className="flex-1 pr-2">
                        <div className="space-y-3 min-h-[200px]">
                            {tasksByStatus[status]?.map((task) => {
                                const isExpanded = expandedTasks.includes(task.id);
                                const taskCompletion = getTaskCompletion(task);

                                return (
                                    <Card
                                        key={task.id}
                                        className={cn(
                                            'cursor-pointer border-2 hover:shadow-lg transition-all duration-200 w-full',
                                            draggingTaskId === task.id ? 'opacity-50 scale-95' : 'opacity-100',
                                            isOverdue(task) ? 'border-red-300 bg-red-50/50 dark:border-red-600 dark:bg-red-900/10' : 'border-border hover:border-border/80',
                                        )}
                                        draggable
                                        onDragStart={(e) => handleDragStart(task.id, e)}
                                        onDragEnd={handleDragEnd}
                                        onClick={() => onTaskClick(task)}
                                    >
                                        <CardHeader className="p-3 pb-1">
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-1.5 flex-1 min-w-0">
                                                    <div className="flex gap-1 flex-wrap">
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
                                                    <h4 className="font-semibold text-sm leading-tight">{task.title}</h4>
                                                </div>

                                                <div className="flex ml-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        onClick={(e) => toggleTaskExpansion(task.id, e)}
                                                    >
                                                        {isExpanded ? <ArrowLeft className="h-3 w-3" /> : <ArrowRight className="h-3 w-3" />}
                                                    </Button>

                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-6 w-6">
                                                                <MoreHorizontal className="h-3 w-3" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onEditTask(task);
                                                                }}
                                                            >
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </DropdownMenuItem>

                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    moveTaskBack(task.id, status);
                                                                }}
                                                                disabled={statuses.indexOf(status) === 0}
                                                            >
                                                                <ArrowLeft className="mr-2 h-4 w-4" />
                                                                Move Back
                                                            </DropdownMenuItem>

                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    moveTaskForward(task.id, status);
                                                                }}
                                                                disabled={statuses.indexOf(status) === statuses.length - 1}
                                                            >
                                                                <ArrowRight className="mr-2 h-4 w-4" />
                                                                Move Forward
                                                            </DropdownMenuItem>

                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onDeleteTask(task.id);
                                                                }}
                                                                className="text-red-600"
                                                            >
                                                                <Trash className="mr-2 h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>
                                        </CardHeader>

                                        <CardContent className={cn('px-3', isExpanded ? 'pb-2' : 'py-0')}>
                                            {isExpanded && (
                                                <div className="space-y-2">
                                                    <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>

                                                    {taskCompletion && (
                                                        <div className="space-y-1.5">
                                                            <div className="flex items-center justify-between text-xs font-medium">
                                                                <span>Subtasks</span>
                                                                <span>
                                                                    {taskCompletion.completed}/{taskCompletion.total}
                                                                </span>
                                                            </div>
                                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                                                <div
                                                                    className="h-full rounded-full bg-blue-500 transition-all duration-300"
                                                                    style={{ width: `${taskCompletion.percentage}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}

                                                    {task.dueDate && (
                                                        <div className="flex items-center text-xs">
                                                            {isOverdue(task) ? (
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

                                                    {task.dependencies && task.dependencies.length > 0 && (
                                                        <div className="space-y-1.5">
                                                            <span className="text-xs font-medium text-foreground">Dependencies:</span>
                                                            <ul className="text-xs text-muted-foreground space-y-0.5">
                                                                {task.dependencies.slice(0, 2).map((dep) => (
                                                                    <li key={dep.id} className="flex items-center">
                                                                        <Clock className="mr-1.5 h-3 w-3" />
                                                                        {dep.type}: {dep.title}
                                                                    </li>
                                                                ))}
                                                                {task.dependencies.length > 2 && (
                                                                    <li className="text-xs italic text-muted-foreground">
                                                                        +{task.dependencies.length - 2} more dependencies
                                                                    </li>
                                                                )}
                                                            </ul>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </CardContent>

                                        <CardFooter className="flex items-center justify-between p-3 pt-1">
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
                                                                        // Hide the image on error to show fallback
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

                                            <div className="flex items-center gap-1.5">
                                                {task.comments && task.comments.length > 0 && (
                                                    <Badge variant="secondary" className="gap-1 text-xs font-medium">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        {task.comments.length}
                                                    </Badge>
                                                )}

                                                <Badge className={cn('text-xs font-medium', getPriorityColor(task.priority))}>{task.priority}</Badge>
                                            </div>
                                        </CardFooter>
                                    </Card>
                                );
                            })}
                        </div>
                    </ScrollArea>
                </div>
            ))}
        </div>
    );
}

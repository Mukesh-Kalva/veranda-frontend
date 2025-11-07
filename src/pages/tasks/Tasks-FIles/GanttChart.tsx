import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, BarChart3, Filter, Download, Search, Plus, Minus, Link, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { format, addDays, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks, isSameDay, getWeek } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Complete Tasks' | 'Archive Tasks';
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
    progress?: number; // Progress percentage (0-100)
}

interface GanttChartProps {
    tasks: Task[];
    onTaskClick?: (task: Task) => void;
    onUpdateTask?: (taskId: number, updates: Partial<Task>) => void;
}

interface GanttTask {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: Date;
    endDate: Date;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Complete Tasks' | 'Archive Tasks';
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
    duration: number;
    progress: number;
}

interface DependencyArrow {
    fromTaskId: number;
    toTaskId: number;
    fromTask: Task;
    toTask: Task;
    type: string;
    critical: boolean;
}

export function GanttChart({ tasks, onTaskClick, onUpdateTask }: GanttChartProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
    const [filterProject, setFilterProject] = useState<string>('all');
    const [collapsedProjects, setCollapsedProjects] = useState<Record<string, boolean>>({});
    const [showDependencies, setShowDependencies] = useState(true);
    const [dependencyDialogOpen, setDependencyDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [hoveredDependency, setHoveredDependency] = useState<DependencyArrow | null>(null);
    
    // ClickUp-style timeline controls
    const [timelineZoom, setTimelineZoom] = useState(1); // 0.5 to 3
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isResizingTask, setIsResizingTask] = useState(false);
    const [resizingTask, setResizingTask] = useState<Task | null>(null);
    const [resizeStart, setResizeStart] = useState(0);
    const [resizeDirection, setResizeDirection] = useState<'left' | 'right'>('right');
    const [isMovingTask, setIsMovingTask] = useState(false);
    const [movingTask, setMovingTask] = useState<Task | null>(null);
    const [moveStart, setMoveStart] = useState(0);
    
    // Dependency management
    const [dependencyFromTask, setDependencyFromTask] = useState<Task | null>(null);
    const [dependencyToTask, setDependencyToTask] = useState<Task | null>(null);
    const [dependencyType, setDependencyType] = useState('Blocking');
    const [dependencyCritical, setDependencyCritical] = useState(false);

    // Unique projects for dropdown
    const projects = useMemo(() => {
        return Array.from(new Set(tasks.map(t => t.project)));
    }, [tasks]);

    // Group tasks by project
    const groupedTasks = useMemo(() => {
        const groups: Record<string, Task[]> = {};
        tasks.forEach(task => {
            if (filterProject !== 'all' && task.project !== filterProject) return;
            if (!groups[task.project]) groups[task.project] = [];
            groups[task.project].push(task);
        });
        return groups;
    }, [tasks, filterProject]);

    // Get all dependencies for visualization
    const dependencies = useMemo(() => {
        const deps: DependencyArrow[] = [];
        tasks.forEach(task => {
            task.dependencies.forEach(dep => {
                const fromTask = tasks.find(t => t.id === dep.fromTaskId);
                if (fromTask) {
                    deps.push({
                        fromTaskId: dep.fromTaskId!,
                        toTaskId: task.id,
                        fromTask,
                        toTask: task,
                        type: dep.type,
                        critical: dep.critical || false
                    });
                }
            });
        });
        return deps;
    }, [tasks]);

    // Timeline dates with dynamic zoom
    const timelineDates = useMemo(() => {
        let start: Date, end: Date;
        const zoomMultiplier = timelineZoom;
        
        if (viewMode === 'day') {
            start = new Date(currentDate);
            start.setDate(start.getDate() - Math.floor(7 * zoomMultiplier));
            end = new Date(currentDate);
            end.setDate(end.getDate() + Math.floor(7 * zoomMultiplier));
        } else if (viewMode === 'week') {
            start = startOfWeek(currentDate, { weekStartsOn: 1 });
            start.setDate(start.getDate() - Math.floor(14 * zoomMultiplier));
            end = endOfWeek(currentDate, { weekStartsOn: 1 });
            end.setDate(end.getDate() + Math.floor(14 * zoomMultiplier));
        } else {
            start = startOfMonth(currentDate);
            start.setDate(start.getDate() - Math.floor(60 * zoomMultiplier));
            end = endOfMonth(currentDate);
            end.setDate(end.getDate() + Math.floor(60 * zoomMultiplier));
        }
        
        const days = [];
        let d = new Date(start);
        while (d <= end) {
            days.push(new Date(d));
            d.setDate(d.getDate() + 1);
        }
        return days;
    }, [currentDate, viewMode, timelineZoom]);

    // Get week ranges for header (like ClickUp)
    const weekRanges = useMemo(() => {
        const ranges: Array<{ start: Date; end: Date; weekNum: number }> = [];
        const weeks = new Set<number>();
        
        timelineDates.forEach(date => {
            const weekNum = getWeek(date, { weekStartsOn: 1 });
            if (!weeks.has(weekNum)) {
                weeks.add(weekNum);
                const weekStart = startOfWeek(date, { weekStartsOn: 1 });
                const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
                ranges.push({ start: weekStart, end: weekEnd, weekNum });
            }
        });
        
        return ranges.sort((a, b) => a.start.getTime() - b.start.getTime());
    }, [timelineDates]);

    // Find today's position for the marker
    const todayIdx = useMemo(() => {
        const today = new Date();
        return timelineDates.findIndex(date => isSameDay(date, today));
    }, [timelineDates]);

    // Navigation
    const goToPrevious = () => {
        if (viewMode === 'day') setCurrentDate(subDays(currentDate, 1));
        else if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
        else setCurrentDate(subMonths(currentDate, 1));
    };
    const goToNext = () => {
        if (viewMode === 'day') setCurrentDate(addDays(currentDate, 1));
        else if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
        else setCurrentDate(addMonths(currentDate, 1));
    };
    const goToToday = () => setCurrentDate(new Date());

    // Task bar position helpers with zoom and offset support
    const getTaskBar = (task: Task) => {
        if (!timelineDates.length) return { left: '0%', width: '0%' };
        const timelineStart = timelineDates[0];
        const timelineEnd = timelineDates[timelineDates.length - 1];
        const totalDays = timelineDates.length;
        const taskStart = new Date(task.startDate);
        const taskEnd = new Date(task.dueDate);
        const startDiff = Math.max(0, Math.round((taskStart.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)));
        const duration = Math.max(1, Math.round((taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24)));
        
        const leftPosition = (startDiff / totalDays) * 100;
        const width = (duration / totalDays) * 100;
        
        return {
            left: `${leftPosition}%`,
            width: `${width}%`,
        };
    };

    // Get task row position for dependency arrows
    const getTaskRowPosition = (taskId: number) => {
        let rowIndex = 0;
        for (const [project, projectTasks] of Object.entries(groupedTasks)) {
            if (collapsedProjects[project]) continue;
            for (const task of projectTasks) {
                if (task.id === taskId) {
                    return rowIndex;
                }
                rowIndex++;
            }
        }
        return -1;
    };

    // Get dependency arrow path
    const getDependencyArrow = (dep: DependencyArrow) => {
        const fromTaskBar = getTaskBar(dep.fromTask);
        const toTaskBar = getTaskBar(dep.toTask);
        const fromRow = getTaskRowPosition(dep.fromTaskId);
        const toRow = getTaskRowPosition(dep.toTaskId);
        
        if (fromRow === -1 || toRow === -1) return null;

        const fromX = parseFloat(fromTaskBar.left) + parseFloat(fromTaskBar.width);
        const toX = parseFloat(toTaskBar.left);
        const fromY = fromRow * 32 + 16; // 32px per row, center at 16px
        const toY = toRow * 32 + 16;

        return {
            path: `M ${fromX} ${fromY} L ${toX} ${toY}`,
            fromX,
            fromY,
            toX,
            toY
        };
    };

    // Collapsing projects
    const toggleProject = (project: string) => {
        setCollapsedProjects(prev => ({ ...prev, [project]: !prev[project] }));
    };

    // Enhanced date label formatting for ClickUp-like views
    const formatDate = (date: Date, idx: number) => {
        if (viewMode === 'day') return format(date, 'EEE d MMM');
        if (viewMode === 'week') return format(date, 'EEE d');
        if (viewMode === 'month') return idx % 3 === 0 ? format(date, 'd MMM') : '';
        return '';
    };

    const STATUS_COLORS: Record<string, string> = {
        'Open Tasks': 'bg-gray-400',
        'Active Tasks': 'bg-blue-500',
        'Complete Tasks': 'bg-green-500',
        'Archive Tasks': 'bg-slate-500',
    };

    const getDependencyIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'blocking':
                return <AlertTriangle className="h-3 w-3 text-red-500" />;
            case 'waiting on':
                return <Clock className="h-3 w-3 text-orange-500" />;
            case 'related':
                return <Link className="h-3 w-3 text-blue-500" />;
            default:
                return <Link className="h-3 w-3 text-gray-500" />;
        }
    };

    const getDependencyColor = (type: string, critical: boolean) => {
        if (critical) return '#ef4444'; // red-500
        switch (type.toLowerCase()) {
            case 'blocking':
                return '#f87171'; // red-400
            case 'waiting on':
                return '#fb923c'; // orange-400
            case 'related':
                return '#60a5fa'; // blue-400
            default:
                return '#9ca3af'; // gray-400
        }
    };

    // ClickUp-style interaction handlers
    const handleMouseDown = (e: React.MouseEvent, task?: Task, action?: 'move' | 'resize') => {
        e.preventDefault();
        e.stopPropagation();
        
        if (action === 'move' && task) {
            console.log('Starting task move:', task.title);
            setIsMovingTask(true);
            setMovingTask(task);
            setMoveStart(e.clientX);
        } else if (action === 'resize' && task) {
            console.log('Starting task resize:', task.title, 'direction:', resizeDirection);
            setIsResizingTask(true);
            setResizingTask(task);
            setResizeStart(e.clientX);
        } else {
            console.log('Starting timeline drag - will move all tasks');
            setIsDragging(true);
            setDragStart({ x: e.clientX, y: e.clientY });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            const deltaX = e.clientX - dragStart.x;
            // Calculate days to move based on timeline scale and delta
            const timelineWidth = timelineDates.length;
            const daysToMove = Math.round((deltaX / 30) * (timelineWidth / 100)); // More responsive dragging
            
            if (onUpdateTask && Math.abs(daysToMove) > 0) {
                // Move all tasks by the calculated days
                tasks.forEach(task => {
                    const newStartDate = new Date(task.startDate);
                    newStartDate.setDate(newStartDate.getDate() + daysToMove);
                    const newDueDate = new Date(task.dueDate);
                    newDueDate.setDate(newDueDate.getDate() + daysToMove);
                    
                    // Ensure dates are valid
                    if (newStartDate <= newDueDate) {
                        onUpdateTask(task.id, {
                            startDate: newStartDate.toISOString().split('T')[0],
                            dueDate: newDueDate.toISOString().split('T')[0]
                        });
                    }
                });
                
                // Also update the current date to maintain timeline position
                const newCurrentDate = new Date(currentDate);
                newCurrentDate.setDate(newCurrentDate.getDate() + daysToMove);
                setCurrentDate(newCurrentDate);
                
                setDragStart({ x: e.clientX, y: e.clientY });
                console.log('Timeline dragging, moved all tasks by', daysToMove, 'days');
            }
        } else if (isMovingTask && movingTask) {
            const deltaX = e.clientX - moveStart;
            // Calculate days to move based on timeline scale
            const timelineWidth = timelineDates.length;
            const daysToMove = Math.round((deltaX / 30) * (timelineWidth / 100)); // More sensitive movement
            
            if (onUpdateTask && Math.abs(daysToMove) > 0) {
                const newStartDate = new Date(movingTask.startDate);
                newStartDate.setDate(newStartDate.getDate() + daysToMove);
                const newDueDate = new Date(movingTask.dueDate);
                newDueDate.setDate(newDueDate.getDate() + daysToMove);
                
                // Ensure dates are valid
                if (newStartDate <= newDueDate) {
                    onUpdateTask(movingTask.id, {
                        startDate: newStartDate.toISOString().split('T')[0],
                        dueDate: newDueDate.toISOString().split('T')[0]
                    });
                    setMoveStart(e.clientX); // Update start position for smoother movement
                }
            }
        } else if (isResizingTask && resizingTask) {
            const deltaX = e.clientX - resizeStart;
            // Calculate days to resize based on timeline scale
            const timelineWidth = timelineDates.length;
            const daysToResize = Math.round((deltaX / 25) * (timelineWidth / 100)); // More sensitive resizing
            
            if (onUpdateTask && Math.abs(daysToResize) > 0) {
                if (resizeDirection === 'right') {
                    const newDueDate = new Date(resizingTask.dueDate);
                    newDueDate.setDate(newDueDate.getDate() + daysToResize);
                    
                    // Ensure due date is after start date
                    const startDate = new Date(resizingTask.startDate);
                    if (newDueDate > startDate) {
                        onUpdateTask(resizingTask.id, {
                            dueDate: newDueDate.toISOString().split('T')[0]
                        });
                        setResizeStart(e.clientX); // Update start position for smoother resizing
                    }
                } else {
                    const newStartDate = new Date(resizingTask.startDate);
                    newStartDate.setDate(newStartDate.getDate() + daysToResize);
                    
                    // Ensure start date is before due date
                    const dueDate = new Date(resizingTask.dueDate);
                    if (newStartDate < dueDate) {
                        onUpdateTask(resizingTask.id, {
                            startDate: newStartDate.toISOString().split('T')[0]
                        });
                        setResizeStart(e.clientX); // Update start position for smoother resizing
                    }
                }
            }
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setIsMovingTask(false);
        setIsResizingTask(false);
        setMovingTask(null);
        setResizingTask(null);
    };

    const handleZoomIn = () => {
        setTimelineZoom(prev => Math.min(3, prev + 0.25));
    };

    const handleZoomOut = () => {
        setTimelineZoom(prev => Math.max(0.5, prev - 0.25));
    };

    const handleResetZoom = () => {
        setTimelineZoom(1);
    };

    // Dependency management functions
    const handleAddDependency = (fromTask: Task, toTask: Task) => {
        setDependencyFromTask(fromTask);
        setDependencyToTask(toTask);
        setDependencyDialogOpen(true);
    };

    const handleSaveDependency = () => {
        if (dependencyFromTask && dependencyToTask && onUpdateTask) {
            const newDependency = {
                id: Date.now(),
                type: dependencyType,
                title: dependencyFromTask.title,
                fromTaskId: dependencyFromTask.id,
                toTaskId: dependencyToTask.id,
                critical: dependencyCritical
            };
            
            const updatedDependencies = [...dependencyToTask.dependencies, newDependency];
            onUpdateTask(dependencyToTask.id, { dependencies: updatedDependencies });
            
            // Reset form
            setDependencyFromTask(null);
            setDependencyToTask(null);
            setDependencyType('Blocking');
            setDependencyCritical(false);
            setDependencyDialogOpen(false);
        }
    };

    const handleRemoveDependency = (taskId: number, dependencyId: number) => {
        if (onUpdateTask) {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                const updatedDependencies = task.dependencies.filter(dep => dep.id !== dependencyId);
                onUpdateTask(taskId, { dependencies: updatedDependencies });
            }
        }
    };

    const handleCancelDependency = () => {
        setDependencyFromTask(null);
        setDependencyToTask(null);
        setDependencyType('Blocking');
        setDependencyCritical(false);
        setDependencyDialogOpen(false);
    };

    return (
        <TooltipProvider>
            <Card className="border-border bg-card">
                <CardHeader className="pb-2">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            <CardTitle className="text-lg font-semibold text-foreground">Gantt Chart</CardTitle>
                        </div>
                        <div className="flex flex-wrap gap-2 items-center">
                            {/* ClickUp-style zoom controls */}
                            <div className="flex items-center gap-1 border rounded-md p-1 bg-muted/50">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleZoomOut}
                                    className="h-7 w-7 p-0"
                                    disabled={timelineZoom <= 0.5}
                                >
                                    <Minus className="h-3 w-3" />
                                </Button>
                                <span className="text-xs px-2 text-muted-foreground min-w-[40px] text-center">
                                    {Math.round(timelineZoom * 100)}%
                                </span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleZoomIn}
                                    className="h-7 w-7 p-0"
                                    disabled={timelineZoom >= 3}
                                >
                                    <Plus className="h-3 w-3" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleResetZoom}
                                    className="h-7 px-2 text-xs"
                                >
                                    Reset
                                </Button>
                            </div>
                            
                            <Button
                                variant={showDependencies ? "default" : "outline"}
                                size="sm"
                                onClick={() => setShowDependencies(!showDependencies)}
                                className="h-9"
                            >
                                <Link className="h-4 w-4 mr-1" />
                                Dependencies
                            </Button>
                            
                            {/* Timeline status indicator */}
                            {isDragging && (
                                <Badge variant="secondary" className="text-xs">
                                    Moving All Tasks
                                </Badge>
                            )}
                            {(isMovingTask || isResizingTask) && (
                                <Badge variant="secondary" className="text-xs">
                                    {isMovingTask ? 'Moving Task' : 'Resizing Task'}
                                </Badge>
                            )}
                            
                            <Select value={filterProject} onValueChange={setFilterProject}>
                                <SelectTrigger className="h-9 w-[160px] border-border bg-card text-sm">
                                    <SelectValue placeholder="Project" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Projects</SelectItem>
                                    {projects.map(p => (
                                        <SelectItem key={p} value={p}>{p}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            
                            <Select value={viewMode} onValueChange={v => setViewMode(v as 'day' | 'week' | 'month')}>
                                <SelectTrigger className="h-9 w-[120px] border-border bg-card text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="day">Day</SelectItem>
                                    <SelectItem value="week">Week</SelectItem>
                                    <SelectItem value="month">Month</SelectItem>
                                </SelectContent>
                            </Select>
                            
                            <Button variant="outline" size="sm" onClick={goToPrevious} className="h-9 w-9 p-0">
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={goToToday} className="h-9 px-3 text-xs">
                                Today
                            </Button>
                            <Button variant="outline" size="sm" onClick={goToNext} className="h-9 w-9 p-0">
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                            
                            <Button variant="outline" size="sm" className="h-9 px-3 text-xs" title="Download as PNG">
                                <Download className="h-4 w-4 mr-1" />
                                Export
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <div className="flex min-w-[900px] border rounded-lg bg-muted/30">
                        {/* Task List */}
                        <div className="w-64 border-r border-border bg-card">
                            {/* Header */}
                            <div className="h-12 flex items-center px-4 font-medium text-muted-foreground border-b border-border">Task Name</div>
                            {/* Tasks grouped by project */}
                            {Object.entries(groupedTasks).map(([project, projectTasks]) => (
                                <div key={project}>
                                    <div className="flex items-center gap-2 px-4 py-2 cursor-pointer hover:bg-muted/40" onClick={() => toggleProject(project)}>
                                        <span className="font-semibold text-foreground">{project}</span>
                                        <span className="text-xs text-muted-foreground">({projectTasks.length})</span>
                                        <span className="ml-auto text-xs">{collapsedProjects[project] ? '+' : '-'}</span>
                                    </div>
                                    {!collapsedProjects[project] && projectTasks.map(task => (
                                        <div key={task.id} className="flex items-center gap-2 px-6 py-1 hover:bg-muted/30 cursor-pointer" onClick={() => onTaskClick?.(task)}>
                                            <span className={`inline-block w-2 h-2 rounded-full ${STATUS_COLORS[task.status] || 'bg-gray-400'}`}></span>
                                            <span className="truncate text-sm text-foreground flex-1">{task.title}</span>
                                            {task.dependencies.length > 0 && (
                                                <Tooltip>
                                                    <TooltipTrigger>
                                                        <Link className="h-3 w-3 text-blue-500" />
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <div className="text-xs">
                                                            <div className="font-medium">Dependencies ({task.dependencies.length})</div>
                                                            {task.dependencies.map(dep => (
                                                                <div key={dep.id} className="flex items-center gap-1">
                                                                    {getDependencyIcon(dep.type)}
                                                                    <span>{dep.title}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </TooltipContent>
                                                </Tooltip>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                        {/* Timeline */}
                        <div 
                            className="flex-1 overflow-x-auto relative"
                            onMouseDown={(e) => {
                                // Only start dragging if clicking on timeline background, not on task bars or handles
                                const target = e.target as HTMLElement;
                                if (!target.closest('.task-bar, .resize-handle, .dependency-point')) {
                                    handleMouseDown(e);
                                }
                            }}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            style={{ 
                                cursor: isDragging ? 'grabbing' : isMovingTask ? 'move' : isResizingTask ? 'ew-resize' : 'default' 
                            }}
                        >
                            {/* ClickUp-style Date header */}
                            <div className="flex flex-col border-b border-border bg-card">
                                {/* Week ranges row */}
                                <div className="flex h-8 border-b border-border/50">
                                    {weekRanges.map((week, idx) => (
                                        <div 
                                            key={idx} 
                                            className="flex-1 text-center text-xs font-medium text-muted-foreground flex items-center justify-center border-r border-border/50"
                                            style={{ 
                                                flex: weekRanges.length > 0 ? `0 0 ${100 / weekRanges.length}%` : '1'
                                            }}
                                        >
                                            W{week.weekNum} {format(week.start, 'MMM d')} - {format(week.end, 'MMM d')}
                                        </div>
                                    ))}
                                </div>
                                
                                {/* Day numbers row */}
                                <div className="flex h-8 relative">
                                    {timelineDates.map((date, idx) => (
                                        <div 
                                            key={idx} 
                                            className={`flex-1 text-center text-xs flex items-center justify-center border-r border-border/50 ${
                                                date.getDay() === 0 || date.getDay() === 6 ? 'bg-muted/20' : ''
                                            }`}
                                        >
                                            {date.getDate()}
                                        </div>
                                    ))}
                                    
                                    {/* Enhanced Today marker */}
                                    {todayIdx !== -1 && (
                                        <div 
                                            className="absolute top-0 bottom-0 z-30 flex flex-col items-center"
                                            style={{ left: `${(todayIdx / timelineDates.length) * 100}%` }}
                                        >
                                            <div className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-sm font-medium">
                                                Today
                                            </div>
                                            <div className="w-0.5 h-full bg-red-500"></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            {/* Timeline movement indicator */}
                            {isDragging && (
                                <div className="absolute top-16 left-0 right-0 h-1 bg-blue-500/50 z-20" />
                            )}
                            
                            {/* Timeline dragging feedback overlay */}
                            {isDragging && (
                                <div className="absolute top-20 left-4 bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium z-30 shadow-lg">
                                    Moving all tasks in timeline
                                </div>
                            )}
                            
                            {/* Resize indicator */}
                            {isResizingTask && (
                                <div className="absolute top-16 left-0 right-0 h-1 bg-green-500/50 z-20" />
                            )}
                            
                            {/* Resize feedback overlay */}
                            {isResizingTask && resizingTask && (
                                <div className="absolute top-20 left-4 bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium z-30 shadow-lg">
                                    Resizing: {resizingTask.title} ({resizeDirection === 'left' ? 'Start' : 'End'} date)
                                </div>
                            )}
                            
                            {/* Task bars */}
                            {Object.entries(groupedTasks).map(([project, projectTasks]) => (
                                !collapsedProjects[project] && projectTasks.map((task, rowIdx) => (
                                    <div key={task.id} className="relative flex h-8 border-b border-border">
                                        {/* Timeline background */}
                                        {timelineDates.map((date, idx) => (
                                            <div 
                                                key={idx} 
                                                className={`flex-1 border-r border-border ${date.getDay() === 0 || date.getDay() === 6 ? 'bg-muted/30' : ''}`}
                                            ></div>
                                        ))}
                                        
                                        {/* Today marker */}
                                        {todayIdx !== -1 && (
                                            <div className="absolute top-0 bottom-0 z-10 w-px bg-red-500" style={{ left: `${(todayIdx / timelineDates.length) * 100}%` }} />
                                        )}
                                        
                                        {/* Task bar with ClickUp-style interactions */}
                                        <div
                                            className={`task-bar absolute top-1 h-6 rounded-md shadow-sm ${STATUS_COLORS[task.status] || 'bg-gray-400'} opacity-80 cursor-pointer hover:opacity-100 transition-all duration-150 relative group ${
                                                (isMovingTask && movingTask?.id === task.id) || (isResizingTask && resizingTask?.id === task.id) 
                                                    ? 'ring-2 ring-blue-500 ring-opacity-70 z-20 shadow-lg' 
                                                    : 'hover:shadow-md'
                                            }`}
                                            style={{
                                                ...getTaskBar(task),
                                                boxShadow: (isMovingTask && movingTask?.id === task.id) || (isResizingTask && resizingTask?.id === task.id)
                                                    ? '0 4px 12px rgba(59, 130, 246, 0.3)'
                                                    : '0 1px 3px rgba(0, 0, 0, 0.1)'
                                            }}
                                            title={task.title}
                                            onMouseDown={(e) => handleMouseDown(e, task, 'move')}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onTaskClick?.(task);
                                            }}
                                        >
                                            <div className="flex h-full items-center justify-center px-2 text-xs font-medium text-white truncate">
                                                {task.title}
                                            </div>
                                            
                                            {/* Enhanced Left resize handle - ClickUp style */}
                                            <div
                                                className={`resize-handle absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize transition-all duration-200 ${
                                                    isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                        ? 'opacity-100 w-4 bg-blue-500/80'
                                                        : 'opacity-0 group-hover:opacity-100 hover:w-3 hover:bg-white/50'
                                                }`}
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    setResizeDirection('left');
                                                    handleMouseDown(e, task, 'resize');
                                                }}
                                                title="Drag to resize start date"
                                                style={{
                                                    background: isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                        ? 'linear-gradient(90deg, rgba(59,130,246,0.8) 0%, rgba(59,130,246,0.4) 100%)'
                                                        : 'linear-gradient(90deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.3) 100%)',
                                                    borderRight: isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                        ? '2px solid rgba(59,130,246,0.9)'
                                                        : '2px solid rgba(255,255,255,0.9)',
                                                    boxShadow: '1px 0 3px rgba(0,0,0,0.2)'
                                                }}
                                            >
                                                {/* Visual indicator dots */}
                                                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col gap-0.5">
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'left'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                </div>
                                            </div>
                                            
                                            {/* Enhanced Right resize handle - ClickUp style */}
                                            <div
                                                className={`resize-handle absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize transition-all duration-200 ${
                                                    isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                        ? 'opacity-100 w-4 bg-blue-500/80'
                                                        : 'opacity-0 group-hover:opacity-100 hover:w-3 hover:bg-white/50'
                                                }`}
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    setResizeDirection('right');
                                                    handleMouseDown(e, task, 'resize');
                                                }}
                                                title="Drag to resize end date"
                                                style={{
                                                    background: isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                        ? 'linear-gradient(270deg, rgba(59,130,246,0.8) 0%, rgba(59,130,246,0.4) 100%)'
                                                        : 'linear-gradient(270deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.3) 100%)',
                                                    borderLeft: isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                        ? '2px solid rgba(59,130,246,0.9)'
                                                        : '2px solid rgba(255,255,255,0.9)',
                                                    boxShadow: '-1px 0 3px rgba(0,0,0,0.2)'
                                                }}
                                            >
                                                {/* Visual indicator dots */}
                                                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col gap-0.5">
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                    <div className={`w-1 h-1 rounded-full ${
                                                        isResizingTask && resizingTask?.id === task.id && resizeDirection === 'right'
                                                            ? 'bg-white'
                                                            : 'bg-white/80'
                                                    }`}></div>
                                                </div>
                                            </div>
                                            
                                            {/* Enhanced dependency connection points */}
                                            <div className="absolute left-0 top-1/2 w-3 h-3 bg-white rounded-full transform -translate-x-1.5 -translate-y-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shadow-md border-2 border-blue-500 hover:scale-110"
                                                 onClick={(e) => {
                                                     e.stopPropagation();
                                                     // Show dependency options for incoming dependencies
                                                 }}
                                                 title="Add incoming dependency"
                                            />
                                            <div className="absolute right-0 top-1/2 w-3 h-3 bg-white rounded-full transform translate-x-1.5 -translate-y-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer shadow-md border-2 border-blue-500 hover:scale-110"
                                                 onClick={(e) => {
                                                     e.stopPropagation();
                                                     // Show dependency options for outgoing dependencies
                                                 }}
                                                 title="Add outgoing dependency"
                                            />
                                            
                                            {/* Progress indicator overlay */}
                                            <div 
                                                className="absolute left-0 top-0 bottom-0 bg-white/20 rounded-l-md transition-all duration-300"
                                                style={{ 
                                                    width: `${task.progress || 0}%`,
                                                    maxWidth: '100%'
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))
                            ))}
                            {/* Dependency arrows */}
                            {showDependencies && (
                                <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
                                    {dependencies.map((dep, idx) => {
                                        const arrow = getDependencyArrow(dep);
                                        if (!arrow) return null;
                                        
                                        return (
                                            <g key={idx}>
                                                <defs>
                                                    <marker
                                                        id={`arrowhead-${idx}`}
                                                        markerWidth="8"
                                                        markerHeight="6"
                                                        refX="7"
                                                        refY="3"
                                                        orient="auto"
                                                    >
                                                        <polygon
                                                            points="0 0, 8 3, 0 6"
                                                            fill={getDependencyColor(dep.type, dep.critical)}
                                                        />
                                                    </marker>
                                                </defs>
                                                <path
                                                    d={arrow.path}
                                                    stroke={getDependencyColor(dep.type, dep.critical)}
                                                    strokeWidth={dep.critical ? '2.5' : '1.5'}
                                                    fill="none"
                                                    markerEnd={`url(#arrowhead-${idx})`}
                                                    className="pointer-events-auto cursor-pointer hover:stroke-2 transition-all"
                                                    onMouseEnter={() => setHoveredDependency(dep)}
                                                    onMouseLeave={() => setHoveredDependency(null)}
                                                    strokeDasharray={dep.critical ? 'none' : '4,2'}
                                                    opacity={hoveredDependency?.fromTaskId === dep.fromTaskId && hoveredDependency?.toTaskId === dep.toTaskId ? '1' : '0.7'}
                                                />
                                            </g>
                                        );
                                    })}
                                </svg>
                            )}
                            {/* Dependency tooltip */}
                            {hoveredDependency && (
                                <div
                                    className="absolute z-50 bg-black text-white p-3 rounded-lg shadow-lg text-xs max-w-xs"
                                    style={{
                                        left: `${getDependencyArrow(hoveredDependency)?.toX || 0}%`,
                                        top: `${getTaskRowPosition(hoveredDependency.toTaskId) * 32}px`,
                                        transform: 'translateY(-50%)'
                                    }}
                                >
                                    <div className="font-medium mb-2">Dependency</div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1">
                                            {getDependencyIcon(hoveredDependency.type)}
                                            <span className="font-medium">{hoveredDependency.type}</span>
                                            {hoveredDependency.critical && (
                                                <Badge variant="destructive" className="text-xs px-1 py-0">Critical</Badge>
                                            )}
                                        </div>
                                        <div className="text-gray-300">
                                            <div>From: {hoveredDependency.fromTask.title}</div>
                                            <div>To: {hoveredDependency.toTask.title}</div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                className="h-6 px-2 text-xs"
                                                onClick={() => handleRemoveDependency(hoveredDependency.toTaskId, hoveredDependency.fromTaskId)}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
                
                {/* ClickUp-style dependency management dialog */}
                <Dialog open={dependencyDialogOpen} onOpenChange={setDependencyDialogOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add Dependency</DialogTitle>
                            <DialogDescription>
                                Create a dependency between tasks
                            </DialogDescription>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                            <div>
                                <Label>Dependency Type</Label>
                                <Select value={dependencyType} onValueChange={setDependencyType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Blocking">Blocking</SelectItem>
                                        <SelectItem value="Waiting On">Waiting On</SelectItem>
                                        <SelectItem value="Related">Related</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div>
                                <Label>From Task</Label>
                                <Select value={dependencyFromTask?.id.toString()} onValueChange={(value) => {
                                    const task = tasks.find(t => t.id.toString() === value);
                                    setDependencyFromTask(task || null);
                                }}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select source task" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tasks.map(task => (
                                            <SelectItem key={task.id} value={task.id.toString()}>
                                                {task.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div>
                                <Label>To Task</Label>
                                <Select value={dependencyToTask?.id.toString()} onValueChange={(value) => {
                                    const task = tasks.find(t => t.id.toString() === value);
                                    setDependencyToTask(task || null);
                                }}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select target task" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tasks.map(task => (
                                            <SelectItem key={task.id} value={task.id.toString()}>
                                                {task.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                                <input 
                                    type="checkbox" 
                                    id="critical" 
                                    checked={dependencyCritical}
                                    onChange={(e) => setDependencyCritical(e.target.checked)}
                                />
                                <Label htmlFor="critical">Critical Dependency</Label>
                            </div>
                        </div>
                        
                        <DialogFooter>
                            <Button variant="outline" onClick={handleCancelDependency}>
                                Cancel
                            </Button>
                            <Button onClick={handleSaveDependency} disabled={!dependencyFromTask || !dependencyToTask}>
                                Add Dependency
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </Card>
        </TooltipProvider>
    );
}

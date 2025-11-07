import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, BarChart3, Download, Plus, Minus } from 'lucide-react';
import { format, addDays, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks, isSameDay, getWeek } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Archive Tasks' | 'Completed Tasks';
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
    progress?: number;
}

interface SimpleGanttChartProps {
    tasks: Task[];
    onTaskClick?: (task: Task) => void;
    onUpdateTask?: (updatedTask: Task) => void;
}

const STATUS_COLORS: Record<string, string> = {
    'Open Tasks': 'bg-gray-400',
    'Active Tasks': 'bg-blue-500',
    'Archive Tasks': 'bg-amber-500',
    'Completed Tasks': 'bg-green-500',
};

export function SimpleGanttChart({ tasks, onTaskClick, onUpdateTask }: SimpleGanttChartProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
    const [filterProject, setFilterProject] = useState<string>('all');
    const [collapsedProjects, setCollapsedProjects] = useState<Record<string, boolean>>({});

    // Unique projects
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

    // Timeline dates
    const timelineDates = useMemo(() => {
        let start: Date, end: Date;
        
        if (viewMode === 'week') {
            start = startOfWeek(currentDate, { weekStartsOn: 1 });
            start.setDate(start.getDate() - 7); // Show 2 weeks before
            end = endOfWeek(currentDate, { weekStartsOn: 1 });
            end.setDate(end.getDate() + 7); // Show 2 weeks after
        } else {
            start = startOfMonth(currentDate);
            start.setDate(start.getDate() - 15);
            end = endOfMonth(currentDate);
            end.setDate(end.getDate() + 15);
        }
        
        const days = [];
        let d = new Date(start);
        while (d <= end) {
            days.push(new Date(d));
            d.setDate(d.getDate() + 1);
        }
        return days;
    }, [currentDate, viewMode]);

    // Get week ranges for header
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

    // Find today's position
    const todayIdx = useMemo(() => {
        const today = new Date();
        return timelineDates.findIndex(date => isSameDay(date, today));
    }, [timelineDates]);

    // Navigation
    const goToPrevious = () => {
        if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
        else setCurrentDate(subMonths(currentDate, 1));
    };

    const goToNext = () => {
        if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
        else setCurrentDate(addMonths(currentDate, 1));
    };

    const goToToday = () => setCurrentDate(new Date());

    // Task bar position calculation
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

    // Collapse/expand projects
    const toggleProject = (project: string) => {
        setCollapsedProjects(prev => ({ ...prev, [project]: !prev[project] }));
    };

    // Date formatting
    const formatDate = (date: Date, idx: number) => {
        if (viewMode === 'week') return format(date, 'EEE d');
        if (viewMode === 'month') return idx % 3 === 0 ? format(date, 'd MMM') : '';
        return '';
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
                            
                            <Select value={viewMode} onValueChange={v => setViewMode(v as 'week' | 'month')}>
                                <SelectTrigger className="h-9 w-[120px] border-border bg-card text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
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
                            <div className="h-12 flex items-center px-4 font-medium text-muted-foreground border-b border-border">
                                Task Name
                            </div>
                            
                            {Object.entries(groupedTasks).map(([project, projectTasks]) => (
                                <div key={project}>
                                    <div 
                                        className="flex items-center gap-2 px-4 py-2 cursor-pointer hover:bg-muted/40" 
                                        onClick={() => toggleProject(project)}
                                    >
                                        <span className="font-semibold text-foreground">{project}</span>
                                        <span className="text-xs text-muted-foreground">({projectTasks.length})</span>
                                        <span className="ml-auto text-xs">
                                            {collapsedProjects[project] ? '+' : '-'}
                                        </span>
                                    </div>
                                    
                                    {!collapsedProjects[project] && projectTasks.map(task => (
                                        <div 
                                            key={task.id} 
                                            className="flex items-center gap-2 px-6 py-1 hover:bg-muted/30 cursor-pointer" 
                                            onClick={() => onTaskClick?.(task)}
                                        >
                                            <span className={`inline-block w-2 h-2 rounded-full ${STATUS_COLORS[task.status] || 'bg-gray-400'}`}></span>
                                            <span className="truncate text-sm text-foreground flex-1">{task.title}</span>
                                            {task.dependencies.length > 0 && (
                                                <Badge variant="secondary" className="text-xs px-1">
                                                    {task.dependencies.length}
                                                </Badge>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                        
                        {/* Timeline */}
                        <div className="flex-1 overflow-x-auto">
                            {/* Date header */}
                            <div className="flex flex-col border-b border-border bg-card">
                                {/* Week ranges */}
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
                                
                                {/* Day numbers */}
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
                                    
                                    {/* Today marker */}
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
                                            <div 
                                                className="absolute top-0 bottom-0 z-10 w-px bg-red-500" 
                                                style={{ left: `${(todayIdx / timelineDates.length) * 100}%` }} 
                                            />
                                        )}
                                        
                                        {/* Task bar */}
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={`absolute top-1 h-6 rounded-md shadow-sm ${STATUS_COLORS[task.status] || 'bg-gray-400'} opacity-80 cursor-pointer hover:opacity-100 transition-all duration-150`}
                                                    style={getTaskBar(task)}
                                                    onClick={() => onTaskClick?.(task)}
                                                >
                                                    <div className="flex h-full items-center justify-center px-2 text-xs font-medium text-white truncate">
                                                        {task.title}
                                                    </div>
                                                    
                                                    {/* Progress indicator */}
                                                    {task.progress && task.progress > 0 && (
                                                        <div 
                                                            className="absolute left-0 top-0 bottom-0 bg-white/20 rounded-l-md transition-all duration-300"
                                                            style={{ 
                                                                width: `${task.progress}%`,
                                                                maxWidth: '100%'
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className="text-xs">
                                                    <div className="font-medium">{task.title}</div>
                                                    <div className="text-muted-foreground">
                                                        {format(new Date(task.startDate), 'MMM d, yyyy')} - {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        Status: {task.status}
                                                    </div>
                                                    {task.progress && (
                                                        <div className="text-muted-foreground">
                                                            Progress: {task.progress}%
                                                        </div>
                                                    )}
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                ))
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </TooltipProvider>
    );
} 
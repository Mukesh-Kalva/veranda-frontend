import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format, isSameDay, parseISO, addDays, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks, isSameMonth, isToday } from 'date-fns';
import { BarChart, CalendarIcon, Check, CheckCircle, Clock, Edit3, Eye, FileText, PieChart, Plus, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Task } from './types';

// Mock data
const MOCK_CALENDAR_DATA = {
    events: [
        {
            id: 101,
            title: 'Project Kickoff Meeting',
            project: 'Skyline Tower',
            start: '09:00',
            end: '10:30',
            type: 'meeting',
            location: 'Conference Room A',
            attendees: ['Jane Doe', 'John Smith', 'Client Representatives'],
            description: 'Initial project kickoff with stakeholders to discuss project timeline and requirements.',
        },
        {
            id: 102,
            title: 'Site Inspection',
            project: 'Eco Villa',
            start: '13:00',
            end: '15:00',
            type: 'field',
            location: 'Eco Villa Site',
            attendees: ['Michael Brown', 'Site Engineer', 'Quality Inspector'],
            description: 'Comprehensive site inspection to assess foundation work and verify compliance with blueprints.',
        },
        {
            id: 103,
            title: 'Client Presentation',
            project: 'Riverside Residences',
            start: '16:00',
            end: '17:00',
            type: 'meeting',
            location: 'Virtual Meeting',
            attendees: ['Jane Doe', 'Design Team', 'Client Team'],
            description: 'Presentation of design concepts and material selections for client approval.',
        },
    ],
    upcomingDeadlines: [
        {
            id: 201,
            title: 'Submit Permit Applications',
            dueDate: '2025-04-25',
            project: 'Marina Bay Condominiums',
            priority: 'High',
            assignee: 'Emily Johnson',
            completionPercentage: 75,
        },
        {
            id: 202,
            title: 'Finalize Design Documents',
            dueDate: '2025-05-02',
            project: 'Riverside Residences',
            priority: 'Medium',
            assignee: 'Jane Doe',
            completionPercentage: 90,
        },
    ],
    weeklyWorkload: [
        { day: 'Mon', tasks: 8, hours: 6.5, meetings: 3, fieldWork: 1 },
        { day: 'Tue', tasks: 12, hours: 8.5, meetings: 2, fieldWork: 3 },
        { day: 'Wed', tasks: 7, hours: 5.0, meetings: 4, fieldWork: 0 },
        { day: 'Thu', tasks: 10, hours: 7.5, meetings: 1, fieldWork: 2 },
        { day: 'Fri', tasks: 6, hours: 4.5, meetings: 2, fieldWork: 1 },
        { day: 'Sat', tasks: 2, hours: 1.5, meetings: 0, fieldWork: 1 },
        { day: 'Sun', tasks: 0, hours: 0, meetings: 0, fieldWork: 0 },
    ],
    projectMilestones: [
        {
            id: 301,
            title: 'Foundation Completion',
            project: 'Skyline Tower',
            date: '2025-05-20',
            status: 'On Track',
        },
        {
            id: 302,
            title: 'Framing Inspection',
            project: 'Eco Villa',
            date: '2025-06-15',
            status: 'At Risk',
        },
    ],
};

// Utility functions
const getEventTypeStyle = (type: string) => {
    switch (type) {
        case 'meeting':
            return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'field':
            return 'bg-green-100 text-green-800 border-green-200';
        case 'logistics':
            return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'regulatory':
            return 'bg-amber-100 text-amber-800 border-amber-200';
        case 'internal':
            return 'bg-gray-100 text-gray-800 border-gray-200';
        default:
            return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

const getEventTypeIcon = (type: string) => {
    switch (type) {
        case 'meeting':
            return <Users className="h-4 w-4" />;
        case 'field':
            return <Eye className="h-4 w-4" />;
        case 'logistics':
            return <BarChart className="h-4 w-4" />;
        case 'regulatory':
            return <FileText className="h-4 w-4" />;
        case 'internal':
            return <CheckCircle className="h-4 w-4" />;
        default:
            return <Clock className="h-4 w-4" />;
    }
};

// Event detail modal component
type EventDetailModalProps = {
    event: any;
    onClose: () => void;
};

const EventDetailModal = ({ event, onClose }: EventDetailModalProps) => (
    <Dialog open={!!event} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
                <DialogTitle className="text-xl">{event.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-4 space-y-2">
                        <div className="flex items-center space-x-2">
                            <CalendarIcon className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">{format(parseISO(event.dueDate), 'EEEE, MMMM d, yyyy')}</span>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">
                                {event.customFields?.start && event.customFields?.end
                                    ? `${event.customFields.start} - ${event.customFields.end}`
                                    : 'All day'}
                            </span>
                        </div>

                        {event.customFields?.location && (
                            <div className="flex items-center space-x-2">
                                <FileText className="h-4 w-4 text-gray-500" />
                                <span className="text-sm">{event.customFields.location}</span>
                            </div>
                        )}

                        <div className="flex items-center space-x-2">
                            <BarChart className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">Project: {event.project}</span>
                        </div>

                        {event.customFields?.type && (
                            <div className="flex items-center space-x-2">
                                <PieChart className="h-4 w-4 text-gray-500" />
                                <span className="text-sm capitalize">Type: {event.customFields.type}</span>
                            </div>
                        )}
                    </div>

                    {(event.description || event.customFields?.description) && (
                        <div className="col-span-4">
                            <h4 className="mb-1 text-sm font-medium">Description</h4>
                            <p className="text-sm text-gray-700">{event.customFields?.description || event.description}</p>
                        </div>
                    )}

                    {event.assignees && event.assignees.length > 0 && (
                        <div className="col-span-4">
                            <h4 className="mb-1 text-sm font-medium">Attendees</h4>
                            <div className="flex flex-wrap gap-2">
                                {event.assignees.map((assignee: string, i: number) => (
                                    <Badge key={i} variant="outline" className="py-1">
                                        {assignee}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex justify-between">
                <Button variant="outline" size="sm">
                    <Edit3 className="mr-2 h-4 w-4" />
                    Edit
                </Button>
                <Button variant="default" size="sm">
                    <Check className="mr-2 h-4 w-4" />
                    Mark Complete
                </Button>
            </div>
        </DialogContent>
    </Dialog>
);

// Create event modal component
type CreateEventModalProps = {
    open: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
};

const CreateEventModal = ({ open, onClose, onSave }: CreateEventModalProps) => (
    <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="grid grid-cols-4 gap-4">
                    <div className="col-span-4">
                        <label className="text-sm font-medium">Event Title</label>
                        <Input placeholder="Enter event title" />
                    </div>

                    <div className="col-span-4">
                        <label className="text-sm font-medium">Project</label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Select project" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="skyline">Skyline Tower</SelectItem>
                                <SelectItem value="eco">Eco Villa</SelectItem>
                                <SelectItem value="riverside">Riverside Residences</SelectItem>
                                <SelectItem value="central">Central Park Office Tower</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="col-span-4">
                        <label className="text-sm font-medium">Event Type</label>
                        <Select>
                            <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="meeting">Meeting</SelectItem>
                                <SelectItem value="field">Field Work</SelectItem>
                                <SelectItem value="logistics">Logistics</SelectItem>
                                <SelectItem value="internal">Internal</SelectItem>
                                <SelectItem value="regulatory">Regulatory</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="col-span-2">
                        <label className="text-sm font-medium">Start Time</label>
                        <Input type="time" />
                    </div>

                    <div className="col-span-2">
                        <label className="text-sm font-medium">End Time</label>
                        <Input type="time" />
                    </div>

                    <div className="col-span-4">
                        <label className="text-sm font-medium">Location</label>
                        <Input placeholder="Enter location" />
                    </div>

                    <div className="col-span-4">
                        <label className="text-sm font-medium">Description</label>
                        <Input placeholder="Enter description" />
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={() => onSave({})}>Create Event</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);

// Calendar day view component
type CalendarDayViewProps = {
    date: Date | undefined;
    tasks: Task[];
    onEventClick: (task: Task) => void;
    onAddEvent: () => void;
};

const CalendarDayView = ({ date, tasks, onEventClick, onAddEvent }: CalendarDayViewProps) => (
    <div className="mt-6 w-full">
        <div className="flex items-center justify-between w-full">
            <h3 className="text-lg font-semibold">{date ? format(date, 'MMMM d, yyyy') : 'Select a date'}</h3>
            <Button size="sm" onClick={onAddEvent}>
                <Plus className="mr-1 h-4 w-4" /> Add Event
            </Button>
        </div>

        {tasks.length > 0 ? (
            <div className="mt-4 space-y-3 w-full">
                {tasks.map((task) => (
                    <div
                        key={task.id}
                        className="flex cursor-pointer items-start rounded-md border p-3 hover:bg-gray-50 w-full"
                        onClick={() => onEventClick(task)}
                    >
                        <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                            {task.customFields?.type ? getEventTypeIcon(task.customFields.type) : <Clock className="h-5 w-5 text-gray-500" />}
                        </div>
                        <div className="flex-1 w-full">
                            <div className="flex items-center justify-between w-full">
                                <h4 className="font-semibold">{task.title}</h4>
                                <span className="text-sm text-gray-500">
                                    {task.customFields?.start && task.customFields?.end
                                        ? `${task.customFields.start} - ${task.customFields.end}`
                                        : format(parseISO(task.dueDate), 'MMM d')}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-600">{task.project}</p>
                            {task.customFields?.type && (
                                <div className="mt-1">
                                    <Badge variant="outline" className={`${getEventTypeStyle(task.customFields.type)} capitalize`}>
                                        {task.customFields.type}
                                    </Badge>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="mt-4 rounded-md border border-dashed p-6 text-center w-full">
                <p className="text-gray-500">No events scheduled for this day</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={onAddEvent}>
                    <Plus className="mr-1 h-4 w-4" /> Add Event
                </Button>
            </div>
        )}
    </div>
);

// Sidebar components
const UpcomingEvents = ({ events }: { events: typeof MOCK_CALENDAR_DATA.events }) => (
    <div className="space-y-3">
        <h3 className="font-medium">Upcoming Events</h3>
        {events.slice(0, 3).map((event) => (
            <div key={event.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium">{event.title}</h4>
                    <Badge variant="outline" className={getEventTypeStyle(event.type)}>
                        {event.type}
                    </Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">{event.project}</p>
                <div className="mt-2 flex items-center text-xs text-gray-500">
                    <Clock className="mr-1 h-3 w-3" />
                    {event.start} - {event.end}
                </div>
                <div className="mt-1 flex items-center text-xs text-gray-500">
                    <FileText className="mr-1 h-3 w-3" />
                    {event.location}
                </div>
            </div>
        ))}
    </div>
);

const UpcomingDeadlines = ({ deadlines }: { deadlines: typeof MOCK_CALENDAR_DATA.upcomingDeadlines }) => (
    <div className="space-y-3">
        <h3 className="font-medium">Upcoming Deadlines</h3>
        {deadlines.slice(0, 3).map((deadline) => (
            <div key={deadline.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium">{deadline.title}</h4>
                    <Badge variant={deadline.priority === 'High' ? 'destructive' : 'secondary'}>{deadline.priority}</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-500">{deadline.project}</p>
                <div className="mt-2 flex items-center text-sm text-gray-500">
                    <CalendarIcon className="mr-1 h-4 w-4" />
                    Due: {format(new Date(deadline.dueDate), 'MMM d, yyyy')}
                </div>
                <div className="mt-2">
                    <div className="flex items-center justify-between text-xs">
                        <span>Progress</span>
                        <span>{deadline.completionPercentage}%</span>
                    </div>
                    <Progress value={deadline.completionPercentage} className="mt-1 h-1" />
                </div>
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-500">Assignee: {deadline.assignee}</span>
                </div>
            </div>
        ))}
    </div>
);

const WeeklyWorkload = ({ workload }: { workload: typeof MOCK_CALENDAR_DATA.weeklyWorkload }) => (
    <div className="space-y-3">
        <h3 className="font-medium">Weekly Workload</h3>
        {workload.map((day) => (
            <div key={day.day} className="flex items-center">
                <div className="w-10 text-sm font-medium">{day.day}</div>
                <div className="flex-1">
                    <div className="h-2 w-full rounded-full bg-gray-100">
                        <div
                            className={`h-2 rounded-full ${day.hours > 7 ? 'bg-amber-500' : day.hours > 4 ? 'bg-blue-500' : 'bg-green-500'}`}
                            style={{ width: `${(day.hours / 10) * 100}%` }}
                        ></div>
                    </div>
                </div>
                <div className="ml-2 w-16 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                        <span>{day.tasks}</span>
                        <span className="text-xs text-gray-400">tasks</span>
                    </div>
                </div>
            </div>
        ))}
    </div>
);

const ProjectMilestones = ({ milestones }: { milestones: typeof MOCK_CALENDAR_DATA.projectMilestones }) => (
    <Card className="mt-4 border-gray-200 shadow-sm">
        <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Project Milestones</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="space-y-3">
                {milestones.map((milestone) => (
                    <div key={milestone.id} className="rounded-md border p-3">
                        <h4 className="font-medium text-gray-900">{milestone.title}</h4>
                        <p className="text-sm text-gray-500">{milestone.project}</p>
                        <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                                <CalendarIcon className="mr-1 h-4 w-4" />
                                {format(new Date(milestone.date), 'MMM d, yyyy')}
                            </div>
                            <Badge
                                variant={milestone.status === 'Completed' ? 'default' : milestone.status === 'At Risk' ? 'destructive' : 'outline'}
                            >
                                {milestone.status}
                            </Badge>
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
);

const STATUS_COLORS: Record<string, string> = {
    'Open Tasks': 'bg-gray-400',
    'Active Tasks': 'bg-blue-500',
    'Archive Tasks': 'bg-amber-500',
    'Completed Tasks': 'bg-green-500',
};

export const EnhancedCalendarView = ({ tasks }: { tasks: Task[] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('month');
    const [filterProject, setFilterProject] = useState<string>('all');
    const [showEventModal, setShowEventModal] = useState<boolean>(false);
    const [selectedEvent, setSelectedEvent] = useState<any>(null);
    const [calendarTab, setCalendarTab] = useState<'events' | 'deadlines' | 'workload'>('events');


    // Unique projects for dropdown
    const projects = useMemo(() => {
        return Array.from(new Set(tasks.map(t => t.project)));
    }, [tasks]);

    // Filtered tasks
    const filteredTasks = useMemo(() => {
        return filterProject === 'all' ? tasks : tasks.filter(t => t.project === filterProject);
    }, [tasks, filterProject]);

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

    // Calendar grid generation
    const calendarDays = useMemo(() => {
        if (viewMode === 'month') {
            const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
            const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
            const days = [];
            let d = new Date(start);
            while (d <= end) {
                days.push(new Date(d));
                d.setDate(d.getDate() + 1);
            }
            return days;
        } else if (viewMode === 'week') {
            const start = startOfWeek(currentDate, { weekStartsOn: 1 });
            return Array.from({ length: 7 }, (_, i) => addDays(start, i));
        } else {
            return [currentDate];

        }
    }, [currentDate, viewMode]);

    // Tasks for a given day
    const getTasksForDay = (date: Date) => {
        return filteredTasks.filter(task => {
            const due = parseISO(task.dueDate);
            return isSameDay(due, date);
        });
    };

    // Handle event creation
    const handleCreateEvent = (data: any) => {
        console.log('Creating new event:', data);
        setShowEventModal(false);
    };

    return (
        <div className="space-y-4 w-full">
            {/* Only the calendar, no right column */}
                    <Card className="border-gray-200 shadow-sm w-full">
                        <CardHeader className="pb-2">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <CardTitle className="text-lg font-semibold text-foreground">Calendar</CardTitle>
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
                            <Button variant="outline" size="sm" onClick={goToPrevious} className="h-9 w-9 p-0"><ChevronLeft className="h-4 w-4" /></Button>
                            <Button variant="outline" size="sm" onClick={goToToday} className="h-9 px-3 text-xs">Today</Button>
                            <Button variant="outline" size="sm" onClick={goToNext} className="h-9 w-9 p-0"><ChevronRight className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    {/* Calendar grid */}
                    {viewMode === 'month' && (
                        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden min-w-[900px]">
                            {/* Day names */}
                            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => (
                                <div key={d} className="bg-muted/50 text-xs font-medium text-center py-2">{d}</div>
                            ))}
                            {/* Days */}
                            {calendarDays.map((date, idx) => (
                                <div key={idx} className={`min-h-[90px] bg-card p-1 border ${isToday(date) ? 'border-blue-500' : 'border-transparent'} ${!isSameMonth(date, currentDate) ? 'opacity-50' : ''}`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-xs font-semibold ${isToday(date) ? 'text-blue-600' : 'text-foreground'}`}>{format(date, 'd')}</span>
                                    </div>
                                    <div className="space-y-1">
                                        {getTasksForDay(date).map(task => (
                                            <div key={task.id} className={`rounded px-1 py-0.5 text-xs text-white truncate cursor-pointer ${STATUS_COLORS[task.status] || 'bg-gray-400'}`}>{task.title}</div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {viewMode === 'week' && (
                        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden min-w-[700px]">
                            {/* Day names */}
                            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d) => (
                                <div key={d} className="bg-muted/50 text-xs font-medium text-center py-2">{d}</div>
                            ))}
                            {/* Days */}
                            {calendarDays.map((date, idx) => (
                                <div key={idx} className={`min-h-[90px] bg-card p-1 border ${isToday(date) ? 'border-blue-500' : 'border-transparent'}`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={`text-xs font-semibold ${isToday(date) ? 'text-blue-600' : 'text-foreground'}`}>{format(date, 'd MMM')}</span>
                                    </div>
                                    <div className="space-y-1">
                                        {getTasksForDay(date).map(task => (
                                            <div key={task.id} className={`rounded px-1 py-0.5 text-xs text-white truncate cursor-pointer ${STATUS_COLORS[task.status] || 'bg-gray-400'}`}>{task.title}</div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {viewMode === 'day' && (
                        <div className="min-w-[300px]">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg font-semibold">{format(currentDate, 'EEEE, MMMM d, yyyy')}</span>
                            </div>
                            <div className="space-y-2">
                                {getTasksForDay(currentDate).length === 0 && <div className="text-muted-foreground text-sm">No tasks for this day.</div>}
                                {getTasksForDay(currentDate).map(task => (
                                    <div key={task.id} className={`rounded px-2 py-2 text-sm text-white cursor-pointer ${STATUS_COLORS[task.status] || 'bg-gray-400'}`}>{task.title}</div>
                                ))}
                            </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

            {/* Modals */}
            {selectedEvent && <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
            <CreateEventModal open={showEventModal} onClose={() => setShowEventModal(false)} onSave={handleCreateEvent} />
        </div>
    );
};

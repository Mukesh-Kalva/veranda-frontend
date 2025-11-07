import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { BarChart, Calendar, Clock, FileText, Filter, LayoutList, PieChart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import apiClient from '@/api/client';

// Register Chart.js components
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// Data interfaces
interface DashboardMetrics {
    totalProjects: number;
    totalClients: number;
    activeProjects: number;
    quotesSent: number;
    projectStats: {
        completed: number;
        inProgress: number;
        onHold: number;
        notStarted: number;
    };
    taskPriority: {
        high: number;
        medium: number;
        low: number;
    };
}

interface DashboardTask {
    id: number;
    title: string;
    dueDate: string;
    priority: string;
    project: string;
    assignee: string;
    done: boolean;
    status: string;
    location: string;
    startDate?: string;
    description?: string;
    subtasks?: { id: number; title: string; completed: boolean }[];
    dependencies?: { id: number; type: string; title: string }[];
    comments?: { id: number; user: string; text: string; timestamp: string }[];
}

interface DashboardProject {
    id: number;
    name: string;
    status: string;
    tasks: { id: number; title: string; status: string }[];
    dueDate: string;
}

interface DashboardReport {
    id: number;
    name: string;
    date: string;
    type: string;
}

interface CalendarEvent {
    id: number | string;
    title: string;
    date: string;
    time: string;
    location: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

// ChartComponent with toggle functionality
const ChartComponent = ({
    data,
    title,
    chartType,
    onChartTypeChange
}: {
    data: { name: string; value: number; color: string }[];
    title: string;
    chartType: 'bar' | 'pie';
    onChartTypeChange: (type: 'bar' | 'pie') => void;
}) => {
    const barChartData = {
        labels: data.map((item) => item.name),
        datasets: [
            {
                label: title,
                data: data.map((item) => item.value),
                backgroundColor: data.map((item) => item.color),
                borderColor: data.map((item) => item.color),
                borderWidth: 1,
                borderRadius: 4,
                borderSkipped: false,
            },
        ],
    };

    const pieChartData = {
        labels: data.map((item) => item.name),
        datasets: [
            {
                data: data.map((item) => item.value),
                backgroundColor: data.map((item) => item.color),
                borderColor: ['#ffffff'],
                borderWidth: 2,
            },
        ],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                callbacks: {
                    label: (context: any) => `${context.label}: ${context.raw}%`,
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#374151',
                    font: {
                        size: 10, // Reduced font size for tablets
                    },
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f3f4f6',
                },
                ticks: {
                    color: '#374151',
                    font: {
                        size: 10, // Reduced font size for tablets
                    },
                    callback: function (value: any) {
                        return value + '%';
                    },
                },
            },
        },
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    boxWidth: 10, // Smaller legend box for tablets
                    padding: 12,
                    color: '#374151',
                    font: {
                        size: 10, // Reduced font size for tablets
                    },
                    generateLabels: (chart: any) => {
                        const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
                        const labels = original.call(this, chart);
                        labels.forEach((label: any, index: number) => {
                            const dataItem = data[index];
                            if (dataItem && typeof dataItem.value !== 'undefined') {
                                const value = dataItem.value;
                                label.text = `${label.text} ${value}%`;
                            }
                        });
                        return labels;
                    },
                },
            },
            tooltip: {
                callbacks: {
                    label: (context: any) => `${context.label}: ${context.raw}%`,
                },
            },
        },
    };

    return (
        <div className="h-full w-full">
            {chartType === 'bar' ? (
                <Bar data={barChartData} options={barOptions} />
            ) : (
                <Pie data={pieChartData} options={pieOptions} />
            )}
        </div>
    );
};

const ReportsDialog = ({ reports }: { reports: DashboardReport[] }) => {
    const [filteredReports, setFilteredReports] = useState(reports || []);
    const [filterVisible, setFilterVisible] = useState(false);
    const [reportTypeFilter, setReportTypeFilter] = useState('All');
    const [actionFeedback, setActionFeedback] = useState({ visible: false, message: '', type: '' });

    const handleFilter = (type: string) => {
        if (type === 'All') {
            setFilteredReports(reports || []);
        } else {
            setFilteredReports((reports || []).filter((report) => report?.type === type));
        }
        setReportTypeFilter(type);
        setFilterVisible(false);
        showFeedback(`Filtered by ${type}`);
    };

    const handlePreview = (report: any) => {
        showFeedback(`Previewing: ${report.name}`);
    };

    const handleDownload = (report: any) => {
        showFeedback(`Downloading: ${report.name}`);
    };

    const showFeedback = (message: string, type = 'info') => {
        setActionFeedback({ visible: true, message, type });
        setTimeout(() => {
            setActionFeedback({ visible: false, message: '', type: '' });
        }, 3000);
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-border bg-background text-foreground hover:bg-accent">
                    <FileText className="mr-2 h-4 w-4" />
                    View Reports
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[90%] md:max-w-[700px] bg-background border-border">
                {' '}
                {/* Adjusted max width for tablets */}
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-foreground">Project Reports</DialogTitle> {/* Smaller title font */}
                </DialogHeader>
                <div className="mt-3">
                    {actionFeedback.visible && <div className="mb-3 rounded-md bg-blue-100 p-2 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{actionFeedback.message}</div>}
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground">Available Reports</h3>
                        <div className="relative">
                            <Button
                                size="sm"
                                variant="outline"
                                className="border-border bg-background text-foreground hover:bg-accent"
                                onClick={() => setFilterVisible(!filterVisible)}
                            >
                                <Filter className="mr-2 h-3 w-3" />
                                Filter
                            </Button>
                            {filterVisible && (
                                <div className="absolute top-10 right-0 z-10 w-40 rounded-md border border-border bg-popover p-2 shadow-lg">
                                    <div className="space-y-1">
                                        {['All', 'Performance', 'Client', 'Budget', 'Resources'].map((type) => (
                                            <div
                                                key={type}
                                                className={`cursor-pointer rounded-md p-2 text-xs hover:bg-accent ${reportTypeFilter === type ? 'bg-accent text-accent-foreground' : 'text-popover-foreground'}`}
                                                onClick={() => handleFilter(type)}
                                            >
                                                {type}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2">
                        {(filteredReports || []).map((report) => (
                            <div
                                key={report?.id || Math.random()}
                                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:bg-accent"
                            >
                                <div className="flex items-center">
                                    <FileText className="mr-2 h-4 w-4 text-blue-500" />
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">{report?.name || 'Unnamed Report'}</h4>
                                        <p className="text-xs text-muted-foreground">Generated: {report?.date || 'Unknown date'}</p>
                                    </div>
                                </div>
                                <div className="flex space-x-1">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="border-border bg-background text-xs text-foreground hover:bg-accent"
                                        onClick={() => handlePreview(report || {})}
                                    >
                                        Preview
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="bg-blue-500 text-xs text-white hover:bg-blue-600"
                                        onClick={() => handleDownload(report || {})}
                                    >
                                        Download
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

const CalendarDialog = ({ events }: { events: CalendarEvent[] }) => {
    const [viewMode, setViewMode] = useState('Month');
    const [actionFeedback, setActionFeedback] = useState({ visible: false, message: '', type: '' });

    const handleViewChange = (mode: string) => {
        setViewMode(mode);
        showFeedback(`View changed to ${mode}`);
    };

    const handleDetailsClick = (event: any) => {
        showFeedback(`Viewing details for: ${event.title}`);
    };

    const showFeedback = (message: string, type = 'info') => {
        setActionFeedback({ visible: true, message, type });
        setTimeout(() => {
            setActionFeedback({ visible: false, message: '', type: '' });
        }, 3000);
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="mt-4 w-full border-border bg-background text-sm text-foreground hover:bg-accent">
                    <Calendar className="mr-2 h-4 w-4" />
                    View Calendar
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[90%] md:max-w-[700px] bg-background border-border">
                {' '}
                {/* Adjusted max width for tablets */}
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-foreground">Project Calendar</DialogTitle>
                </DialogHeader>
                <div className="mt-3">
                    {actionFeedback.visible && <div className="mb-3 rounded-md bg-blue-100 p-2 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">{actionFeedback.message}</div>}
                    <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground">Upcoming Events</h3>
                        <div className="flex space-x-1">
                            <Button
                                size="sm"
                                variant={viewMode === 'Day' ? 'default' : 'outline'}
                                className={
                                    viewMode === 'Day'
                                        ? 'bg-blue-500 text-xs text-white hover:bg-blue-600'
                                        : 'border-border bg-background text-xs text-foreground hover:bg-accent'
                                }
                                onClick={() => handleViewChange('Day')}
                            >
                                Day
                            </Button>
                            <Button
                                size="sm"
                                variant={viewMode === 'Week' ? 'default' : 'outline'}
                                className={
                                    viewMode === 'Week'
                                        ? 'bg-blue-500 text-xs text-white hover:bg-blue-600'
                                        : 'border-border bg-background text-xs text-foreground hover:bg-accent'
                                }
                                onClick={() => handleViewChange('Week')}
                            >
                                Week
                            </Button>
                            <Button
                                size="sm"
                                variant={viewMode === 'Month' ? 'default' : 'outline'}
                                className={
                                    viewMode === 'Month'
                                        ? 'bg-blue-500 text-xs text-white hover:bg-blue-600'
                                        : 'border-border bg-background text-xs text-foreground hover:bg-accent'
                                }
                                onClick={() => handleViewChange('Month')}
                            >
                                Month
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {(events || []).map((event) => (
                            <div
                                key={event?.id || Math.random()}
                                className="flex items-center justify-between rounded-lg border border-border bg-card p-3 hover:bg-accent"
                            >
                                <div className="flex items-center">
                                    <Clock className="mr-2 h-4 w-4 text-blue-500" />
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">{event?.title || 'Untitled Event'}</h4>
                                        <p className="text-xs text-muted-foreground">
                                            {event?.date || 'No date'} at {event?.time || 'No time'} - {event?.location || 'No location'}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-border bg-background text-xs text-foreground hover:bg-accent"
                                    onClick={() => handleDetailsClick(event || {})}
                                >
                                    Details
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

interface DashboardTask {
    id: number;
    title: string;
    dueDate: string;
    priority: string;
    project: string;
    assignee: string;
    done: boolean;
    status: string;
    location: string;
    startDate?: string;
    description?: string;
    subtasks?: { id: number; title: string; completed: boolean }[];
    dependencies?: { id: number; type: string; title: string }[];
    comments?: { id: number; user: string; text: string; timestamp: string }[];
}

const DashboardTaskDetailsDialog = ({ task, onClose }: { task: DashboardTask; onClose: () => void }) => {
    const [activeTab, setActiveTab] = useState('details');
    // Add mock subtasks, dependencies, comments, files, email if not present
    const subtasks = task.subtasks || [
        { id: 1, title: 'Subtask 1', completed: false },
        { id: 2, title: 'Subtask 2', completed: true },
    ];
    const dependencies = task.dependencies || [
        { id: 1, type: 'Blocking', title: 'Initial Design' },
    ];
    const comments = task.comments || [
        { id: 1, user: 'Jane Doe', text: 'Please review this task.', timestamp: '2025-04-15' },
    ];
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px] bg-background border-border">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-foreground">
                        <FileText className="h-5 w-5" />
                        {task?.title || 'Untitled Task'}
                    </DialogTitle>
                </DialogHeader>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
                    <TabsList className="grid w-full grid-cols-6 bg-muted border-border">
                        <TabsTrigger value="details" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Details</TabsTrigger>
                        <TabsTrigger value="subtasks" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Subtasks</TabsTrigger>
                        <TabsTrigger value="dependencies" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Dependencies</TabsTrigger>
                        <TabsTrigger value="comments" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Comments</TabsTrigger>
                        <TabsTrigger value="files" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Files</TabsTrigger>
                        <TabsTrigger value="email" className="data-[state=active]:bg-background data-[state=active]:text-foreground text-muted-foreground">Email</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details" className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                                <span className="inline-block rounded bg-muted px-2 py-1 text-xs font-medium text-foreground">{task?.status || 'Unknown'}</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Priority</h4>
                                <span className={`inline-block rounded px-2 py-1 text-xs font-medium ${
                                    (task?.priority || '').toLowerCase() === 'high' 
                                        ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                                        : (task?.priority || '').toLowerCase() === 'medium'
                                        ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                                        : 'bg-green-500/20 text-green-400 border border-green-500/30'
                                }`}>{task?.priority || 'Low'}</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Start Date</h4>
                                <p className="text-sm text-foreground">{task?.startDate || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Due Date</h4>
                                <p className="text-sm text-foreground">{task?.dueDate || 'No due date'}</p>
                            </div>
                            <div className="col-span-2">
                                <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                <p className="text-sm text-foreground">{task?.description || '-'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Project</h4>
                                <p className="text-sm text-foreground">{task?.project || 'No project'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Assignee</h4>
                                <p className="text-sm text-foreground">{task?.assignee || 'Unassigned'}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Address</h4>
                                <p className="text-sm text-foreground">{task?.location || 'No location'}</p>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="subtasks" className="py-4">
                        <ul className="space-y-2">
                            {(subtasks || []).map((sub: { id: number; title: string; completed: boolean }) => (
                                <li key={sub?.id || Math.random()} className="flex items-center gap-2">
                                    <input type="checkbox" checked={sub?.completed || false} readOnly className="accent-blue-500" />
                                    <span className={(sub?.completed || false) ? 'line-through text-muted-foreground' : 'text-foreground'}>{sub?.title || 'Untitled Subtask'}</span>
                                </li>
                            ))}
                        </ul>
                    </TabsContent>
                    <TabsContent value="dependencies" className="py-4">
                        <ul className="space-y-2">
                            {(dependencies || []).map((dep: { id: number; type: string; title: string }) => (
                                <li key={dep?.id || Math.random()} className="flex items-center gap-2">
                                    <span className="rounded bg-muted px-2 py-1 text-xs text-foreground">{dep?.type || 'Unknown'}</span>
                                    <span className="text-foreground">{dep?.title || 'Untitled Dependency'}</span>
                                </li>
                            ))}
                        </ul>
                    </TabsContent>
                    <TabsContent value="comments" className="py-4">
                        <ul className="space-y-2">
                            {(comments || []).map((c: { id: number; user: string; text: string; timestamp: string }) => (
                                <li key={c?.id || Math.random()}>
                                    <span className="font-medium text-foreground">{c?.user || 'Unknown User'}:</span> <span className="text-foreground">{c?.text || 'No comment'}</span>
                                    <span className="ml-2 text-xs text-muted-foreground">{c?.timestamp || 'Unknown time'}</span>
                                </li>
                            ))}
                        </ul>
                    </TabsContent>
                    <TabsContent value="files" className="py-4">
                        <div className="text-muted-foreground text-sm">No files attached.</div>
                    </TabsContent>
                    <TabsContent value="email" className="py-4">
                        <div className="text-muted-foreground text-sm">Email integration coming soon.</div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
};

const UpcomingTasks = ({ tasks, calendarEvents }: { tasks: DashboardTask[]; calendarEvents: CalendarEvent[] }) => {
    const [selectedTask, setSelectedTask] = useState<any>(null);
    return (
        <div className="flex h-full flex-col">
            <div className="flex-1 space-y-3 overflow-auto">
                {(tasks || []).map((task, index) => (
                    <div
                        key={task?.id || index}
                        className="flex items-center justify-between rounded-lg border border-border bg-muted p-3 transition-colors hover:bg-accent cursor-pointer"
                        onClick={() => setSelectedTask(task)}
                    >
                        <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <div>
                                <div className="text-sm font-medium text-foreground">{task?.title || 'Untitled Task'}</div>
                                <div className="text-xs text-muted-foreground">Due: {task?.dueDate || 'No due date'}</div>
                                <div className="text-xs text-muted-foreground">{task?.project || 'No project'} &mdash; <span className="italic">{task?.location || 'No location'}</span></div>
                            </div>
                        </div>
                        <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${(task?.priority || '').toLowerCase() === 'high'
                                ? 'border border-red-500/30 bg-red-500/20 text-red-400'
                                : (task?.priority || '').toLowerCase() === 'medium'
                                    ? 'border border-orange-500/30 bg-orange-500/20 text-orange-400'
                                    : 'border border-green-500/30 bg-green-500/20 text-green-400'
                                }`}
                        >
                            {task?.priority || 'Low'}
                        </span>
                    </div>
                ))}
            </div>
            <CalendarDialog events={calendarEvents} />
            {/* Task Details Dialog */}
            {selectedTask && (
                <DashboardTaskDetailsDialog task={selectedTask} onClose={() => setSelectedTask(null)} />
            )}
        </div>
    );
};

const KanbanBoard = ({ projects }: { projects: DashboardProject[] }) => {
    return (
        <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {' '}
            {/* Stack columns on tablets */}
            {['Todo', 'In Progress', 'Done'].map((status) => (
                <div key={status} className="rounded-lg border border-border bg-card p-3 shadow-sm">
                    <h3 className="mb-3 text-sm font-semibold text-foreground">{status}</h3>
                    {(projects || [])
                        .flatMap((project) => project?.tasks || [])
                        .filter((task) => task?.status === status)
                        .map((task) => (
                            <div
                                key={task?.id || Math.random()}
                                className="mb-2 rounded bg-muted p-2 text-sm text-foreground transition-all duration-300 hover:bg-accent hover:shadow-sm"
                            >
                                {task?.title || 'Untitled Task'}
                            </div>
                        ))}
                </div>
            ))}
        </div>
    );
};

const TaskList = ({ tasks }: { tasks: DashboardTask[] }) => {
    return (
        <div className="space-y-4">
            <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
                {' '}
                {/* Added overflow-x-auto for table */}
                <table className="w-full min-w-[600px]">
                    {' '}
                    {/* Set minimum width to prevent table collapse */}
                    <thead>
                        <tr className="border-b border-border bg-muted">
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Task</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Project</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Due Date</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Assignee</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Priority</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Status</th>
                            <th className="p-2 text-left text-xs font-semibold text-foreground">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(tasks || []).map((task, index) => (
                            <tr key={task?.id || index} className="border-b border-border hover:bg-muted">
                                <td className="p-2 text-sm text-foreground">{task?.title || 'Untitled Task'}</td>
                                <td className="p-2 text-sm text-foreground">{task?.project || 'No project'}</td>
                                <td className="p-2 text-sm text-foreground">{task?.dueDate || 'No due date'}</td>
                                <td className="p-2 text-sm text-foreground">{task?.assignee || 'Unassigned'}</td>
                                <td className="p-2">
                                    <span
                                        className={`rounded px-2 py-1 text-xs ${(task?.priority || '').toLowerCase() === 'high'
                                            ? 'bg-red-500/20 text-red-400'
                                            : (task?.priority || '').toLowerCase() === 'medium'
                                                ? 'bg-orange-500/20 text-orange-400'
                                                : 'bg-green-500/20 text-green-400'
                                            }`}
                                    >
                                        {task?.priority || 'Low'}
                                    </span>
                                </td>
                                <td className="p-2 text-sm text-foreground">{task?.status || 'Unknown'}</td>
                                <td className="p-2">
                                    <Button variant="outline" size="sm" className="border-border bg-background text-xs text-foreground hover:bg-accent">
                                        Edit
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const ProjectCalendar = ({ projects }: { projects: DashboardProject[] }) => {
    return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Project Deadlines</h3>
            {(projects || []).map((project) => (
                <div key={project?.id || Math.random()} className="mb-2">
                    <span className="text-sm text-foreground">{project?.name || 'Unnamed Project'}: </span>
                    <span className="text-sm text-muted-foreground">{project?.dueDate || 'No due date'}</span>
                </div>
            ))}
        </div>
    );
};

const GanttChart = ({ projects }: { projects: DashboardProject[] }) => {
    return (
        <div className="rounded-lg border border-border bg-card p-3 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-foreground">Project Timeline</h3>
            {(projects || []).map((project, index) => (
                <div key={project?.id || index} className="mb-3">
                    <div className="text-sm text-foreground">{project?.name || 'Unnamed Project'}</div>
                    <div className="h-5 rounded bg-blue-500" style={{ width: `${(index + 1) * 30}%` }}></div>
                    <div className="text-xs text-muted-foreground">Due: {project?.dueDate || 'No due date'}</div>
                </div>
            ))}
        </div>
    );
};

const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'INR' }).format(value);

export default function Dashboard() {
    // State for chart types - first chart defaults to bar, second defaults to pie
    const [projectChartType, setProjectChartType] = useState<'bar' | 'pie'>('bar');
    const [taskChartType, setTaskChartType] = useState<'bar' | 'pie'>('pie');
    
    // State for real data
    const [dashboardData, setDashboardData] = useState<{
        user: {
            name: string;
            email: string;
            role: string;
        };
        metrics: DashboardMetrics;
        upcomingTasks: DashboardTask[];
        recentProjects: DashboardProject[];
        reports: DashboardReport[];
        calendarEvents: CalendarEvent[];
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    // Redirect admin users to admin dashboard
    useEffect(() => {
        if (user && (user.role === 'admin' || user.role === 'administrator')) {
            navigate('/admin', { replace: true });
        }
    }, [user, navigate]);

    // Fetch dashboard data
    useEffect(() => {
        document.title = 'Dashboard - Veranda Pro';
        
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get('/dashboard/all-data');
                if (response.data.success) {
                    setDashboardData(response.data.data);
                } else {
                    setError('Failed to fetch dashboard data');
                }
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
                setError('Error loading dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Show loading state
    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex h-full min-h-screen flex-1 flex-col gap-4 rounded-xl bg-background p-4 sm:p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                            <p className="text-muted-foreground">Loading dashboard...</p>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Show error state
    if (error || !dashboardData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <div className="flex h-full min-h-screen flex-1 flex-col gap-4 rounded-xl bg-background p-4 sm:p-6">
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <p className="text-red-500 mb-4">{error || 'Failed to load dashboard data'}</p>
                            <button 
                                onClick={() => window.location.reload()} 
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full min-h-screen flex-1 flex-col gap-4 rounded-xl bg-background p-4 sm:p-6">
                {' '}
                {/* Reduced padding for tablets */}
                {/* User Greeting */}
                <div className="mb-3">
                    <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                        Welcome {dashboardData.user?.name || 'User'}, what's happening with your projects today?
                    </h1>
                    <p className="text-sm text-muted-foreground">Here's an overview of your Business</p>
                </div>
                {/* Metrics Cards */}
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                    {' '}
                    {/* 2 columns on tablets, 4 on desktop */}
                    {[
                        { title: 'Active Projects', value: dashboardData.metrics?.activeProjects || 0, href: '/project' },
                        { title: 'Quotes Sent', value: dashboardData.metrics?.quotesSent || 0, href: null },
                        { title: 'Active Tasks', value: dashboardData.metrics?.totalProjects || 0, href: '/tasks' },
                        { title: 'Unread Emails', value: dashboardData.metrics?.totalClients || 0, href: '/email' },

                    ].map((metric, index) => (
                        metric.href ? (
                            <Link key={index} to={metric.href} className="block">
                                <Card className="border-border bg-card shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer">
                                    <CardHeader>
                                        <CardTitle className="text-sm text-foreground sm:text-base dark:text-[rgb(43,127,255)]">{metric.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="overflow-hidden">
                                        <p className="truncate font-bold break-words text-foreground">{metric.value}</p>
                                    </CardContent>
                                </Card>
                            </Link>
                        ) : (
                        <Card
                            key={index}
                                className="border-border bg-card shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                        >
                            <CardHeader>
                                    <CardTitle className="text-sm text-foreground sm:text-base dark:text-[rgb(43,127,255)]">{metric.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="overflow-hidden">
                                    <p className="truncate font-bold break-words text-foreground">{metric.value}</p>
                            </CardContent>
                        </Card>
                        )
                    ))}
                </div>
                {/* Project Overview Section */}
                <div className="mb-4">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-foreground sm:text-xl">Project Overview</h2>
                        <ReportsDialog reports={dashboardData.reports} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
                        {' '}
                        {/* Stack charts on tablets */}
                        {/* Project Status Distribution */}
                        <Card className="border-border bg-card shadow-lg">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm text-foreground sm:text-base dark:text-[rgb(43,127,255)]">Project Status Distribution</CardTitle>
                                    <p className="text-xs text-muted-foreground">Current status of all projects</p>
                                </div>
                                <ToggleGroup type="single" value={projectChartType} onValueChange={(value) => value && setProjectChartType(value as 'bar' | 'pie')}>
                                    <ToggleGroupItem
                                        value="bar"
                                        size="sm"
                                        className="h-8 w-8 p-0 data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600 hover:bg-blue-50"
                                    >
                                        <BarChart className="h-4 w-4" />
                                    </ToggleGroupItem>
                                    <ToggleGroupItem
                                        value="pie"
                                        size="sm"
                                        className="h-8 w-8 p-0 data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600 hover:bg-blue-50"
                                    >
                                        <PieChart className="h-4 w-4" />
                                    </ToggleGroupItem>
                                </ToggleGroup>
                            </CardHeader>
                            <CardContent className="h-[250px] sm:h-[250px]">
                                {' '}
                                {/* Reduced chart height for tablets */}
                                <ChartComponent
                                    title="Project Status"
                                    chartType={projectChartType}
                                    onChartTypeChange={setProjectChartType}
                                    data={[
                                        { name: 'Not Started', value: dashboardData.metrics?.projectStats?.notStarted || 0, color: '#64748b' },
                                        { name: 'In Progress', value: dashboardData.metrics?.projectStats?.inProgress || 0, color: '#3b82f6' },
                                        { name: 'On Hold', value: dashboardData.metrics?.projectStats?.onHold || 0, color: '#f97316' },
                                        { name: 'Completed', value: dashboardData.metrics?.projectStats?.completed || 0, color: '#10b981' },
                                    ]}
                                />
                            </CardContent>
                        </Card>
                        {/* Task Priority Distribution */}
                        <Card className="border-border bg-card shadow-lg">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-sm text-foreground sm:text-base dark:text-[rgb(43,127,255)]">Task Status Distribution</CardTitle>
                                    <p className="text-xs text-muted-foreground">Tasks grouped by priority</p>
                                </div>
                                <ToggleGroup type="single" value={taskChartType} onValueChange={(value) => value && setTaskChartType(value as 'bar' | 'pie')}>
                                    <ToggleGroupItem 
                                        value="bar" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600 hover:bg-blue-50"
                                    >
                                        <BarChart className="h-4 w-4" />
                                    </ToggleGroupItem>
                                    <ToggleGroupItem 
                                        value="pie" 
                                        size="sm" 
                                        className="h-8 w-8 p-0 data-[state=on]:bg-blue-100 data-[state=on]:text-blue-600 hover:bg-blue-50"
                                    >
                                        <PieChart className="h-4 w-4" />
                                    </ToggleGroupItem>
                                </ToggleGroup>
                            </CardHeader>
                            <CardContent className="h-[250px] sm:h-[250px]">
                                {' '}
                                {/* Reduced chart height for tablets */}
                                <ChartComponent
                                    title="Task Priority"
                                    chartType={taskChartType}
                                    onChartTypeChange={setTaskChartType}
                                    data={[
                                        { name: 'Low', value: dashboardData.metrics?.taskPriority?.low || 0, color: '#10b981' },
                                        { name: 'Medium', value: dashboardData.metrics?.taskPriority?.medium || 0, color: '#f97316' },
                                        { name: 'High', value: dashboardData.metrics?.taskPriority?.high || 0, color: '#ef4444' },
                                    ]}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>
                {/* Upcoming Tasks */}
                <Card className="border-border bg-card shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-sm text-foreground sm:text-base dark:text-[rgb(43,127,255)]">Upcoming Tasks</CardTitle>
                        <p className="text-xs text-muted-foreground">Tasks that need your attention</p>
                    </CardHeader>
                    <CardContent>
                        <UpcomingTasks tasks={dashboardData.upcomingTasks} calendarEvents={dashboardData.calendarEvents} />
                    </CardContent>
                </Card>
                {/* Project Management Tabs */}
                
            </div>
        </AppLayout>
    );
}

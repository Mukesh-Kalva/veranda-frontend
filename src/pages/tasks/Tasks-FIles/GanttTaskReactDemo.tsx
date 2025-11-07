import React, { useState, useMemo, useEffect } from "react";
import "gantt-task-react/dist/index.css";
import { Gantt, Task as GanttTask, ViewMode } from "gantt-task-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Link, Calendar, Clock, BarChart3, Settings, ChevronLeft, ChevronRight, Download, ChevronDown } from "lucide-react";
import { addDays, subDays, addWeeks, subWeeks, addMonths, subMonths, format } from 'date-fns';
import { Task } from '../types';

// Helper function to format date as "Jan 9"
const formatDateShort = (date: Date): string => {
  return format(date, 'MMM d');
};

// Status colors matching SimpleGanttChart
const STATUS_COLORS: Record<string, string> = {
  'To Do': 'bg-gray-400',
  'In Progress': 'bg-blue-500',
  'Review': 'bg-amber-500',
  'Completed': 'bg-green-500',
};

// Convert Task to GanttTask for the gantt-task-react library
const convertTaskToGanttTask = (task: Task): GanttTask => {
  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'To Do': return '#9ca3af';
      case 'In Progress': return '#3b82f6';
      case 'Review': return '#f59e0b';
      case 'Completed': return '#10b981';
      default: return '#9ca3af';
    }
  };

  return {
    id: task.id.toString(),
    type: "task",
    name: task.title,
    start: new Date(task.startDate),
    end: new Date(task.dueDate),
    progress: task.progress || 0,
    isDisabled: false,
    dependencies: task.dependencies.map(dep => dep.fromTaskId?.toString() || '').filter(Boolean),
    styles: {
      backgroundColor: getStatusColor(task.status),
      progressColor: getStatusColor(task.status),
      progressSelectedColor: getStatusColor(task.status)
    }
  };
};



// Helper function to get status color
const getStatusColor = (status: string) => {
  switch (status) {
    case 'To Do': return '#9ca3af';
    case 'In Progress': return '#3b82f6';
    case 'Review': return '#f59e0b';
    case 'Completed': return '#10b981';
    default: return '#9ca3af';
  }
};

// Mock data using the same structure as other components
const mockTasks: Task[] = [
  {
    id: 1,
    title: 'Project Planning & Design',
    description: 'Complete initial project planning and architectural design phase',
    dueDate: '2025-01-15',
    startDate: '2025-01-01',
    priority: 'High',
    status: 'Completed',
    project: 'Skyline Tower',
    assignees: ['Jane Doe', 'John Smith'],
    dependencies: [],
    progress: 100,
    subtasks: [
      { id: 101, title: 'Site analysis and survey', completed: true, category: 'Planning' },
      { id: 102, title: 'Architectural design', completed: true, category: 'Design' },
      { id: 103, title: 'Structural engineering', completed: true, category: 'Engineering' },
      { id: 104, title: 'Client approval', completed: true, category: 'Approval' },
    ],
    customFields: { phase: 'Planning', budget: '$50,000', duration: '2 weeks' },
    tags: ['planning:blue', 'design:purple'],
    comments: [
      {
        id: 1,
        user: 'Jane Doe',
        text: 'Design phase completed successfully',
        timestamp: '2025-01-15',
        mentions: [],
        attachments: ['design-docs.pdf'],
      },
    ],
  },
  {
    id: 2,
    title: 'Site Preparation & Foundation',
    description: 'Prepare construction site and pour foundation',
    dueDate: '2025-02-28',
    startDate: '2025-01-16',
    priority: 'High',
    status: 'Completed',
    project: 'Skyline Tower',
    assignees: ['Michael Brown', 'Emily Johnson'],
    dependencies: [
      {
        id: 1,
        type: 'Blocking',
        title: 'Project Planning & Design',
        fromTaskId: 1,
        toTaskId: 2,
        critical: true,
      },
    ],
    progress: 100,
    subtasks: [
      { id: 201, title: 'Site clearing and grading', completed: true, category: 'Site Work' },
      { id: 202, title: 'Excavation', completed: true, category: 'Site Work' },
      { id: 203, title: 'Foundation formwork', completed: true, category: 'Foundation' },
      { id: 204, title: 'Concrete pouring', completed: true, category: 'Foundation' },
    ],
    customFields: { foundationType: 'Reinforced concrete', depth: '8 feet', area: '5000 sq ft' },
    tags: ['foundation:gray', 'site-work:green'],
    comments: [],
  },
  {
    id: 3,
    title: 'Structural Framework',
    description: 'Erect steel framework and structural elements',
    dueDate: '2025-04-15',
    startDate: '2025-03-01',
    priority: 'High',
    status: 'In Progress',
    project: 'Skyline Tower',
    assignees: ['John Smith', 'Michael Brown'],
    dependencies: [
      {
        id: 2,
        type: 'Blocking',
        title: 'Site Preparation & Foundation',
        fromTaskId: 2,
        toTaskId: 3,
        critical: true,
      },
    ],
    progress: 50,
    subtasks: [
      { id: 301, title: 'Steel delivery and inspection', completed: true, category: 'Materials' },
      { id: 302, title: 'Column installation', completed: true, category: 'Structural' },
      { id: 303, title: 'Beam installation', completed: false, category: 'Structural' },
      { id: 304, title: 'Floor decking', completed: false, category: 'Structural' },
    ],
    customFields: { steelType: 'A36', floors: '15', height: '180 feet' },
    tags: ['structural:orange', 'steel:gray'],
    comments: [],
  },
  {
    id: 4,
    title: 'Mechanical Systems Installation',
    description: 'Install HVAC, electrical, and plumbing systems',
    dueDate: '2025-06-30',
    startDate: '2025-05-01',
    priority: 'Medium',
    status: 'To Do',
    project: 'Skyline Tower',
    assignees: ['Emily Johnson', 'David Chen'],
    dependencies: [
      {
        id: 3,
        type: 'Blocking',
        title: 'Structural Framework',
        fromTaskId: 3,
        toTaskId: 4,
        critical: false,
      },
    ],
    progress: 0,
    subtasks: [
      { id: 401, title: 'HVAC ductwork', completed: false, category: 'Mechanical' },
      { id: 402, title: 'Electrical wiring', completed: false, category: 'Electrical' },
      { id: 403, title: 'Plumbing installation', completed: false, category: 'Plumbing' },
      { id: 404, title: 'System testing', completed: false, category: 'Testing' },
    ],
    customFields: { hvacType: 'VAV', electricalLoad: '500kW', plumbingFixtures: '150' },
    tags: ['mechanical:blue', 'electrical:yellow'],
    comments: [],
  },
  {
    id: 5,
    title: 'Interior Finishing',
    description: 'Complete interior finishes and fixtures',
    dueDate: '2025-08-15',
    startDate: '2025-07-01',
    priority: 'Medium',
    status: 'To Do',
    project: 'Skyline Tower',
    assignees: ['Lisa Wang', 'Sarah Wilson'],
    dependencies: [
      {
        id: 4,
        type: 'Blocking',
        title: 'Mechanical Systems Installation',
        fromTaskId: 4,
        toTaskId: 5,
        critical: false,
      },
    ],
    progress: 0,
    subtasks: [
      { id: 501, title: 'Drywall installation', completed: false, category: 'Interior' },
      { id: 502, title: 'Flooring installation', completed: false, category: 'Interior' },
      { id: 503, title: 'Paint and finishes', completed: false, category: 'Interior' },
      { id: 504, title: 'Fixture installation', completed: false, category: 'Interior' },
    ],
    customFields: { flooringType: 'Hardwood', paintColor: 'Neutral', fixtures: 'Premium' },
    tags: ['interior:purple', 'finishes:gold'],
    comments: [],
  },
  // Add tasks for a second project to demonstrate grouping
  {
    id: 6,
    title: 'Marketing Campaign Planning',
    description: 'Plan and design marketing campaign for new product launch',
    dueDate: '2025-02-15',
    startDate: '2025-01-20',
    priority: 'High',
    status: 'In Progress',
    project: 'Marketing Campaign',
    assignees: ['Marketing Team'],
    dependencies: [],
    progress: 60,
    subtasks: [],
    customFields: {},
    tags: [],
    comments: [],
  },
  {
    id: 7,
    title: 'Social Media Strategy',
    description: 'Develop comprehensive social media strategy',
    dueDate: '2025-03-01',
    startDate: '2025-02-16',
    priority: 'Medium',
    status: 'To Do',
    project: 'Marketing Campaign',
    assignees: ['Social Media Manager'],
    dependencies: [
      {
        id: 5,
        type: 'Blocking',
        title: 'Marketing Campaign Planning',
        fromTaskId: 6,
        toTaskId: 7,
        critical: false,
      },
    ],
    progress: 0,
    subtasks: [],
    customFields: {},
    tags: [],
    comments: [],
  }
];

interface GanttTaskReactDemoProps {
  tasks?: Task[];
}

export default function GanttTaskReactDemo({ tasks: propTasks }: GanttTaskReactDemoProps) {
  const [tasks, setTasks] = useState<Task[]>(propTasks || mockTasks);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Week);
  const [collapsedProjects, setCollapsedProjects] = useState<Record<string, boolean>>({});

  // Update tasks when propTasks change
  useEffect(() => {
    if (propTasks) {
      setTasks(propTasks);
    }
  }, [propTasks]);

  // Theme change detection and style reapplication
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          // Force re-render of Gantt component when theme changes
          const ganttContainer = document.querySelector('.gantt-container') as HTMLElement | null;
          if (ganttContainer) {
            // Trigger a small reflow to force style reapplication
            ganttContainer.style.display = 'none';
            setTimeout(() => {
              ganttContainer.style.display = '';
            }, 10);
          }
        }
      });
    });

    // Observe theme changes on html element
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, []);

  // Inject dark mode styles for Gantt table using actual class names
  useEffect(() => {
    function injectGanttTableDarkStyles() {
      if (typeof document !== 'undefined') {
        const existingStyle = document.getElementById('gantt-table-darkmode-styles');
        if (existingStyle) existingStyle.remove();
        const styleElement = document.createElement('style');
        styleElement.id = 'gantt-table-darkmode-styles';
        styleElement.textContent = `
          [data-theme="dark"] ._3_ygE,
          .dark ._3_ygE {
            background-color: hsl(var(--card)) !important;
            color: hsl(var(--foreground)) !important;
          }
          [data-theme="dark"] ._1nBOt,
          .dark ._1nBOt {
            background-color: hsl(var(--muted)) !important;
            color: hsl(var(--muted-foreground)) !important;
          }
          [data-theme="dark"] ._WuQ0f,
          .dark ._WuQ0f {
            color: hsl(var(--muted-foreground)) !important;
            background-color: hsl(var(--muted)) !important;
            border-color: hsl(var(--border)) !important;
          }
          [data-theme="dark"] ._34SS0,
          .dark ._34SS0 {
            background-color: hsl(var(--card)) !important;
            color: hsl(var(--foreground)) !important;
            border-bottom: 1px solid hsl(var(--border)) !important;
          }
          [data-theme="dark"] ._34SS0:nth-child(even),
          .dark ._34SS0:nth-child(even) {
            background-color: hsl(var(--muted) / 0.2) !important;
          }
          [data-theme="dark"] ._34SS0:hover,
          .dark ._34SS0:hover {
            background-color: hsl(var(--muted)) !important;
          }
          [data-theme="dark"] ._3lLk3,
          .dark ._3lLk3 {
            color: hsl(var(--foreground)) !important;
            border-color: hsl(var(--border)) !important;
          }
        `;
        document.head.appendChild(styleElement);
      }
    }
    injectGanttTableDarkStyles();
    // Re-inject on theme change
    const observer = new MutationObserver(() => {
      injectGanttTableDarkStyles();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class']
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
    return () => observer.disconnect();
  }, []);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDependencyDialogOpen, setIsDependencyDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    progress: 0,
    priority: "Medium",
    status: "To Do",
    assignees: [],
    description: "",
    tags: [],
    project: "Skyline Tower",
    dependencies: [],
    subtasks: [],
    customFields: {},
    comments: []
  });

  // Add state for navigation and filtering
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filterProject, setFilterProject] = useState<string>('all');

  // Convert tasks to project groups with child tasks, respecting collapsed state and project filter
  const ganttTasks = useMemo(() => {
    // Filter tasks based on selected project
    const filteredTasks = filterProject === 'all'
      ? tasks
      : tasks.filter(task => task.project === filterProject);

    // Group tasks by project
    const groupedTasks = filteredTasks.reduce((acc, task) => {
      if (!acc[task.project]) {
        acc[task.project] = [];
      }
      acc[task.project].push(task);
      return acc;
    }, {} as Record<string, Task[]>);

    const projectGroups: GanttTask[] = [];

    Object.entries(groupedTasks).forEach(([projectName, projectTasks]) => {
      // Calculate project start and end dates
      const startDates = projectTasks.map(t => new Date(t.startDate));
      const endDates = projectTasks.map(t => new Date(t.dueDate));
      const projectStart = new Date(Math.min(...startDates.map(d => d.getTime())));
      const projectEnd = new Date(Math.max(...endDates.map(d => d.getTime())));

      // Calculate overall project progress
      const totalProgress = projectTasks.reduce((sum, task) => sum + (task.progress || 0), 0);
      const averageProgress = projectTasks.length > 0 ? totalProgress / projectTasks.length : 0;

      // Create project group
      const projectGroup: GanttTask = {
        id: `project-${projectName}`,
        type: "project",
        name: projectName,
        start: projectStart,
        end: projectEnd,
        progress: averageProgress,
        isDisabled: false,
        dependencies: [],
        hideChildren: collapsedProjects[projectName] || false, // This controls if children are collapsed
        styles: {
          backgroundColor: '#f8fafc',
          progressColor: '#3b82f6',
          progressSelectedColor: '#10b981',
        }
      };

      // Add project group
      projectGroups.push(projectGroup);

      // Only add child tasks if project is not collapsed
      if (!collapsedProjects[projectName]) {
        const childTasks: GanttTask[] = projectTasks.map(task => ({
          id: task.id.toString(),
          type: "task",
          name: task.title,
          start: new Date(task.startDate),
          end: new Date(task.dueDate),
          progress: task.progress || 0,
          isDisabled: false,
          dependencies: task.dependencies.map(dep => dep.fromTaskId?.toString() || '').filter(Boolean),
          styles: {
            backgroundColor: getStatusColor(task.status),
            progressColor: getStatusColor(task.status),
            progressSelectedColor: getStatusColor(task.status)
          }
        }));
        projectGroups.push(...childTasks);
      }
    });

    return projectGroups;
  }, [tasks, collapsedProjects, filterProject]);

  // Toggle project collapse state
  const toggleProject = (projectName: string) => {
    setCollapsedProjects(prev => ({
      ...prev,
      [projectName]: !prev[projectName]
    }));
  };

  // Expand all projects
  const expandAllProjects = () => {
    setCollapsedProjects({});
  };

  // Collapse all projects
  const collapseAllProjects = () => {
    const allProjects = Array.from(new Set(tasks.map(t => t.project)));
    const collapsedState = allProjects.reduce((acc, project) => {
      acc[project] = true;
      return acc;
    }, {} as Record<string, boolean>);
    setCollapsedProjects(collapsedState);
  };

  // Handle project group click
  const handleProjectClick = (task: GanttTask) => {
    if (task.type === "project") {
      const projectName = task.name;
      toggleProject(projectName);
    }
  };

  // Handle expander click for project groups
  const handleExpanderClick = (task: GanttTask) => {
    if (task.type === "project") {
      const projectName = task.name;
      toggleProject(projectName);
    }
  };

  // Custom list columns for the Gantt chart
  const listColumns = [
    {
      id: 'title',
      label: 'Task',
      value: (task: Task) => task.title,
      width: 180,
    },
    {
      id: 'project',
      label: 'Project',
      value: (task: Task) => task.project,
      width: 120,
    },
    {
      id: 'dueDate',
      label: 'Due Date',
      value: (task: Task) => task.dueDate,
      width: 110,
    },
    {
      id: 'startDate',
      label: 'Start Date',
      value: (task: Task) => task.startDate,
      width: 110,
    },
    {
      id: 'assignees',
      label: 'Assignees',
      value: (task: Task) => task.assignees?.join(', ') || '',
      width: 120,
    },
    {
      id: 'priority',
      label: 'Priority',
      value: (task: Task) => task.priority,
      width: 90,
    },
    {
      id: 'status',
      label: 'Status',
      value: (task: Task) => task.status,
      width: 100,
    },
    {
      id: 'description',
      label: 'Description',
      value: (task: Task) => task.description,
      width: 200,
    },
    {
      id: 'tags',
      label: 'Tags',
      value: (task: Task) => task.tags?.map(tag => tag.split(':')[0]).join(', '),
      width: 120,
    },
    {
      id: 'subtasks',
      label: 'Subtasks',
      value: (task: Task) => `${task.subtasks?.filter(st => st.completed).length || 0}/${task.subtasks?.length || 0}`,
      width: 90,
    },
    {
      id: 'dependencies',
      label: 'Dependencies',
      value: (task: Task) => task.dependencies?.length || 0,
      width: 90,
    },
    {
      id: 'comments',
      label: 'Comments',
      value: (task: Task) => task.comments?.length || 0,
      width: 90,
    },
  ];

  // Task movement and editing handlers
  const handleDateChange = (ganttTask: GanttTask, children: GanttTask[]) => {
    // Update the task's start and end dates in state
    setTasks(prevTasks => prevTasks.map(t =>
      t.id.toString() === ganttTask.id
        ? {
            ...t,
            startDate: ganttTask.start.toISOString().split('T')[0],
            dueDate: ganttTask.end.toISOString().split('T')[0],
          }
        : t
    ));
    return true;
  };

  const handleProgressChange = (ganttTask: GanttTask, children: GanttTask[]) => {
    setTasks(prevTasks => prevTasks.map(t =>
      t.id.toString() === ganttTask.id
        ? {
            ...t,
            progress: ganttTask.progress,
          }
        : t
    ));
    return true;
  };

  const handleTaskSelect = (task: GanttTask) => {
    // Don't handle project group selection here - let onExpanderClick handle it
    if (task.type === "project") {
      return;
    }

    // Otherwise, select the task
    const selectedTask = tasks.find(t => t.id.toString() === task.id);
    setSelectedTask(selectedTask || null);
  };

  const handleTaskDoubleClick = (task: GanttTask) => {
    // Don't allow editing project groups
    if (task.type === "project") {
      return;
    }

    const taskToEdit = tasks.find(t => t.id.toString() === task.id);
    if (taskToEdit) {
      setEditingTask(taskToEdit);
      setIsEditDialogOpen(true);
    }
  };

  // Add new task
  const handleAddTask = () => {
    if (!newTask.title) return;

    const task: Task = {
      id: Date.now(),
      title: newTask.title,
      startDate: newTask.startDate || new Date().toISOString().split('T')[0],
      dueDate: newTask.dueDate || new Date().toISOString().split('T')[0],
      progress: newTask.progress || 0,
      assignees: newTask.assignees || [],
      priority: newTask.priority || "Medium",
      status: newTask.status || "To Do",
      description: newTask.description || "",
      tags: newTask.tags || [],
      project: newTask.project || "Skyline Tower",
      dependencies: newTask.dependencies || [],
      subtasks: newTask.subtasks || [],
      customFields: newTask.customFields || {},
      comments: newTask.comments || []
    };

    setTasks(prev => [...prev, task]);
    setNewTask({
      title: "",
      startDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      progress: 0,
      priority: "Medium",
      status: "To Do",
      assignees: [],
      description: "",
      tags: [],
      project: "Skyline Tower",
      dependencies: [],
      subtasks: [],
      customFields: {},
      comments: []
    });
  };

  // Edit task
  const handleEditTask = () => {
    if (!editingTask) return;

    setTasks(prev =>
      prev.map(t =>
        t.id === editingTask.id ? editingTask : t
      )
    );
    setIsEditDialogOpen(false);
    setEditingTask(null);
  };

  // Delete task
  const handleDeleteTask = (taskId: number) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTask(null);
  };

  // Add dependency
  const handleAddDependency = (fromTaskId: number, toTaskId: number) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === toTaskId
          ? {
              ...t,
              dependencies: [...t.dependencies, {
                id: Date.now(),
                type: 'Blocking',
                title: tasks.find(task => task.id === fromTaskId)?.title || '',
                fromTaskId,
                toTaskId,
                critical: false
              }]
            }
          : t
      )
    );
  };

  // Remove dependency
  const handleRemoveDependency = (taskId: number, dependencyId: number) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? { ...t, dependencies: t.dependencies.filter(d => d.id !== dependencyId) }
          : t
      )
    );
  };

  // Get task dependencies
  const getTaskDependencies = (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    return task?.dependencies || [];
  };

  // Get dependent tasks
  const getDependentTasks = (taskId: number) => {
    return tasks.filter(t => t.dependencies.some(d => d.fromTaskId === taskId));
  };

  // Navigation functions
  const goToPrevious = () => {
    if (viewMode === ViewMode.Hour) setCurrentDate(subDays(currentDate, 1));
    else if (viewMode === ViewMode.QuarterDay) setCurrentDate(subDays(currentDate, 1));
    else if (viewMode === ViewMode.HalfDay) setCurrentDate(subDays(currentDate, 1));
    else if (viewMode === ViewMode.Day) setCurrentDate(subDays(currentDate, 1));
    else if (viewMode === ViewMode.Week) setCurrentDate(subWeeks(currentDate, 1));
    else if (viewMode === ViewMode.Month) setCurrentDate(subMonths(currentDate, 1));
    else if (viewMode === ViewMode.Year) setCurrentDate(subMonths(currentDate, 12));
  };

  const goToNext = () => {
    if (viewMode === ViewMode.Hour) setCurrentDate(addDays(currentDate, 1));
    else if (viewMode === ViewMode.QuarterDay) setCurrentDate(addDays(currentDate, 1));
    else if (viewMode === ViewMode.HalfDay) setCurrentDate(addDays(currentDate, 1));
    else if (viewMode === ViewMode.Day) setCurrentDate(addDays(currentDate, 1));
    else if (viewMode === ViewMode.Week) setCurrentDate(addWeeks(currentDate, 1));
    else if (viewMode === ViewMode.Month) setCurrentDate(addMonths(currentDate, 1));
    else if (viewMode === ViewMode.Year) setCurrentDate(addMonths(currentDate, 12));
  };

  const goToToday = () => setCurrentDate(new Date());

  // Unique projects for dropdown
  const projects = useMemo(() => {
    return Array.from(new Set(tasks.map(t => t.project)));
  }, [tasks]);

  // Get filtered projects (projects that have tasks after filtering)
  const filteredProjects = useMemo(() => {
    const filteredTasks = filterProject === 'all'
      ? tasks
      : tasks.filter(task => task.project === filterProject);
    return Array.from(new Set(filteredTasks.map(t => t.project)));
  }, [tasks, filterProject]);

  // Calculate optimal width for project dropdown based on longest project name
  const projectDropdownWidth = useMemo(() => {
    const allProjectNames = ['All Projects', ...projects];
    const maxLength = Math.max(...allProjectNames.map(name => name.length));
    // Base width of 160px + additional width based on character count
    // Each character adds approximately 8px, with a minimum of 160px and maximum of 350px
    const calculatedWidth = Math.max(160, Math.min(350, 160 + (maxLength * 8)));
    return `${calculatedWidth}px`;
  }, [projects]);

  // Calculate responsive column width based on view mode
  const responsiveColumnWidth = useMemo(() => {
    switch (viewMode) {
      case ViewMode.Hour:
        return 120; // Very wide columns for hour view to show time clearly
      case ViewMode.QuarterDay:
        return 100; // Wide columns for quarter day view
      case ViewMode.HalfDay:
        return 90; // Wide columns for half day view
      case ViewMode.Day:
        return 80; // Wider columns for day view to show dates clearly
      case ViewMode.Week:
        return 60; // Medium width for week view
      case ViewMode.Month:
        return 80; // Increased width for month view for better readability
      case ViewMode.Year:
        return 60; // Increased width for year view for better readability
      default:
        return 60;
    }
  }, [viewMode]);

  return (
    <div className="space-y-6">
      {/* Gantt Chart Card */}
      <Card className="border-border bg-card  w-305 ">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <CardTitle className="text-lg font-semibold text-foreground">
              Gantt Chart
              {filterProject !== 'all' && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  (Filtered: {filterProject})
                </span>
              )}
            </CardTitle>
            <div className="flex flex-wrap gap-2 items-center">
              <Select value={filterProject} onValueChange={setFilterProject}>
                <SelectTrigger
                  className="h-9 border-border bg-card text-sm"
                  style={{ width: projectDropdownWidth }}
                  title={filterProject === 'all' ? 'All Projects' : filterProject}
                >
                  <SelectValue placeholder="Project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map(p => (
                    <SelectItem key={p} value={p} title={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={viewMode} onValueChange={v => setViewMode(v as ViewMode)}>
                <SelectTrigger className="h-9 w-[140px] border-border bg-card text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ViewMode.Hour}>Hour</SelectItem>
                  <SelectItem value={ViewMode.QuarterDay}>Quarter of Day</SelectItem>
                  <SelectItem value={ViewMode.HalfDay}>Half of Day</SelectItem>
                  <SelectItem value={ViewMode.Day}>Day</SelectItem>
                  <SelectItem value={ViewMode.Week}>Week</SelectItem>
                  <SelectItem value={ViewMode.Month}>Month</SelectItem>
                  <SelectItem value={ViewMode.Year}>Year</SelectItem>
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

              <Button variant="outline" size="sm" onClick={expandAllProjects} className="h-9 px-3 text-xs">
                <ChevronDown className="h-4 w-4 mr-1" />
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAllProjects} className="h-9 px-3 text-xs">
                <ChevronRight className="h-4 w-4 mr-1" />
                Collapse All
              </Button>
              {filterProject !== 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilterProject('all')}
                  className="h-9 px-3 text-xs"
                >
                  Clear Filter
                </Button>
              )}
              {/* <Button variant="outline" size="sm" className="h-9 px-3 text-xs" title="Download as PNG">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button> */}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {ganttTasks.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-center">
              <div className="space-y-2">
                <div className="text-muted-foreground text-lg">
                  {filterProject !== 'all'
                    ? `No tasks found for project "${filterProject}"`
                    : 'No tasks available'
                  }
                </div>
                {filterProject !== 'all' && (
                  <Button
                    variant="outline"
                    onClick={() => setFilterProject('all')}
                    className="mt-2"
                  >
                    Show All Projects
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
                <Gantt
                  tasks={ganttTasks}
                  viewMode={viewMode}
                  onDateChange={handleDateChange}
                  onProgressChange={handleProgressChange}
                  onDoubleClick={handleTaskDoubleClick}
                  onSelect={handleTaskSelect}
                  onExpanderClick={handleExpanderClick}
                  listCellWidth={"160px"}
                  columnWidth={responsiveColumnWidth}
                  rowHeight={40}
                  headerHeight={50}
                  barFill={70}
                  barCornerRadius={6}
                  barProgressColor="#3b82f6"
                  barProgressSelectedColor="#10b981"
                  barBackgroundColor="#e5e7eb"
                  barBackgroundSelectedColor="#d1d5db"
                  projectProgressColor="#8b5cf6"
                  projectProgressSelectedColor="#7c3aed"
                  projectBackgroundColor="#f3f4f6"
                  projectBackgroundSelectedColor="#e5e7eb"
                  todayColor="#ef4444"
                  arrowColor="#6b7280"
                  arrowIndent={20}
                  fontFamily="Inter, system-ui, sans-serif"
                  fontSize="13px"
                  locale="en"
                  TooltipContent={({ task }) => (
                    <div className="bg-popover p-4 border rounded-lg shadow-xl max-w-sm">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-popover-foreground text-sm">{task.name}</h4>
                          {task.type === "project" && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                              Project
                            </span>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3 mr-2" />
                            <span>{formatDateShort(task.start)} - {formatDateShort(task.end)}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">Progress</span>
                            <span className="text-xs font-medium text-popover-foreground">{task.progress}%</span>
                          </div>

                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>

                        {task.dependencies && task.dependencies.length > 0 && (
                          <div className="flex items-center text-xs text-primary">
                            <Link className="h-3 w-3 mr-2" />
                            <span>{task.dependencies.length} dependencies</span>
                          </div>
                        )}

                        {task.type === "project" && (
                          <div className="flex items-center text-xs text-blue-600 bg-blue-50 dark:bg-blue-950/20 px-2 py-1 rounded">
                            <ChevronDown className="h-3 w-3 mr-1" />
                            <span>Click to {collapsedProjects[task.name] ? 'expand' : 'collapse'} project</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                />

            </div>
          )}
        </CardContent>
      </Card>

      {/* Add New Task Section */}

      {/* Edit Task Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Task Name</Label>
                  <Input
                    id="edit-name"
                    value={editingTask.title}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, title: e.target.value } : null)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-assignee">Assignee</Label>
                  <Input
                    id="edit-assignee"
                    value={editingTask.assignees.join(', ')}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, assignees: e.target.value.split(',').map(name => name.trim()) } : null)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-priority">Priority</Label>
                  <Select
                    value={editingTask.priority}
                    onValueChange={(value) => setEditingTask(prev => prev ? { ...prev, priority: value as any } : null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={editingTask.status}
                    onValueChange={(value) => setEditingTask(prev => prev ? { ...prev, status: value as any } : null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="To Do">To Do</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Review">Review</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-start">Start Date</Label>
                  <Input
                    id="edit-start"
                    type="date"
                    value={editingTask.startDate}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, startDate: e.target.value } : null)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-end">End Date</Label>
                  <Input
                    id="edit-end"
                    type="date"
                    value={editingTask.dueDate}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, dueDate: e.target.value } : null)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={editingTask.description || ""}
                  onChange={(e) => setEditingTask(prev => prev ? { ...prev, description: e.target.value } : null)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleEditTask}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dependencies Dialog */}
      <Dialog open={isDependencyDialogOpen} onOpenChange={setIsDependencyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage Dependencies</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Current Dependencies</h4>
                {getTaskDependencies(selectedTask.id).length > 0 ? (
                  <div className="space-y-2">
                    {getTaskDependencies(selectedTask.id).map((dep) => (
                      <div key={dep?.id} className="flex items-center justify-between p-2 border rounded">
                        <span>{dep?.title}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveDependency(selectedTask.id, dep?.id || 0)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No dependencies</p>
                )}
              </div>

              <div>
                <h4 className="font-medium mb-2">Add New Dependency</h4>
                <div className="flex gap-2">
                  <Select onValueChange={(value) => {
                    if (value && value !== selectedTask.id.toString()) {
                      handleAddDependency(selectedTask.id, parseInt(value, 10));
                    }
                  }}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select task to depend on" />
                    </SelectTrigger>
                    <SelectContent>
                      {tasks
                        .filter(t => t.id !== selectedTask.id && !selectedTask.dependencies?.some(d => d.fromTaskId === t.id))
                        .map((task) => (
                          <SelectItem key={task.id} value={task.id.toString()}>
                            {task.title}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Tasks That Depend On This</h4>
                {getDependentTasks(selectedTask.id).length > 0 ? (
                  <div className="space-y-2">
                    {getDependentTasks(selectedTask.id).map((dep) => (
                      <div key={dep.id} className="p-2 border rounded">
                        <span>{dep.title}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No tasks depend on this task</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Comprehensive Dark Mode Gantt Chart Styles
const ganttStyles = `
  /* Base Gantt Container Styles */
  .gantt-container {
    background-color: hsl(var(--background)) !important;
    color: hsl(var(--foreground)) !important;
    border-radius: 8px !important;
    overflow: hidden !important;
    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1) !important;
    min-width: 800px !important;
  }

  /* Task List Table Styles */
  .gantt-table {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
    min-width: 300px !important;
  }

  .gantt-table-header {
    background-color: hsl(var(--muted)) !important;
    color: hsl(var(--muted-foreground)) !important;
    border-color: hsl(var(--border)) !important;
    font-weight: 600 !important;
    font-size: 12px !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
  }

  .gantt-table-row {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
    transition: background-color 0.2s ease !important;
  }

  .gantt-table-row:nth-child(even) {
    background-color: hsl(var(--muted) / 0.3) !important;
  }

  .gantt-table-row:hover {
    background-color: hsl(var(--muted)) !important;
  }

  .gantt-table-cell {
    color: hsl(var(--foreground)) !important;
    border-color: hsl(var(--border)) !important;
    padding: 8px 12px !important;
    font-size: 13px !important;
    vertical-align: middle !important;
  }

  /* Chart Area Styles */
  .gantt-chart {
    background-color: hsl(var(--background)) !important;
    border-color: hsl(var(--border)) !important;
    min-width: 500px !important;
    overflow-x: auto !important;
  }

  .gantt-chart-header {
    background-color: hsl(var(--muted)) !important;
    color: hsl(var(--muted-foreground)) !important;
    border-color: hsl(var(--border)) !important;
    font-weight: 600 !important;
    font-size: 12px !important;
  }

  .gantt-chart-header-cell {
    color: hsl(var(--foreground)) !important;
    border-color: hsl(var(--border)) !important;
    min-width: 0px !important;
    padding: 8px 4px !important;
    font-size: 11px !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    text-align: center !important;
    font-weight: 500 !important;
  }

  .gantt-chart-row {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
    min-height: 32px !important;
    transition: background-color 0.2s ease !important;
  }

  .gantt-chart-row:nth-child(even) {
    background-color: hsl(var(--muted) / 0.3) !important;
  }

  .gantt-chart-row:hover {
    background-color: hsl(var(--muted)) !important;
  }

  /* Task Bar Styles */
  .gantt-task {
    min-width: 20px !important;
    border-radius: 4px !important;
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05) !important;
    transition: all 0.2s ease !important;
  }

  .gantt-task:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1) !important;
  }

  /* Task Colors by Status */
  .gantt-task[data-status="To Do"] {
    background-color: #9ca3af !important;
    border-color: #9ca3af !important;
  }

  .gantt-task[data-status="In Progress"] {
    background-color: #3b82f6 !important;
    border-color: #3b82f6 !important;
  }

  .gantt-task[data-status="Review"] {
    background-color: #f59e0b !important;
    border-color: #f59e0b !important;
  }

  .gantt-task[data-status="Completed"] {
    background-color: #10b981 !important;
    border-color: #10b981 !important;
  }

  /* Project Group Styling */
  .gantt-task[data-type="project"] {
    background-color: hsl(var(--muted)) !important;
    border-color: hsl(var(--border)) !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    border-left: 4px solid hsl(var(--primary)) !important;
  }

  .gantt-task[data-type="project"]:hover {
    background-color: hsl(var(--muted) / 0.8) !important;
    opacity: 0.9 !important;
  }

  .gantt-task[data-type="project"] .gantt-task-progress {
    background-color: hsl(var(--primary) / 0.3) !important;
  }

  /* Progress Bar Styling */
  .gantt-task-progress {
    background-color: rgba(255, 255, 255, 0.2) !important;
    border-radius: 2px !important;
  }

  /* Today Line Styling */
  .gantt-today-line {
    stroke: #ef4444 !important;
    stroke-width: 2px !important;
    stroke-dasharray: 5,5 !important;
  }
  
  /* Hide today line width - keep only height */
  .gantt-container svg g.today rect {
    width: 0 !important;
  }
  
  /* Target specific today rect element with x=5460 */
  .gantt-container svg g.grid g.gridBody g.today rect[x="5460"] {
    width: 0 !important;
  }
  
  /* Alternative selector for the specific today rect */
  .gantt-container svg rect[fill="#3b82f6"][x="5460"][y="0"] {
    width: 0 !important;
  }
  
  /* More specific selectors for the today line */
  .gantt-container svg g.today rect {
    width: 0 !important;
    display: none !important;
  }
  
  /* Target by exact coordinates and fill color */
  .gantt-container svg rect[x="5460"][y="0"][width="60"][height="640"][fill="#3b82f6"] {
    width: 0 !important;
    display: none !important;
  }
  
  /* Universal selector for any rect with these exact attributes */
  svg rect[fill="#3b82f6"] {
    width: 0 !important;
  }
  
  /* Most aggressive selector - hide any blue rect with specific dimensions */
  rect[fill="#3b82f6"][width="60"][height="640"] {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }

  /* Arrow Styling */
  .gantt-arrow {
    stroke: hsl(var(--muted-foreground)) !important;
    stroke-width: 2px !important;
    fill: none !important;
  }

  /* Scrollbar Styling */
  .gantt-container::-webkit-scrollbar,
  .gantt-chart::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  .gantt-container::-webkit-scrollbar-track,
  .gantt-chart::-webkit-scrollbar-track {
    background: hsl(var(--muted)) !important;
    border-radius: 4px !important;
  }

  .gantt-container::-webkit-scrollbar-thumb,
  .gantt-chart::-webkit-scrollbar-thumb {
    background: hsl(var(--muted-foreground) / 0.3) !important;
    border-radius: 4px !important;
  }

  .gantt-container::-webkit-scrollbar-thumb:hover,
  .gantt-chart::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--muted-foreground) / 0.5) !important;
  }

  /* Tooltip Styling */
  .gantt-tooltip {
    background-color: hsl(var(--popover)) !important;
    color: hsl(var(--popover-foreground)) !important;
    border-color: hsl(var(--border)) !important;
    box-shadow: hsl(var(--shadow)) !important;
    border-radius: 6px !important;
    padding: 12px !important;
    font-size: 13px !important;
    max-width: 300px !important;
  }

  /* ===== DARK MODE OVERRIDES ===== */

  /* Dark Mode Container */
  [data-theme="dark"] .gantt-container {
    background-color: hsl(var(--background)) !important;
    color: hsl(var(--foreground)) !important;
    border: 1px solid hsl(var(--border)) !important;
  }

  /* Dark Mode Table Styles */
  [data-theme="dark"] .gantt-table {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-table-header {
    background-color: hsl(var(--muted)) !important;
    color: hsl(var(--muted-foreground)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-table-row {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-table-row:nth-child(even) {
    background-color: hsl(var(--muted) / 0.2) !important;
  }

  [data-theme="dark"] .gantt-table-row:hover {
    background-color: hsl(var(--muted)) !important;
  }

  [data-theme="dark"] .gantt-table-cell {
    color: hsl(var(--foreground)) !important;
    border-color: hsl(var(--border)) !important;
  }

  /* Dark Mode Chart Styles */
  [data-theme="dark"] .gantt-chart {
    background-color: hsl(var(--background)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-chart-header {
    background-color: hsl(var(--muted)) !important;
    color: hsl(var(--muted-foreground)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-chart-header-cell {
    color: hsl(var(--foreground)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-chart-row {
    background-color: hsl(var(--card)) !important;
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] .gantt-chart-row:nth-child(even) {
    background-color: hsl(var(--muted) / 0.2) !important;
  }

  [data-theme="dark"] .gantt-chart-row:hover {
    background-color: hsl(var(--muted)) !important;
  }

  /* Dark Mode Task Colors */
  [data-theme="dark"] .gantt-task[data-status="To Do"] {
    background-color: #6b7280 !important;
    border-color: #6b7280 !important;
  }

  [data-theme="dark"] .gantt-task[data-status="In Progress"] {
    background-color: #60a5fa !important;
    border-color: #60a5fa !important;
  }

  [data-theme="dark"] .gantt-task[data-status="Review"] {
    background-color: #fbbf24 !important;
    border-color: #fbbf24 !important;
  }

  [data-theme="dark"] .gantt-task[data-status="Completed"] {
    background-color: #34d399 !important;
    border-color: #34d399 !important;
  }

  [data-theme="dark"] .gantt-task:hover {
    opacity: 0.9 !important;
  }

  [data-theme="dark"] .gantt-task-progress {
    background-color: rgba(255, 255, 255, 0.3) !important;
  }

  [data-theme="dark"] .gantt-task[data-type="project"] {
    background-color: hsl(var(--muted)) !important;
    border-color: hsl(var(--border)) !important;
    border-left: 4px solid hsl(var(--primary)) !important;
  }

  [data-theme="dark"] .gantt-task[data-type="project"]:hover {
    background-color: hsl(var(--muted) / 0.8) !important;
  }

  [data-theme="dark"] .gantt-task[data-type="project"] .gantt-task-progress {
    background-color: hsl(var(--primary) / 0.4) !important;
  }

  [data-theme="dark"] .gantt-tooltip {
    background-color: hsl(var(--popover)) !important;
    color: hsl(var(--popover-foreground)) !important;
    border-color: hsl(var(--border)) !important;
    box-shadow: hsl(var(--shadow)) !important;
  }

  /* ===== CRITICAL: Gantt Library CSS Class Overrides ===== */

  /* Main container and table structure */
  [data-theme="dark"] ._3_ygE {
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] ._3ZbQT {
    border-color: hsl(var(--border)) !important;
  }

  [data-theme="dark"] ._34SS0 {
    background-color: hsl(var(--card)) !important;
    color: hsl(var(--foreground)) !important;
  }

  [data-theme="dark"] ._34SS0:nth-of-type(even) {
    background-color: hsl(var(--muted) / 0.2) !important;
  }

  [data-theme="dark"] ._3lLk3 {
    color: hsl(var(--foreground)) !important;
    border-color: hsl(var(--border)) !important;
  }

  /* Header text colors */
  [data-theme="dark"] ._2QjE6 {
    color: hsl(var(--muted-foreground)) !important;
  }

  [data-theme="dark"] ._2TfEi {
    color: hsl(var(--muted-foreground)) !important;
  }

  /* Tooltip styling */
  [data-theme="dark"] ._3T42e {
    background-color: hsl(var(--popover)) !important;
    color: hsl(var(--popover-foreground)) !important;
    box-shadow: hsl(var(--shadow)) !important;
  }

  [data-theme="dark"] ._29NTg {
    color: hsl(var(--muted-foreground)) !important;
  }

  /* SVG Chart Background Overrides */
  [data-theme="dark"] ._2dZTy {
    fill: hsl(var(--card)) !important;
  }

  [data-theme="dark"] ._2dZTy:nth-child(even) {
    fill: hsl(var(--muted) / 0.2) !important;
  }

  /* SVG Text Overrides */
  [data-theme="dark"] ._9w8d5 {
    fill: hsl(var(--foreground)) !important;
  }

  [data-theme="dark"] ._2q1Kt {
    fill: hsl(var(--muted-foreground)) !important;
  }

  [data-theme="dark"] ._3zRJQ {
    fill: hsl(var(--foreground)) !important;
  }

  [data-theme="dark"] ._3KcaM {
    fill: hsl(var(--muted-foreground)) !important;
  }

  /* SVG Border and Line Overrides */
  [data-theme="dark"] ._35nLX {
    fill: hsl(var(--card)) !important;
    stroke: hsl(var(--border)) !important;
  }

  [data-theme="dark"] ._3rUKi {
    stroke: hsl(var(--border) / 0.8) !important;
  }

  [data-theme="dark"] ._RuwuK {
    stroke: hsl(var(--border)) !important;
  }

  [data-theme="dark"] ._1rLuZ {
    stroke: hsl(var(--border)) !important;
  }

  /* Task handle styling */
  [data-theme="dark"] ._3w_5u {
    fill: hsl(var(--muted-foreground)) !important;
  }

  /* Scrollbar overrides for dark mode */
  [data-theme="dark"] ._1eT-t::-webkit-scrollbar-thumb {
    background: hsl(var(--muted-foreground) / 0.3) !important;
  }

  [data-theme="dark"] ._1eT-t::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--muted-foreground) / 0.5) !important;
  }

  [data-theme="dark"] ._2k9Ys::-webkit-scrollbar-thumb {
    background: hsl(var(--muted-foreground) / 0.3) !important;
  }

  [data-theme="dark"] ._2k9Ys::-webkit-scrollbar-thumb:hover {
    background: hsl(var(--muted-foreground) / 0.5) !important;
  }

  /* Responsive Design */
  @media (max-width: 1024px) {
    .gantt-chart-header-cell {
      min-width: 50px !important;
      font-size: 10px !important;
    }

    .gantt-table-cell {
      padding: 6px 8px !important;
      font-size: 12px !important;
    }
  }

  @media (max-width: 768px) {
    .gantt-chart-header-cell {
      min-width: 45px !important;
      font-size: 9px !important;
    }

    .gantt-container {
      min-width: 600px !important;
    }

    .gantt-table {
      min-width: 250px !important;
    }
  }

  /* Ensure proper spacing in the chart container */
  .gantt-container-wrapper {
    overflow-x: auto !important;
    min-width: 100% !important;
  }

  /* Animation for smooth transitions */
  .gantt-task,
  .gantt-table-row,
  .gantt-chart-row {
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }
`;

// Inject enhanced Gantt styles
if (typeof document !== 'undefined') {
  // Remove any existing gantt styles to avoid duplicates
  const existingStyle = document.getElementById('gantt-enhanced-styles');
  if (existingStyle) {
    existingStyle.remove();
  }

  const styleElement = document.createElement('style');
  styleElement.id = 'gantt-enhanced-styles';
  styleElement.textContent = ganttStyles;
  document.head.appendChild(styleElement);
}

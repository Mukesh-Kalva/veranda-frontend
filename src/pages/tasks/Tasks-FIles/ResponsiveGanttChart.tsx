import React, { useState, useMemo, useEffect, useRef } from "react";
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
  'Open Tasks': 'bg-gray-400',
  'Active Tasks': 'bg-blue-500',
  'Archive Tasks': 'bg-amber-500',
  'Completed Tasks': 'bg-green-500',
};

// Convert Task to GanttTask for the gantt-task-react library
const convertTaskToGanttTask = (task: Task, isStatic: boolean = false): GanttTask => {
  // Get priority-based color with enhanced color system
  const getPriorityColor = (priority: string, status: string) => {
    // High Priority tasks are always pink
    if (priority === 'High') {
      return '#ec4899';  // Pink for ALL High Priority tasks
    }
    if (priority === 'Urgent' && status === 'Active Tasks') {
      return '#be185d';  // Dark pink for Urgent + Active Tasks
    }
    
    // Standard priority colors
    switch (priority) {
      case 'Urgent': return '#ef4444';   // Red for Urgent
      case 'Medium': return '#f59e0b';   // Orange for Medium
      case 'Low': return '#10b981';      // Green for Low
      default: return '#6b7280';         // Gray for default
    }
  };

  // Get status-based color as fallback
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open Tasks': return '#9ca3af';
      case 'Active Tasks': return '#3b82f6';
      case 'Archive Tasks': return '#f59e0b';
      case 'Completed Tasks': return '#10b981';
      default: return '#9ca3af';
    }
  };

  // Use priority color with status context, otherwise use status color
  const taskColor = getPriorityColor(task.priority, task.status) || getStatusColor(task.status);

  // Add visual indicator for dynamic data
  const taskName = `🗄️ ${task.title}`;

  // Create a more robust color object with all possible properties
  const colorStyles = {
    backgroundColor: taskColor,
    progressColor: taskColor,
    progressSelectedColor: taskColor,
    // Additional color properties
    color: taskColor,
    fill: taskColor,
    stroke: taskColor,
    borderColor: taskColor,
    // Gantt-specific properties
    barColor: taskColor,
    barBackgroundColor: taskColor,
    barProgressColor: taskColor,
    barProgressSelectedColor: taskColor
  };

  return {
    id: task.id.toString(),
    type: "task",
    name: taskName,
    start: new Date(task.startDate),
    end: new Date(task.dueDate),
    progress: task.progress || 0,
    isDisabled: false,
    dependencies: task.dependencies.map(dep => dep.fromTaskId?.toString() || '').filter(Boolean),
    styles: colorStyles
  };
};

// Helper function to get status color
const getStatusColor = (status: string) => {
  switch (status) {
    case 'Open Tasks': return '#9ca3af';
    case 'Active Tasks': return '#3b82f6';
    case 'Archive Tasks': return '#f59e0b';
    case 'Completed Tasks': return '#10b981';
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
    status: 'Completed Tasks',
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
    estimated_hours: 40,
    estimated_minutes: 0,
    actual_hours: 42,
    actual_minutes: 30,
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
    status: 'Completed Tasks',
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
    estimated_hours: 60,
    estimated_minutes: 0,
    actual_hours: 58,
    actual_minutes: 45,
    comments: [],
  },
  {
    id: 3,
    title: 'Structural Framework',
    description: 'Erect steel framework and structural elements',
    dueDate: '2025-04-15',
    startDate: '2025-03-01',
    priority: 'High',
    status: 'Active Tasks',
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
    estimated_hours: 120,
    estimated_minutes: 0,
    actual_hours: 65,
    actual_minutes: 0,
    comments: [],
  },
  {
    id: 4,
    title: 'Mechanical Systems Installation',
    description: 'Install HVAC, electrical, and plumbing systems',
    dueDate: '2025-06-30',
    startDate: '2025-05-01',
    priority: 'Medium',
    status: 'Open Tasks',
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
    status: 'Open Tasks',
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
    status: 'Active Tasks',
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
    status: 'Open Tasks',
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

interface ResponsiveGanttChartProps {
  tasks?: Task[];
  dynamicTasks?: Task[];
}

export default function ResponsiveGanttChart({ tasks: propTasks, dynamicTasks }: ResponsiveGanttChartProps) {
  const [dataSource, setDataSource] = useState<'dynamic'>('dynamic');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Week);
  const [collapsedProjects, setCollapsedProjects] = useState<Record<string, boolean>>({});

  // Load only dynamic data
  useEffect(() => {
    const dynamicTasksData = dynamicTasks || propTasks || [];
    
    // Auto-create dependencies for tasks with same project ID (like static data)
    const tasksWithDependencies = autoCreateDependencies(dynamicTasksData);
    setTasks(tasksWithDependencies);
  }, [propTasks, dynamicTasks]);

  // Auto-create dependencies for tasks with same project ID (like static data)
  const autoCreateDependencies = (tasks: Task[]): Task[] => {
    // Group tasks by project
    const projectGroups = tasks.reduce((acc, task) => {
      if (!acc[task.project]) acc[task.project] = [];
      acc[task.project].push(task);
      return acc;
    }, {} as Record<string, Task[]>);

    // Create sequential dependencies for each project (like static data)
    const updatedTasks = tasks.map(task => {
      const projectTasks = projectGroups[task.project];
      if (projectTasks.length <= 1) return task;

      // Sort tasks by start date
      const sortedProjectTasks = projectTasks.sort((a, b) => 
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      );

      // Find current task position
      const currentIndex = sortedProjectTasks.findIndex(t => t.id === task.id);
      
      // Create dependency with the immediately previous task (sequential connection)
      const newDependencies = [];
      if (currentIndex > 0) {
        const previousTask = sortedProjectTasks[currentIndex - 1];
        
        // Check if dependency already exists
        const dependencyExists = task.dependencies.some(dep => dep.fromTaskId === previousTask.id);
        
        if (!dependencyExists) {
          newDependencies.push({
            id: Date.now() + Math.random(), // Unique ID
            type: 'Blocking' as const,
            title: previousTask.title,
            fromTaskId: previousTask.id,
            toTaskId: task.id,
            critical: true
          });
        }
      }

      return {
        ...task,
        dependencies: [...task.dependencies, ...newDependencies]
      };
    });

    return updatedTasks;
  };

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
          /* Priority-based task colors */
          .gantt-task[data-priority="High"] {
            background-color: #ec4899 !important;
            fill: #ec4899 !important;
          }
          .gantt-task[data-priority="Urgent"] {
            background-color: #ef4444 !important;
            fill: #ef4444 !important;
          }
          .gantt-task[data-priority="Medium"] {
            background-color: #f59e0b !important;
            fill: #f59e0b !important;
          }
          .gantt-task[data-priority="Low"] {
            background-color: #10b981 !important;
            fill: #10b981 !important;
          }
          
          /* Special combination colors - High Priority is always Pink */
          .gantt-task[data-priority="High"] {
            background-color: #ec4899 !important;
            fill: #ec4899 !important;
          }
          .gantt-task[data-priority="Urgent"][data-status="Active Tasks"] {
            background-color: #be185d !important;
            fill: #be185d !important;
          }
          
          /* Force priority colors on Gantt bars */
          .gantt-container svg rect[fill="#ec4899"] {
            fill: #ec4899 !important;
          }
          .gantt-container svg rect[fill="#ef4444"] {
            fill: #ef4444 !important;
          }
          .gantt-container svg rect[fill="#f59e0b"] {
            fill: #f59e0b !important;
          }
          .gantt-container svg rect[fill="#10b981"] {
            fill: #10b981 !important;
          }
          .gantt-container svg rect[fill="#ec4899"] {
            fill: #ec4899 !important;
          }
          .gantt-container svg rect[fill="#be185d"] {
            fill: #be185d !important;
          }
          
          /* Override any default colors */
          .gantt-container svg rect[data-priority="High"] {
            fill: #3b82f6 !important;
            background-color: #3b82f6 !important;
          }
          
          /* Force priority colors on all Gantt elements */
          .gantt-container svg rect[style*="fill: #3b82f6"] {
            fill: #3b82f6 !important;
          }
          .gantt-container svg rect[style*="fill: #ef4444"] {
            fill: #ef4444 !important;
          }
          .gantt-container svg rect[style*="fill: #f59e0b"] {
            fill: #f59e0b !important;
          }
          .gantt-container svg rect[style*="fill: #10b981"] {
            fill: #10b981 !important;
          }
          
          /* Target specific Gantt library classes */
          .gantt-container .gantt-task-bar {
            background-color: var(--task-color, #3b82f6) !important;
          }
          
          /* Force colors on SVG elements */
          .gantt-container svg g[data-task-id] rect {
            fill: var(--task-color, #3b82f6) !important;
          }
          
          /* AGGRESSIVE COLOR OVERRIDES - Target all possible Gantt elements */
          .gantt-container svg rect {
            fill: #3b82f6 !important;
          }
          
          /* Target specific task elements by ID */
          .gantt-container svg g[id*="task"] rect {
            fill: #3b82f6 !important;
          }
          
          /* Override any existing fill colors */
          .gantt-container svg rect[fill] {
            fill: #3b82f6 !important;
          }
          
          /* Force colors on all Gantt bars */
          .gantt-container .gantt-task-bar,
          .gantt-container .gantt-task-progress,
          .gantt-container .gantt-task-background {
            background-color: #3b82f6 !important;
            fill: #3b82f6 !important;
          }
          
          /* Target Gantt library's internal classes */
          .gantt-container [class*="task"] {
            background-color: #3b82f6 !important;
            fill: #3b82f6 !important;
          }
          
          /* Force colors on all rect elements in Gantt */
          .gantt-container svg rect {
            fill: #3b82f6 !important;
            background-color: #3b82f6 !important;
          }
          
          /* Enhanced Arrow Styles - More Prominent */
          .gantt-container svg path[stroke="#3b82f6"] {
            stroke: #3b82f6 !important;
            stroke-width: 3 !important;
            fill: none !important;
            opacity: 1 !important;
          }
          
          .gantt-container svg line[stroke="#3b82f6"] {
            stroke: #3b82f6 !important;
            stroke-width: 3 !important;
            opacity: 1 !important;
          }
          
          /* Make arrows more visible and prominent */
          .gantt-container svg path[stroke],
          .gantt-container svg line[stroke] {
            stroke-width: 3 !important;
            opacity: 1 !important;
            filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1)) !important;
          }
          
          /* Arrow head styles - more prominent */
          .gantt-container svg polygon[fill="#3b82f6"] {
            fill: #3b82f6 !important;
            filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1)) !important;
          }
          
          /* Target all arrow elements for better visibility */
          .gantt-container svg path[stroke*="#3b82f6"],
          .gantt-container svg line[stroke*="#3b82f6"],
          .gantt-container svg polygon[fill*="#3b82f6"] {
            stroke: #3b82f6 !important;
            fill: #3b82f6 !important;
            stroke-width: 3 !important;
            opacity: 1 !important;
          }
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
          
          /* Override any red colors in Gantt chart */
          .gantt-container svg line[stroke="#ef4444"],
          .gantt-container svg line[stroke="#dc2626"],
          .gantt-container svg line[stroke="#b91c1c"],
          .gantt-container svg line[stroke="red"] {
            stroke: #3b82f6 !important;
          }
          
          .gantt-container svg path[stroke="#ef4444"],
          .gantt-container svg path[stroke="#dc2626"],
          .gantt-container svg path[stroke="#b91c1c"],
          .gantt-container svg path[stroke="red"] {
            stroke: #3b82f6 !important;
          }
          
          .gantt-container svg rect[fill="#ef4444"],
          .gantt-container svg rect[fill="#dc2626"],
          .gantt-container svg rect[fill="#b91c1c"],
          .gantt-container svg rect[fill="red"] {
            fill: #3b82f6 !important;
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
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [timeEntry, setTimeEntry] = useState({ hours: 0, minutes: 0 });
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    progress: 0,
    priority: "Medium",
    status: "Open Tasks",
    assignees: [],
    description: "",
    tags: [],
    project: "Skyline Tower",
    dependencies: [],
    subtasks: [],
    customFields: {},
    comments: [],
    estimated_hours: 0,
    estimated_minutes: 0,
    actual_hours: 0,
    actual_minutes: 0
  });

  // Add state for navigation and filtering
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filterProject, setFilterProject] = useState<string>('all');

  // Responsive width for Gantt chart
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(900);

  useEffect(() => {
    if (!containerRef.current) return;
    const handleResize = (entries: ResizeObserverEntry[]) => {
      for (let entry of entries) {
        if (entry.contentRect) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    };
    const observer = new window.ResizeObserver(handleResize);
    observer.observe(containerRef.current);
    // Set initial width
    setContainerWidth(containerRef.current.offsetWidth);
    return () => observer.disconnect();
  }, []);

  // Force priority colors after Gantt renders
  useEffect(() => {
    const forcePriorityColors = () => {
      // Wait for Gantt to render
      setTimeout(() => {
        const ganttContainer = document.querySelector('.gantt-container');
        if (ganttContainer) {
          // Find all task elements and apply priority colors
          const taskElements = ganttContainer.querySelectorAll('svg rect');
          
          taskElements.forEach((element: any) => {
            // Get the task ID from the parent group
            const parentGroup = element.closest('g');
            if (parentGroup) {
              const taskId = parentGroup.getAttribute('id');
              if (taskId) {
                // Find the corresponding task to get priority
                const task = tasks.find(t => t.id.toString() === taskId);
                if (task) {
                  // Get priority color with status context
                  const getPriorityColor = (priority: string, status: string) => {
                    // High Priority tasks are always pink
                    if (priority === 'High') {
                      return '#ec4899';  // Pink for ALL High Priority tasks
                    }
                    if (priority === 'Urgent' && status === 'Active Tasks') {
                      return '#be185d';  // Dark pink for Urgent + Active Tasks
                    }
                    
                    // Standard priority colors
                    switch (priority) {
                      case 'Urgent': return '#ef4444';
                      case 'Medium': return '#f59e0b';
                      case 'Low': return '#10b981';
                      default: return '#6b7280';
                    }
                  };
                  const priorityColor = getPriorityColor(task.priority, task.status);
                  element.style.fill = priorityColor;
                  element.setAttribute('fill', priorityColor);
                  element.setAttribute('data-priority', task.priority);
                  element.setAttribute('data-status', task.status);
                }
              }
            }
          });
        }
      }, 500);
    };

    forcePriorityColors();
    
    // Re-apply colors when tasks change
    const interval = setInterval(forcePriorityColors, 2000);
    
    return () => clearInterval(interval);
  }, [tasks]);

  // Watch for Gantt chart DOM changes and apply colors
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          // Gantt chart has been updated, re-apply colors
          setTimeout(() => {
            const ganttContainer = document.querySelector('.gantt-container');
            if (ganttContainer) {
              const taskElements = ganttContainer.querySelectorAll('svg rect');
              taskElements.forEach((element: any) => {
                const parentGroup = element.closest('g');
                if (parentGroup) {
                  const taskId = parentGroup.getAttribute('id');
                  if (taskId) {
                    const task = tasks.find(t => t.id.toString() === taskId);
                    if (task) {
                      // Get priority color with status context
                      const getPriorityColor = (priority: string, status: string) => {
                        // High Priority tasks are always pink
                        if (priority === 'High') {
                          return '#ec4899';  // Pink for ALL High Priority tasks
                        }
                        if (priority === 'Urgent' && status === 'Active Tasks') {
                          return '#be185d';  // Dark pink for Urgent + Active Tasks
                        }
                        
                        // Standard priority colors
                        switch (priority) {
                          case 'Urgent': return '#ef4444';
                          case 'Medium': return '#f59e0b';
                          case 'Low': return '#10b981';
                          default: return '#6b7280';
                        }
                      };
                      const priorityColor = getPriorityColor(task.priority, task.status);
                      element.style.fill = priorityColor;
                      element.setAttribute('fill', priorityColor);
                      element.setAttribute('data-priority', task.priority);
                      element.setAttribute('data-status', task.status);
                    }
                  }
                }
              });
            }
          }, 100);
        }
      });
    });

    const ganttContainer = document.querySelector('.gantt-container');
    if (ganttContainer) {
      observer.observe(ganttContainer, {
        childList: true,
        subtree: true
      });
    }

    return () => observer.disconnect();
  }, [tasks]);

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
        const childTasks: GanttTask[] = projectTasks.map(task => {
          // Determine if this is a static task (ID > 10000) or dynamic task
          const isStatic = task.id > 10000;
          return convertTaskToGanttTask(task, isStatic);
        });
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

  // Handle edit button click from task details panel
  const handleEditButtonClick = () => {
    if (selectedTask) {
      setEditingTask(selectedTask);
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
      status: newTask.status || "Open Tasks",
      description: newTask.description || "",
      tags: newTask.tags || [],
      project: newTask.project || "Skyline Tower",
      dependencies: newTask.dependencies || [],
      subtasks: newTask.subtasks || [],
      customFields: newTask.customFields || {},
      comments: newTask.comments || [],
      estimated_hours: newTask.estimated_hours || 0,
      estimated_minutes: newTask.estimated_minutes || 0,
      actual_hours: newTask.actual_hours || 0,
      actual_minutes: newTask.actual_minutes || 0
    };

    setTasks(prev => [...prev, task]);
    setNewTask({
      title: "",
      startDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      progress: 0,
      priority: "Medium",
      status: "Open Tasks",
      assignees: [],
      description: "",
      tags: [],
      project: "Skyline Tower",
      dependencies: [],
      subtasks: [],
      customFields: {},
      comments: [],
      estimated_hours: 0,
      estimated_minutes: 0,
      actual_hours: 0,
      actual_minutes: 0
    });
  };

  // Edit task with database update
  const handleEditTask = async () => {
    if (!editingTask) return;

    try {
      // Show loading state
      const saveButton = document.querySelector('[data-testid="save-task-button"]') as HTMLButtonElement;
      if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = 'Saving...';
      }

      // Prepare task data for API
      const taskData = {
        id: editingTask.id,
        title: editingTask.title,
        description: editingTask.description,
        start_date: editingTask.startDate,
        due_date: editingTask.dueDate,
        priority: editingTask.priority,
        status: editingTask.status,
        progress: editingTask.progress,
        assignees: editingTask.assignees,
        project: editingTask.project,
        tags: editingTask.tags,
        custom_fields: editingTask.customFields,
        dependencies: editingTask.dependencies,
        estimated_hours: editingTask.estimated_hours || 0,
        estimated_minutes: editingTask.estimated_minutes || 0,
        actual_hours: editingTask.actual_hours || 0,
        actual_minutes: editingTask.actual_minutes || 0
      };

      // Update task in database - try Laravel API endpoints
      let response;
      const endpoints = [
        '/api/tasks/update-simple',
        '/api/tasks/update',
        '/api/tasks/' + editingTask.id,
        '/tasks/update',
        '/tasks/' + editingTask.id
      ];
      
      let lastError;
      let successfulEndpoint = null;
      
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`);
          response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest'
            },
            body: JSON.stringify(taskData)
          });
          
          console.log(`Response from ${endpoint}:`, response.status, response.statusText);
          
          if (response.ok) {
            successfulEndpoint = endpoint;
            console.log(`Success with endpoint: ${endpoint}`);
            break;
          } else {
            lastError = new Error(`HTTP error! status: ${response.status} from ${endpoint}`);
            console.log(`Failed with endpoint: ${endpoint}, Status: ${response.status}`);
          }
        } catch (error) {
          lastError = error;
          console.log(`Error with endpoint: ${endpoint}`, error);
        }
      }
      
      if (!response || !response.ok) {
        throw lastError || new Error('All endpoints failed');
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        // Update local state
        setTasks(prev =>
          prev.map(t =>
            t.id === editingTask.id ? editingTask : t
          )
        );

        // Show success message
        alert(`Task updated successfully in database! (via ${successfulEndpoint})`);
        
        // Close dialog
        setIsEditDialogOpen(false);
        setEditingTask(null);
      } else {
        throw new Error(result.message || 'Failed to update task');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      
      // Fallback: Update task locally if API fails
      setTasks(prev =>
        prev.map(t =>
          t.id === editingTask.id ? editingTask : t
        )
      );
      
      alert('Task updated locally (database update failed: ' + (error as Error).message + ')');
      setIsEditDialogOpen(false);
      setEditingTask(null);
    } finally {
      // Reset button state
      const saveButton = document.querySelector('[data-testid="save-task-button"]') as HTMLButtonElement;
      if (saveButton) {
        saveButton.disabled = false;
        saveButton.textContent = 'Save Changes';
      }
    }
  };

  // Delete task
  const handleDeleteTask = (taskId: number) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTask(null);
  };

  // Add dependency with enhanced validation
  const handleAddDependency = (fromTaskId: number, toTaskId: number) => {
    const fromTask = tasks.find(t => t.id === fromTaskId);
    const toTask = tasks.find(t => t.id === toTaskId);
    
    if (!fromTask || !toTask) return;
    
    // Check if tasks are in the same project for better organization
    const sameProject = fromTask.project === toTask.project;
    
    // Check if dependency already exists
    const dependencyExists = toTask.dependencies.some(dep => dep.fromTaskId === fromTaskId);
    if (dependencyExists) {
      alert(`⚠️ This dependency already exists!`);
      return;
    }
    
    // Check for circular dependencies
    const wouldCreateCircular = checkCircularDependency(fromTaskId, toTaskId);
    if (wouldCreateCircular) {
      alert(`⚠️ Cannot create circular dependency!`);
      return;
    }
    
    setTasks(prev =>
      prev.map(t =>
        t.id === toTaskId
          ? {
              ...t,
              dependencies: [...t.dependencies, {
                id: Date.now(),
                type: 'Blocking',
                title: fromTask.title,
                fromTaskId,
                toTaskId,
                critical: sameProject // Make same-project dependencies critical
              }]
            }
          : t
      )
    );
  };
  
  // Check for circular dependencies
  const checkCircularDependency = (fromTaskId: number, toTaskId: number): boolean => {
    const visited = new Set<number>();
    
    const hasPath = (currentId: number, targetId: number): boolean => {
      if (currentId === targetId) return true;
      if (visited.has(currentId)) return false;
      
      visited.add(currentId);
      const currentTask = tasks.find(t => t.id === currentId);
      if (!currentTask) return false;
      
      return currentTask.dependencies.some(dep => dep.fromTaskId && hasPath(dep.fromTaskId, targetId));
    };
    
    return hasPath(toTaskId, fromTaskId);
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



  return (
    <div className=" ">
      {/* Gantt Chart Card */}
      <Card className="border-border bg-card ">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
            <CardTitle className="text-lg font-semibold text-foreground">
              Gantt Chart
              {filterProject !== 'all' && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  (Filtered: {filterProject})
                </span>
              )}
            </CardTitle>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span>🗄️</span>
                  <span>Dynamic Data</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded" style={{backgroundColor: '#ec4899'}}></div>
                  <span>High Priority</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-red-500"></div>
                  <span>Urgent</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-orange-500"></div>
                  <span>Medium</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded bg-green-500"></div>
                  <span>Low</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded" style={{backgroundColor: '#be185d'}}></div>
                  <span>Urgent + Active</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center">

              <Select value={filterProject} onValueChange={setFilterProject}>
                <SelectTrigger
                  className="h-9 w-full sm:w-auto border-border bg-card text-sm"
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
                <SelectTrigger className="h-9 w-full sm:w-[140px] border-border bg-card text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {/* <SelectItem value={ViewMode.Hour}>Hour</SelectItem> */}
                  {/* <SelectItem value={ViewMode.QuarterDay}>Quarter of Day</SelectItem> */}
                  {/* <SelectItem value={ViewMode.HalfDay}>Half of Day</SelectItem> */}
                  <SelectItem value={ViewMode.Day}>Day</SelectItem>
                  <SelectItem value={ViewMode.Week}>Week</SelectItem>
                  <SelectItem value={ViewMode.Month}>Month</SelectItem>
                  {/* <SelectItem value={ViewMode.Year}>Year</SelectItem> */}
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
            <div className="w-full   sm:w-96 md:w-[500px] lg:w-[700px] xl:w-[900px] 2xl:w-[1360px] 4xl:w-[1200px] " ref={containerRef}>
                <Gantt
                  tasks={ganttTasks}
                  viewMode={viewMode}
                  onDateChange={handleDateChange}
                  onProgressChange={handleProgressChange}
                  onDoubleClick={handleTaskDoubleClick}
                  onSelect={handleTaskSelect}
                  onExpanderClick={handleExpanderClick}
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
                  todayColor="#3b82f6"
                  arrowColor="#3b82f6"
                  arrowIndent={20}
                  fontFamily="Inter, system-ui, sans-serif"
                  fontSize="13px"
                  locale="en"
                  TooltipContent={({ task }) => {
                    const cleanTaskName = task.name.replace(/^[🗄️]\s*/, '');
                    
                    return (
                    <div className="bg-popover p-4 border rounded-lg shadow-xl max-w-sm">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-popover-foreground text-sm">{cleanTaskName}</h4>
                            <div className="flex gap-1">
                          {task.type === "project" && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                              Project
                            </span>
                          )}
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                                🗄️ Dynamic
                            </span>
                            </div>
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

                          {/* Priority Information */}
                          {(() => {
                            const originalTask = tasks.find(t => t.id.toString() === task.id);
                            if (originalTask) {
                              const priorityColors = {
                                'High': 'text-blue-600 bg-blue-50 dark:bg-blue-950/20',
                                'Urgent': 'text-red-600 bg-red-50 dark:bg-red-950/20',
                                'Medium': 'text-orange-600 bg-orange-50 dark:bg-orange-950/20',
                                'Low': 'text-green-600 bg-green-50 dark:bg-green-950/20'
                              };
                              return (
                                <div className={`flex items-center text-xs px-2 py-1 rounded ${priorityColors[originalTask.priority as keyof typeof priorityColors] || 'text-gray-600 bg-gray-50 dark:bg-gray-950/20'}`}>
                                  <span className="font-medium">Priority: {originalTask.priority}</span>
                                </div>
                              );
                            }
                            return null;
                          })()}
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
                  );
                  }}
                />
                    </div>
                  )}
        </CardContent>
      </Card>

      {/* Selected Task Details Panel */}
      {selectedTask && (
        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-foreground">
                Task Details: {selectedTask.title}
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEditButtonClick}
                  className="h-8 px-3 text-xs"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDependencyDialogOpen(true)}
                  className="h-8 px-3 text-xs"
                >
                  <Link className="h-4 w-4 mr-1" />
                  Dependencies
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedTask(null)}
                  className="h-8 px-3 text-xs"
                >
                  Close
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                <div className="mt-1">
                  <Badge variant="outline" className={STATUS_COLORS[selectedTask.status]}>
                    {selectedTask.status}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Priority</Label>
                <div className="mt-1">
                  <Badge 
                    variant="outline" 
                    className={`${
                      selectedTask.priority === 'High' ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/20 dark:text-blue-300' :
                      selectedTask.priority === 'Urgent' ? 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/20 dark:text-red-300' :
                      selectedTask.priority === 'Medium' ? 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-900/20 dark:text-orange-300' :
                      selectedTask.priority === 'Low' ? 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/20 dark:text-green-300' :
                      'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/20 dark:text-gray-300'
                    }`}
                  >
                    {selectedTask.priority}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Progress</Label>
                <div className="mt-1">
                  <div className="flex items-center gap-2">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${selectedTask.progress || 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium">{selectedTask.progress || 0}%</span>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
                <div className="mt-1 text-sm">{selectedTask.startDate}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Due Date</Label>
                <div className="mt-1 text-sm">{selectedTask.dueDate}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Project</Label>
                <div className="mt-1 text-sm">{selectedTask.project}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Assignees</Label>
                <div className="mt-1 text-sm">
                  {selectedTask.assignees?.length > 0 ? selectedTask.assignees.join(', ') : 'Unassigned'}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Dependencies</Label>
                <div className="mt-1 text-sm">
                  {selectedTask.dependencies?.length || 0} dependencies
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Subtasks</Label>
                <div className="mt-1 text-sm">
                  {selectedTask.subtasks?.filter(st => st.completed).length || 0}/{selectedTask.subtasks?.length || 0} completed
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Estimated Time</Label>
                <div className="mt-1 text-sm">
                  {selectedTask.estimated_hours || 0}h {selectedTask.estimated_minutes || 0}m
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Actual Time</Label>
                <div className="mt-1 text-sm">
                  {selectedTask.actual_hours || 0}h {selectedTask.actual_minutes || 0}m
                </div>
              </div>
            </div>
            {selectedTask.description && (
              <div className="mt-4">
                <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                <div className="mt-1 text-sm text-foreground">{selectedTask.description}</div>
              </div>
            )}
            {selectedTask.tags && selectedTask.tags.length > 0 && (
              <div className="mt-4">
                <Label className="text-sm font-medium text-muted-foreground">Tags</Label>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selectedTask.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag.split(':')[0]}
                    </Badge>
                  ))}
                </div>
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Edit Task Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl w-full mx-4 max-h-[70vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Task: {editingTask?.title}
            </DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-6">
              {/* Basic Information */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="edit-name">Task Name *</Label>
                  <Input
                    id="edit-name"
                    value={editingTask.title}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, title: e.target.value } : null)}
                      placeholder="Enter task name"
                  />
                </div>
                <div>
                    <Label htmlFor="edit-project">Project</Label>
                  <Input
                      id="edit-project"
                      value={editingTask.project}
                      onChange={(e) => setEditingTask(prev => prev ? { ...prev, project: e.target.value } : null)}
                      placeholder="Enter project name"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <textarea
                    id="edit-description"
                    value={editingTask.description || ""}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, description: e.target.value } : null)}
                    placeholder="Enter task description"
                    className="w-full p-2 border border-gray-300 rounded-md resize-none h-20"
                  />
                </div>
              </div>

              {/* Priority and Status */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Priority & Status</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-priority">Priority *</Label>
                  <Select
                    value={editingTask.priority}
                    onValueChange={(value) => setEditingTask(prev => prev ? { ...prev, priority: value as any } : null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Low">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-green-500"></div>
                            <span>Low</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="Medium">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-orange-500"></div>
                            <span>Medium</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="High">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-blue-500"></div>
                            <span>High</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="Urgent">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-red-500"></div>
                            <span>Urgent</span>
                          </div>
                        </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                    <Label htmlFor="edit-status">Status *</Label>
                  <Select
                    value={editingTask.status}
                    onValueChange={(value) => setEditingTask(prev => prev ? { ...prev, status: value as any } : null)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                      <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                      <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                      <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                </div>
              </div>

              {/* Dates and Progress */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Timeline & Progress</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <Label htmlFor="edit-start">Start Date *</Label>
                  <Input
                    id="edit-start"
                    type="date"
                    value={editingTask.startDate}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, startDate: e.target.value } : null)}
                  />
                </div>
                <div>
                    <Label htmlFor="edit-end">Due Date *</Label>
                  <Input
                    id="edit-end"
                    type="date"
                    value={editingTask.dueDate}
                    onChange={(e) => setEditingTask(prev => prev ? { ...prev, dueDate: e.target.value } : null)}
                  />
                </div>
                  <div>
                    <Label htmlFor="edit-progress">Progress (%)</Label>
                    <Input
                      id="edit-progress"
                      type="number"
                      min="0"
                      max="100"
                      value={editingTask.progress || 0}
                      onChange={(e) => setEditingTask(prev => prev ? { ...prev, progress: parseInt(e.target.value) || 0 } : null)}
                    />
              </div>
                </div>
              </div>

              {/* Assignees and Tags */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Team & Tags</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                    <Label htmlFor="edit-assignee">Assignees</Label>
                <Input
                      id="edit-assignee"
                      value={editingTask.assignees.join(', ')}
                      onChange={(e) => setEditingTask(prev => prev ? { ...prev, assignees: e.target.value.split(',').map(name => name.trim()).filter(Boolean) } : null)}
                      placeholder="Enter assignees separated by commas"
                />
              </div>
                  <div>
                    <Label htmlFor="edit-tags">Tags</Label>
                    <Input
                      id="edit-tags"
                      value={editingTask.tags.join(', ')}
                      onChange={(e) => setEditingTask(prev => prev ? { ...prev, tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean) } : null)}
                      placeholder="Enter tags separated by commas"
                    />
                  </div>
                </div>
              </div>

              {/* Time Fields */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Time Tracking</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsTimeModalOpen(true)}
                    className="flex items-center gap-2"
                  >
                    <Clock className="h-4 w-4" />
                    Add Time
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-estimated-hours">Estimated Hours</Label>
                    <Input
                      id="edit-estimated-hours"
                      type="number"
                      min="0"
                      max="999"
                      value={editingTask.estimated_hours || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        estimated_hours: parseInt(e.target.value) || 0
                      } : null)}
                      placeholder="Enter estimated hours"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-estimated-minutes">Estimated Minutes</Label>
                    <Input
                      id="edit-estimated-minutes"
                      type="number"
                      min="0"
                      max="59"
                      value={editingTask.estimated_minutes || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        estimated_minutes: parseInt(e.target.value) || 0
                      } : null)}
                      placeholder="Enter estimated minutes"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-actual-hours">Actual Hours</Label>
                    <Input
                      id="edit-actual-hours"
                      type="number"
                      min="0"
                      max="999"
                      value={editingTask.actual_hours || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        actual_hours: parseInt(e.target.value) || 0
                      } : null)}
                      placeholder="Enter actual hours"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-actual-minutes">Actual Minutes</Label>
                    <Input
                      id="edit-actual-minutes"
                      type="number"
                      min="0"
                      max="59"
                      value={editingTask.actual_minutes || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        actual_minutes: parseInt(e.target.value) || 0
                      } : null)}
                      placeholder="Enter actual minutes"
                    />
                  </div>
                </div>
              </div>

              {/* Custom Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Custom Fields</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-budget">Budget</Label>
                    <Input
                      id="edit-budget"
                      value={editingTask.customFields?.budget || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        customFields: { ...prev.customFields, budget: e.target.value }
                      } : null)}
                      placeholder="Enter budget"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-duration">Duration</Label>
                    <Input
                      id="edit-duration"
                      value={editingTask.customFields?.duration || ""}
                      onChange={(e) => setEditingTask(prev => prev ? { 
                        ...prev, 
                        customFields: { ...prev.customFields, duration: e.target.value }
                      } : null)}
                      placeholder="Enter duration"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleEditTask}
                  data-testid="save-task-button"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dependencies Dialog */}
      <Dialog open={isDependencyDialogOpen} onOpenChange={setIsDependencyDialogOpen}>
        <DialogContent className="max-w-4xl w-full mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link className="h-5 w-5" />
              Connect Tasks with Arrows
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Auto Connect Section */}
            <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
              <h4 className="font-medium mb-3 flex items-center gap-2 text-green-700 dark:text-green-300">
                <span className="text-green-600">🚀</span>
                Auto Connect by Project ID
              </h4>
              <p className="text-sm text-green-600 dark:text-green-400 mb-4">
                Automatically connect all tasks with the same project ID in sequential order (like static data). This creates blue arrows between tasks in the same project.
              </p>
              <Button 
                onClick={() => {
                  const updatedTasks = autoCreateDependencies(tasks);
                  setTasks(updatedTasks);
                  alert('✅ Auto-connected all tasks with same project ID!');
                }}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Link className="h-4 w-4 mr-2" />
                Auto Connect All Projects
              </Button>
            </div>

            {/* Quick Connect Section */}
            <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium mb-3 flex items-center gap-2 text-blue-700 dark:text-blue-300">
                <span className="text-blue-600">🔗</span>
                Manual Connect Tasks with Arrows
              </h4>
              <p className="text-sm text-blue-600 dark:text-blue-400 mb-4">
                Select two tasks to connect them with a blue arrow. The first task will be a dependency for the second task (like in the reference image).
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    From Task (Dependency)
                  </Label>
                  <Select onValueChange={(value) => {
                    const fromTask = tasks.find(t => t.id.toString() === value);
                    if (fromTask) {
                      setSelectedTask(fromTask);
                    }
                  }}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select the task that must be completed first" />
                    </SelectTrigger>
                    <SelectContent>
                      {tasks.map((task) => {
                        return (
                          <SelectItem key={task.id} value={task.id.toString()}>
                            <div className="flex items-center gap-2">
                              <span>🗄️</span>
                              <span>{task.title}</span>
                              <span className="text-xs text-muted-foreground">({task.project})</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <span className="text-blue-500">→</span>
                    To Task (Depends On)
                  </Label>
                  <Select onValueChange={(value) => {
                    const toTask = tasks.find(t => t.id.toString() === value);
                    if (toTask && selectedTask) {
                      handleAddDependency(selectedTask.id, toTask.id);
                      alert(`✅ Connected "${selectedTask.title}" → "${toTask.title}" with blue arrow!`);
                      setSelectedTask(null); // Reset selection
                    }
                  }}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select the task that depends on the first task" />
                    </SelectTrigger>
                    <SelectContent>
                      {tasks
                        .filter(t => !selectedTask || t.id !== selectedTask.id)
                        .map((task) => {
                          return (
                            <SelectItem key={task.id} value={task.id.toString()}>
                              <div className="flex items-center gap-2">
                                <span>🗄️</span>
                                <span>{task.title}</span>
                                <span className="text-xs text-muted-foreground">({task.project})</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {selectedTask && (
                <div className="mt-3 p-2 bg-blue-100 dark:bg-blue-900/30 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Selected:</strong> {selectedTask.title} ({selectedTask.project})
                  </p>
                </div>
              )}
            </div>

            {/* Current Dependencies */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <span className="text-green-600">📊</span>
                All Task Connections ({tasks.reduce((acc, task) => acc + task.dependencies.length, 0)})
              </h4>
              {tasks.some(task => task.dependencies.length > 0) ? (
                <div className="space-y-3">
                  {tasks.map(task => {
                    if (task.dependencies.length === 0) return null;
                    return (
                      <div key={task.id} className="p-3 border rounded-lg bg-muted/30">
                        <div className="flex items-center gap-2 mb-2">
                          <span>🗄️</span>
                          <span className="font-medium">{task.title}</span>
                          <Badge variant="outline" className="text-xs">{task.status}</Badge>
                        </div>
                        <div className="space-y-1">
                          {task.dependencies.map((dep) => {
                            const depTask = tasks.find(t => t.id === dep.fromTaskId);
                            return (
                              <div key={dep.id} className="flex items-center justify-between p-2 bg-background rounded border">
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span className="text-blue-500 font-medium">→</span>
                                  </div>
                                  <span className="text-sm font-medium">{dep.title}</span>
                                  {depTask && (
                                    <span className="text-xs text-muted-foreground">
                                      ({depTask.project} • {depTask.progress}%)
                                    </span>
                                  )}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRemoveDependency(task.id, dep.id || 0)}
                                  className="text-red-600 hover:text-red-700 h-6 px-2"
                                  title="Remove this arrow connection"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 border-2 border-dashed border-muted rounded-lg text-center">
                  <p className="text-muted-foreground">No task connections yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Use the Quick Connect section above to connect tasks with blue arrows</p>
                </div>
              )}
            </div>



            {/* Dependency Visualization */}
            <div>
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <span className="text-purple-600">📈</span>
                Connection Summary
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
                  <div className="text-2xl font-bold text-blue-600">{tasks.reduce((acc, task) => acc + task.dependencies.length, 0)}</div>
                  <div className="text-sm text-blue-600">Total Connections</div>
                </div>
                <div className="p-3 border rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="text-2xl font-bold text-green-600">{tasks.filter(task => task.dependencies.length > 0).length}</div>
                  <div className="text-sm text-green-600">Tasks with Dependencies</div>
                </div>
                <div className="p-3 border rounded-lg bg-orange-50 dark:bg-orange-950/20">
                  <div className="text-2xl font-bold text-orange-600">{tasks.filter(task => task.dependencies.length === 0).length}</div>
                  <div className="text-sm text-orange-600">Independent Tasks</div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Time Entry Modal */}
      <Dialog open={isTimeModalOpen} onOpenChange={setIsTimeModalOpen}>
        <DialogContent className="max-w-md w-full mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Add Time to Task
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="time-hours">Hours</Label>
                <Input
                  id="time-hours"
                  type="number"
                  min="0"
                  max="999"
                  value={timeEntry.hours}
                  onChange={(e) => setTimeEntry(prev => ({ 
                    ...prev, 
                    hours: parseInt(e.target.value) || 0 
                  }))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="time-minutes">Minutes</Label>
                <Input
                  id="time-minutes"
                  type="number"
                  min="0"
                  max="59"
                  value={timeEntry.minutes}
                  onChange={(e) => setTimeEntry(prev => ({ 
                    ...prev, 
                    minutes: parseInt(e.target.value) || 0 
                  }))}
                  placeholder="0"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <span className="text-sm font-medium">Total Time:</span>
              <span className="text-lg font-bold text-blue-600">
                {timeEntry.hours}h {timeEntry.minutes}m
              </span>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsTimeModalOpen(false);
                  setTimeEntry({ hours: 0, minutes: 0 });
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (editingTask) {
                    // Add the entered time to actual hours and minutes
                    const newActualHours = (editingTask.actual_hours || 0) + timeEntry.hours;
                    const newActualMinutes = (editingTask.actual_minutes || 0) + timeEntry.minutes;
                    
                    // Handle minute overflow (60+ minutes = +1 hour)
                    const finalHours = newActualHours + Math.floor(newActualMinutes / 60);
                    const finalMinutes = newActualMinutes % 60;
                    
                    setEditingTask(prev => prev ? {
                      ...prev,
                      actual_hours: finalHours,
                      actual_minutes: finalMinutes
                    } : null);
                    
                    alert(`✅ Added ${timeEntry.hours}h ${timeEntry.minutes}m to task!`);
                    setIsTimeModalOpen(false);
                    setTimeEntry({ hours: 0, minutes: 0 });
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Add Time
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

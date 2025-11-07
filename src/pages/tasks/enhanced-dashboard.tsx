import type { Task, User, Project } from './types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { format } from 'date-fns';
import {
    Archive,
    ArrowUpDown,
    BarChart,
    CalendarIcon,
    CheckCircle,
    ChevronDown,
    ChevronRight,
    Clock,
    Edit3,
    Eye,
    FileText,
    LayoutList,
    Mail,
    Paperclip,
    PieChart,
    Plus,
    Search,
    Trash2,
    Users,
    Filter,
    Link,
    Share,
    Maximize2,
    X,
    AlertTriangle,
    RefreshCw,
} from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';

// Import our custom components
import { DependencyVisualizer } from '@/pages/tasks/Tasks-FIles/DependencyVisualizer';
import { DependencyManager } from '@/pages/tasks/Tasks-FIles/DependencyManager';
import { EmailThreadIntegration } from '@/pages/tasks/Tasks-FIles/EmailThreadIntegration';
import { EnhancedFileManager } from '@/pages/tasks/Tasks-FIles/EnhancedFileManager';
import { EnhancedTaskForm } from '@/pages/tasks/Tasks-FIles/EnhancedTaskForm';
import { SimpleGanttChart } from '@/pages/tasks/Tasks-FIles/SimpleGanttChart';
import ResponsiveGanttChart from '@/pages/tasks/Tasks-FIles/ResponsiveGanttChart';
import { KanbanBoard } from '@/pages/tasks/Tasks-FIles/KanbanBoard';
import { NewKanbanBoard } from '@/pages/tasks/Tasks-FIles/NewKanbanBoard';
import { MentionsCommentBox } from '@/pages/tasks/Tasks-FIles/MentionsCommentBox';
import { EnhancedCalendarView } from './EnhancedCalendarView';
import { ProjectForm } from './ProjectForm';
import { SubtaskManager } from './SubtaskManager';

// Mock data
const mockProjects = [
    {
        id: 1,
        title: 'Modern Hamptons Kitchen',
        status: 'Under Progress',
        stage: 'Active/In Progress',
        client: {
            name: 'John Smith',
            email: 'john.smith@example.com',
            phone: '+61 432 123 456',
            address: '123 Main St, Sydney NSW',
        },
        description: 'Modern Hamptons style kitchen renovation with custom cabinetry, stone countertops, and high-end appliances.',
        type: 'Kitchen Remodel',
        startDate: '2023-04-15',
        endDate: '2023-06-30',
        customRequests: 'White shaker cabinets, marble countertops, and brass fixtures. Wants a large island with seating for 4.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Email' }],
        tasks: [],
        addedCustomFields: [],
    },
    {
        id: 2,
        title: 'Contemporary Office Renovation',
        status: 'Under Progress',
        stage: 'Active/In Progress',
        client: {
            name: 'Sarah Johnson',
            email: 'sarah.johnson@example.com',
            phone: '+61 432 123 457',
            address: '456 Business Ave, Melbourne VIC',
        },
        description: 'Modern office space renovation with open floor plan, collaborative areas, and sustainable materials.',
        type: 'Office Renovation',
        startDate: '2023-05-01',
        endDate: '2023-08-15',
        customRequests: 'Open concept design, natural lighting, and eco-friendly materials.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Phone' }],
        tasks: [],
        addedCustomFields: [],
    },
    {
        id: 3,
        title: 'Luxury Bathroom Remodel',
        status: 'Under Progress',
        stage: 'Active/In Progress',
        client: {
            name: 'Michael Brown',
            email: 'michael.brown@example.com',
            phone: '+61 432 123 458',
            address: '789 Luxury Lane, Brisbane QLD',
        },
        description: 'High-end bathroom renovation with premium fixtures, custom tile work, and smart home integration.',
        type: 'Bathroom Remodel',
        startDate: '2023-06-01',
        endDate: '2023-09-30',
        customRequests: 'Heated floors, smart mirrors, and rainfall shower head.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Email' }],
        tasks: [],
        addedCustomFields: [],
    },
    {
        id: 4,
        title: 'Outdoor Deck & Patio',
        status: 'Under Progress',
        stage: 'Active/In Progress',
        client: {
            name: 'Emily Davis',
            email: 'emily.davis@example.com',
            phone: '+61 432 123 459',
            address: '321 Garden Street, Perth WA',
        },
        description: 'Custom outdoor living space with composite decking, pergola, and outdoor kitchen.',
        type: 'Outdoor Construction',
        startDate: '2023-07-01',
        endDate: '2023-10-15',
        customRequests: 'Low-maintenance materials, built-in seating, and outdoor lighting.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Email' }],
        tasks: [],
        addedCustomFields: [],
    },
    {
        id: 5,
        title: 'Smart Home Integration',
        status: 'Under Progress',
        stage: 'Active/In Progress',
        client: {
            name: 'David Wilson',
            email: 'david.wilson@example.com',
            phone: '+61 432 123 460',
            address: '654 Tech Road, Adelaide SA',
        },
        description: 'Complete smart home system installation with automation, security, and energy management.',
        type: 'Smart Home Installation',
        startDate: '2023-08-01',
        endDate: '2023-11-30',
        customRequests: 'Voice control, mobile app integration, and energy monitoring.',
        customFields: [{ label: 'Custom Note', value: '-' }],
        clientCustomFields: [{ label: 'Preferred Contact Method', value: 'Phone' }],
        tasks: [],
        addedCustomFields: [],
    }
];

// Convert mockProjects to the format expected by EnhancedTaskForm
const projectsForTaskForm = mockProjects.map(project => ({
    id: project.id,
    name: project.title
}));
ChartJS.register(ArcElement, BarElement, LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

const getAssigneeName = (assignee: string) => {
    return assignee;
};

// Mock data - will be replaced by actual user data
const mockUser = {
    name: 'Jane Doe',
    role: 'Architect',
    email: 'jane.doe@example.com',
    avatar: '/images/avatars/jane-doe.png',
};

// Mock data
const mockUsers: User[] = [
    { id: '1', name: 'Jane Doe', email: 'jane.doe@example.com', avatar: '/images/avatars/jane-doe.png' },
    { id: '2', name: 'John Smith', email: 'john.smith@example.com', avatar: '/images/avatars/john-smith.png' },
    { id: '3', name: 'Emily Johnson', email: 'emily.johnson@example.com', avatar: '/images/avatars/emily-johnson.png' },
    { id: '4', name: 'Michael Brown', email: 'michael.brown@example.com', avatar: '/images/avatars/michael-brown.png' },
];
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
        member_id: 1,
        assignee_ids: [2],
        assignees: ['Jane Doe', 'John Smith'],
        dependencies: [],
        subtasks: [
            { id: 101, title: 'Site analysis and survey', completed: true, category: 'Planning' },
            { id: 102, title: 'Architectural design', completed: true, category: 'Design' },
            { id: 103, title: 'Structural engineering', completed: true, category: 'Engineering' },
            { id: 104, title: 'Client approval', completed: true, category: 'Approval' },
        ],
        customFields: { phase: 'Planning', budget: '$50,000', duration: '2 weeks' },
        tags: ['planning:blue', 'design:purple'],
        progress: 100,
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
        member_id: 3,
        assignee_ids: [4],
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
        subtasks: [
            { id: 201, title: 'Site clearing and grading', completed: true, category: 'Site Work' },
            { id: 202, title: 'Excavation', completed: true, category: 'Site Work' },
            { id: 203, title: 'Foundation formwork', completed: true, category: 'Foundation' },
            { id: 204, title: 'Concrete pouring', completed: true, category: 'Foundation' },
        ],
        customFields: { foundationType: 'Reinforced concrete', depth: '8 feet', area: '5000 sq ft' },
        tags: ['foundation:gray', 'site-work:green'],
        progress: 100,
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
        member_id: 2,
        assignee_ids: [4],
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
        subtasks: [
            { id: 301, title: 'Steel delivery and inspection', completed: true, category: 'Materials' },
            { id: 302, title: 'Column installation', completed: true, category: 'Structural' },
            { id: 303, title: 'Beam installation', completed: false, category: 'Structural' },
            { id: 304, title: 'Floor decking', completed: false, category: 'Structural' },
        ],
        customFields: { steelType: 'A36', floors: '15', height: '180 feet' },
        tags: ['structural:orange', 'steel:gray'],
        progress: 50,
        comments: [],
    },
    {
        id: 4,
        title: 'Mechanical Systems Installation',
        description: 'Install HVAC, electrical, and plumbing systems',
        dueDate: '2025-06-30',
        startDate: '2025-04-16',
        priority: 'High',
        status: 'Active Tasks',
        project: 'Skyline Tower',
        assignees: ['Emily Johnson', 'Michael Brown'],
        dependencies: [
            {
                id: 3,
                type: 'Waiting for',
                title: 'Structural Framework',
                fromTaskId: 3,
                toTaskId: 4,
            },
        ],
        subtasks: [
            { id: 401, title: 'HVAC ductwork', completed: false, category: 'HVAC' },
            { id: 402, title: 'Electrical wiring', completed: false, category: 'Electrical' },
            { id: 403, title: 'Plumbing pipes', completed: false, category: 'Plumbing' },
            { id: 404, title: 'Fire protection systems', completed: false, category: 'Safety' },
        ],
        customFields: { hvacType: 'VAV system', electrical: '480V 3-phase', plumbing: 'Copper' },
        tags: ['mechanical:blue', 'systems:purple'],
        progress: 25,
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
        assignees: ['Jane Doe', 'Emily Johnson'],
        dependencies: [
            {
                id: 4,
                type: 'Blocking',
                title: 'Mechanical Systems Installation',
                fromTaskId: 4,
                toTaskId: 5,
            },
        ],
        subtasks: [
            { id: 501, title: 'Drywall installation', completed: false, category: 'Interior' },
            { id: 502, title: 'Flooring installation', completed: false, category: 'Interior' },
            { id: 503, title: 'Paint and finishes', completed: false, category: 'Interior' },
            { id: 504, title: 'Fixture installation', completed: false, category: 'Interior' },
        ],
        customFields: { flooring: 'Hardwood', paint: 'Low-VOC', fixtures: 'Premium grade' },
        tags: ['interior:beige', 'finishing:purple'],
        progress: 0,
        comments: [],
    },
    {
        id: 6,
        title: 'Eco Villa Design Phase',
        description: 'Complete sustainable design for eco-friendly residential project',
        dueDate: '2025-03-31',
        startDate: '2025-02-01',
        priority: 'High',
        status: 'Active Tasks',
        project: 'Eco Villa',
        assignees: ['Jane Doe'],
        dependencies: [],
        subtasks: [
            { id: 601, title: 'Sustainable design concepts', completed: true, category: 'Design' },
            { id: 602, title: 'Energy modeling', completed: false, category: 'Engineering' },
            { id: 603, title: 'Material selection', completed: false, category: 'Specifications' },
            { id: 604, title: 'Client presentation', completed: false, category: 'Client' },
        ],
        customFields: { sustainability: 'LEED Platinum', energy: 'Net Zero', materials: 'Recycled' },
        tags: ['sustainable:green', 'design:blue'],
        progress: 25,
        comments: [],
    },
    {
        id: 7,
        title: 'Eco Villa Construction',
        description: 'Begin construction of sustainable residential units',
        dueDate: '2025-07-31',
        startDate: '2025-04-01',
        priority: 'Medium',
        status: 'Open Tasks',
        project: 'Eco Villa',
        assignees: ['Michael Brown', 'Emily Johnson'],
        dependencies: [
            {
                id: 5,
                type: 'Blocking',
                title: 'Eco Villa Design Phase',
                fromTaskId: 6,
                toTaskId: 7,
                critical: true,
            },
        ],
        subtasks: [
            { id: 701, title: 'Site preparation', completed: false, category: 'Site Work' },
            { id: 702, title: 'Foundation work', completed: false, category: 'Foundation' },
            { id: 703, title: 'Framing', completed: false, category: 'Structural' },
            { id: 704, title: 'Sustainable systems', completed: false, category: 'Systems' },
        ],
        customFields: { units: '12', type: 'Townhouses', features: 'Solar panels, rainwater harvesting' },
        tags: ['construction:orange', 'sustainable:green'],
        progress: 0,
        comments: [],
    },
    {
        id: 8,
        title: 'Marketing & Sales',
        description: 'Launch marketing campaign and begin sales process',
        dueDate: '2025-09-30',
        startDate: '2025-06-01',
        priority: 'Medium',
        status: 'Open Tasks',
        project: 'Skyline Tower',
        assignees: ['Jane Doe'],
        dependencies: [
            {
                id: 6,
                type: 'Waiting for',
                title: 'Interior Finishing',
                fromTaskId: 5,
                toTaskId: 8,
            },
        ],
        subtasks: [
            { id: 801, title: 'Marketing materials', completed: false, category: 'Marketing' },
            { id: 802, title: 'Sales team training', completed: false, category: 'Sales' },
            { id: 803, title: 'Open house events', completed: false, category: 'Events' },
            { id: 804, title: 'Contract negotiations', completed: false, category: 'Sales' },
        ],
        customFields: { budget: '$100,000', target: 'Luxury buyers', channels: 'Digital + Print' },
        tags: ['marketing:orange', 'sales:blue'],
        progress: 0,
        comments: [],
    },
    {
        id: 9,
        title: 'Project Handover',
        description: 'Complete project handover and client walkthrough',
        dueDate: '2025-10-31',
        startDate: '2025-10-01',
        priority: 'High',
        status: 'Open Tasks',
        project: 'Skyline Tower',
        assignees: ['Jane Doe', 'John Smith'],
        dependencies: [
            {
                id: 7,
                type: 'Blocking',
                title: 'Marketing & Sales',
                fromTaskId: 8,
                toTaskId: 9,
            },
        ],
        subtasks: [
            { id: 901, title: 'Final inspections', completed: false, category: 'Quality' },
            { id: 902, title: 'Documentation completion', completed: false, category: 'Admin' },
            { id: 903, title: 'Client walkthrough', completed: false, category: 'Client' },
            { id: 904, title: 'Warranty handover', completed: false, category: 'Admin' },
        ],
        customFields: { warranty: '2 years', maintenance: '6 months', client: 'Skyline Development' },
        tags: ['handover:purple', 'completion:green'],
        progress: 0,
        comments: [],
    },
    {
        id: 10,
        title: 'Eco Villa Handover',
        description: 'Complete handover of sustainable residential project',
        dueDate: '2025-08-31',
        startDate: '2025-08-01',
        priority: 'High',
        status: 'Open Tasks',
        project: 'Eco Villa',
        assignees: ['Jane Doe', 'Michael Brown'],
        dependencies: [
            {
                id: 8,
                type: 'Blocking',
                title: 'Eco Villa Construction',
                fromTaskId: 7,
                toTaskId: 10,
            },
        ],
        subtasks: [
            { id: 1001, title: 'Sustainability certification', completed: false, category: 'Certification' },
            { id: 1002, title: 'Energy efficiency testing', completed: false, category: 'Testing' },
            { id: 1003, title: 'Client orientation', completed: false, category: 'Client' },
            { id: 1004, title: 'Maintenance training', completed: false, category: 'Training' },
        ],
        customFields: { certification: 'LEED Platinum', energyRating: 'A+', maintenance: 'Monthly' },
        tags: ['handover:purple', 'sustainable:green'],
        progress: 0,
        comments: [],
    },
    {
        id: 11,
        title: 'Site Survey & Analysis',
        description: 'Conduct comprehensive site survey and environmental analysis',
        dueDate: '2025-02-15',
        startDate: '2025-01-20',
        priority: 'High',
        status: 'Archive Tasks',
        project: 'Riverside Residences',
        assignees: ['Emily Johnson'],
        dependencies: [],
        subtasks: [
            { id: 1101, title: 'Topographic survey', completed: true, category: 'Survey' },
            { id: 1102, title: 'Soil testing', completed: true, category: 'Testing' },
            { id: 1103, title: 'Environmental assessment', completed: true, category: 'Assessment' },
            { id: 1104, title: 'Report compilation', completed: false, category: 'Documentation' },
        ],
        customFields: { siteArea: '3.5 acres', soilType: 'Clay loam', zoning: 'Residential' },
        tags: ['survey:blue', 'analysis:green'],
        progress: 75,
        comments: [],
    },
    {
        id: 12,
        title: 'Foundation Design',
        description: 'Design foundation system for high-rise residential complex',
        dueDate: '2025-03-20',
        startDate: '2025-02-16',
        priority: 'High',
        status: 'Active Tasks',
        project: 'Riverside Residences',
        assignees: ['John Smith', 'Michael Brown'],
        dependencies: [
            {
                id: 9,
                type: 'Blocking',
                title: 'Site Survey & Analysis',
                fromTaskId: 11,
                toTaskId: 12,
                critical: true,
            },
        ],
        subtasks: [
            { id: 1201, title: 'Load calculations', completed: true, category: 'Engineering' },
            { id: 1202, title: 'Foundation type selection', completed: true, category: 'Design' },
            { id: 1203, title: 'Structural modeling', completed: false, category: 'Modeling' },
            { id: 1204, title: 'Code compliance Archive Tasks', completed: false, category: 'Archive Tasks' },
        ],
        customFields: { foundationType: 'Pile foundation', depth: '25m', capacity: '5000 kN' },
        tags: ['foundation:gray', 'design:blue'],
        progress: 50,
        comments: [],
    },
    {
        id: 13,
        title: 'Client Presentation',
        description: 'Present design concepts and project timeline to client',
        dueDate: '2025-02-28',
        startDate: '2025-02-25',
        priority: 'Medium',
        status: 'Open Tasks',
        project: 'Highland Gardens Resort',
        assignees: ['Jane Doe', 'Emily Johnson'],
        dependencies: [],
        subtasks: [
            { id: 1301, title: 'Presentation materials', completed: false, category: 'Preparation' },
            { id: 1302, title: 'Cost estimates', completed: false, category: 'Finance' },
            { id: 1303, title: 'Timeline Archive Tasks', completed: false, category: 'Planning' },
            { id: 1304, title: 'Q&A preparation', completed: false, category: 'Preparation' },
        ],
        customFields: { budget: '$2.5M', duration: '18 months', client: 'Highland Development' },
        tags: ['presentation:purple', 'client:orange'],
        progress: 0,
        comments: [],
    },
    {
        id: 14,
        title: 'Quality Assurance Archive Tasks',
        description: 'Conduct comprehensive quality Archive Tasks of completed designs',
        dueDate: '2025-01-30',
        startDate: '2025-01-25',
        priority: 'High',
        status: 'Archive Tasks',
        project: 'Skyline Tower',
        assignees: ['John Smith'],
        dependencies: [
            {
                id: 10,
                type: 'Waiting for',
                title: 'Structural Framework',
                fromTaskId: 3,
                toTaskId: 14,
            },
        ],
        subtasks: [
            { id: 1401, title: 'Design Archive Tasks', completed: true, category: 'Archive Tasks' },
            { id: 1402, title: 'Code compliance check', completed: true, category: 'Compliance' },
            { id: 1403, title: 'Safety assessment', completed: false, category: 'Safety' },
            { id: 1404, title: 'Documentation audit', completed: false, category: 'Audit' },
        ],
        customFields: { standards: 'ISO 9001', compliance: 'Building Code 2024', safety: 'OSHA' },
        tags: ['qa:red', 'Archive Tasks:blue'],
        comments: [],
    },
    {
        id: 43,
        title: 'Test Task for Email',
        description: 'This is a test task to verify email functionality',
        dueDate: '2025-12-31',
        startDate: '2025-01-01',
        priority: 'Medium',
        status: 'Active Tasks',
        project: 'Test Project',
        member_id: 1,
        assignee_ids: [1],
        assignees: ['Jane Doe'],
        dependencies: [],
        subtasks: [
            { id: 4301, title: 'Test subtask 1', completed: false, category: 'Testing' },
            { id: 4302, title: 'Test subtask 2', completed: false, category: 'Testing' },
        ],
        customFields: { testField: 'Test Value', priority: 'Medium' },
        tags: ['test:blue', 'email:green'],
        progress: 50,
        comments: [
            {
                id: 4301,
                user: 'Jane Doe',
                text: 'Testing email functionality',
                timestamp: '2025-01-15',
                mentions: [],
                attachments: [],
            },
        ],
    },
];



const mockFiles = [
    {
        id: '1',
        name: '3D Render - Front View.jpg',
        type: 'image/jpeg',
        size: 2500000,
        url: '/uploads/3d-render-front.jpg',
        thumbnail: '/uploads/3d-render-front-thumb.jpg',
        uploadedAt: '2025-04-10',
        uploadedBy: 'Jane Doe',
    },
    {
        id: '2',
        name: 'Project Specifications.pdf',
        type: 'application/pdf',
        size: 1200000,
        url: '/uploads/project-specs.pdf',
        uploadedAt: '2025-04-08',
        uploadedBy: 'John Smith',
    },
    {
        id: '3',
        name: 'Site Survey Video.mp4',
        type: 'video/mp4',
        size: 15000000,
        url: '/uploads/site-survey.mp4',
        uploadedAt: '2025-04-05',
        uploadedBy: 'Emily Johnson',
    },
];

// Used in the Reports tab - will be calculated dynamically
const getMetrics = (tasks: Task[]) => ({
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.status === 'Completed Tasks').length,
    completionRate: tasks.length > 0 ? ((tasks.filter((t) => t.status === 'Completed Tasks').length / tasks.length) * 100).toFixed(1) : '0',
    totalRevenue: 9632250,
    quotesSent: 20,
    taskPerformance: [10, 15, 8, 20, 12],
});

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tasks',
        href: '/tasks',
    },
];

// Helper functions for UI
const getBadgeVariant = (priority: Task['priority']) => {
    switch (priority) {
        case 'Urgent':
        case 'High':
            return 'destructive';
        case 'Medium':
            return 'secondary';
        case 'Low':
            return 'outline';
        default:
            return 'secondary';
    }
};

const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
        case 'Completed Tasks':
            return 'outline';
        case 'Archive Tasks':
            return 'destructive';
        case 'Active Tasks':
            return 'secondary';
        case 'Open Tasks':
            return 'secondary';
        default:
            return 'secondary';
    }
};

// Utility functions
const getStatusColor = (status: string) => {
    switch (status) {
        case 'Active Tasks':
            return 'bg-blue-100 text-blue-800';
        case 'Completed Tasks':
            return 'bg-green-100 text-green-800';
        case 'Archive Tasks':
            return 'bg-yellow-100 text-yellow-800';
        case 'Open Tasks':
            return 'bg-gray-100 text-gray-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const getProgressColorByValue = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 30) return 'bg-amber-500';
    return 'bg-rose-500';
};

// Enhanced Task List Component
const EnhancedTaskList = ({
    tasks,
    users,
    onAddTask,
    onViewTask,
    onEditTask,
    onDeleteTask,
    onOpenFilter,
}: {
    tasks: Task[];
    users: User[];
    onAddTask: () => void;
    onViewTask: (task: Task) => void;
    onEditTask: (task: Task) => void;
    onDeleteTask: (taskId: number) => void;
    onOpenFilter: () => void;
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterPriority, setFilterPriority] = useState<Task['priority'] | 'all'>('all');
    const [filterStatus, setFilterStatus] = useState<Task['status'] | 'all'>('all');
    const [sortField, setSortField] = useState<string>('');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [groupBy, setGroupBy] = useState<'none' | 'project' | 'dueDate' | 'assignees' | 'priority' | 'status'>('none');
    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

    // Column management state - similar to project page
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set([
        'title', 'project', 'dueDate', 'assignees', 'priority', 'status'
    ]));
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);

    // Available columns - all sortable like project page
    const availableColumns = [
        { key: 'title', label: 'Task' },
        { key: 'project', label: 'Project' },
        { key: 'dueDate', label: 'Due Date' },
        { key: 'startDate', label: 'Start Date' },
        { key: 'assignees', label: 'Assignees' },
        { key: 'priority', label: 'Priority' },
        { key: 'status', label: 'Status' },
        { key: 'description', label: 'Description' },
        { key: 'tags', label: 'Tags' },
        { key: 'subtasks', label: 'Subtasks' },
        { key: 'dependencies', label: 'Dependencies' },
        { key: 'comments', label: 'Comments' },
    ];

    // Column management functions
    const toggleColumn = (columnKey: string) => {
        const newVisibleColumns = new Set(visibleColumns);
        if (newVisibleColumns.has(columnKey)) {
            newVisibleColumns.delete(columnKey);
        } else {
            newVisibleColumns.add(columnKey);
        }
        setVisibleColumns(newVisibleColumns);
    };

    const resetToDefaults = () => {
        setVisibleColumns(new Set(['title', 'project', 'dueDate', 'assignees', 'priority', 'status']));
    };

    const selectAllColumns = () => {
        const allColumns = new Set(availableColumns.map(col => col.key));
        setVisibleColumns(allColumns);
    };

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
        const matchesStatus = filterStatus === 'all' || task.status === filterStatus;

        return matchesSearch && matchesPriority && matchesStatus;
    }).sort((a, b) => {
        if (!sortField) return 0;

        let aValue: any;
        let bValue: any;

        switch (sortField) {
            case 'title':
                aValue = a.title;
                bValue = b.title;
                break;
            case 'project':
                aValue = a.project;
                bValue = b.project;
                break;
            case 'dueDate':
                aValue = new Date(a.dueDate);
                bValue = new Date(b.dueDate);
                break;
            case 'startDate':
                aValue = new Date(a.startDate);
                bValue = new Date(b.startDate);
                break;
            case 'assignees':
                aValue = a.assignees.join(', ');
                bValue = b.assignees.join(', ');
                break;
            case 'priority':
                aValue = a.priority;
                bValue = b.priority;
                break;
            case 'status':
                aValue = a.status;
                bValue = b.status;
                break;
            case 'description':
                aValue = a.description;
                bValue = b.description;
                break;
            case 'tags':
                aValue = a.tags.join(', ');
                bValue = b.tags.join(', ');
                break;
            case 'subtasks':
                aValue = a.subtasks.length;
                bValue = b.subtasks.length;
                break;
            case 'dependencies':
                aValue = a.dependencies.length;
                bValue = b.dependencies.length;
                break;
            case 'comments':
                aValue = a.comments.length;
                bValue = b.comments.length;
                break;
            default:
                return 0;
        }

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });

    // Toggle group collapse/expand
    const toggleGroup = (groupName: string) => {
        const newCollapsedGroups = new Set(collapsedGroups);
        if (newCollapsedGroups.has(groupName)) {
            newCollapsedGroups.delete(groupName);
        } else {
            newCollapsedGroups.add(groupName);
        }
        setCollapsedGroups(newCollapsedGroups);
    };

    // Expand all groups
    const expandAllGroups = () => {
        setCollapsedGroups(new Set());
    };

    // Collapse all groups
    const collapseAllGroups = () => {
        const groupedTasks = getGroupedTasks();
        const allGroupNames = Object.keys(groupedTasks);
        setCollapsedGroups(new Set(allGroupNames));
    };

    // Group tasks based on groupBy setting
    const getGroupedTasks = () => {
        if (groupBy === 'none') {
            return { 'All Tasks': filteredTasks };
        }

        if (groupBy === 'project') {
            const groups: { [key: string]: Task[] } = {};
            filteredTasks.forEach(task => {
                const projectKey = typeof task.project === 'string' ? task.project : 
                                  task.project?.title || task.project?.name || 'Unknown Project';
                if (!groups[projectKey]) {
                    groups[projectKey] = [];
                }
                groups[projectKey].push(task);
            });
            return groups;
        }

        if (groupBy === 'dueDate') {
            const groups: { [key: string]: Task[] } = {
                'Overdue': [],
                'Due Today': [],
                'Due This Week': [],
                'Due Next Week': [],
                'Due Later': []
            };

            const today = new Date();
            const nextWeek = new Date(today);
            nextWeek.setDate(today.getDate() + 7);
            const twoWeeks = new Date(today);
            twoWeeks.setDate(today.getDate() + 14);

            filteredTasks.forEach(task => {
                const dueDate = new Date(task.dueDate);
                if (dueDate < today) {
                    groups['Overdue'].push(task);
                } else if (dueDate.toDateString() === today.toDateString()) {
                    groups['Due Today'].push(task);
                } else if (dueDate <= nextWeek) {
                    groups['Due This Week'].push(task);
                } else if (dueDate <= twoWeeks) {
                    groups['Due Next Week'].push(task);
                } else {
                    groups['Due Later'].push(task);
                }
            });
            return groups;
        }

        if (groupBy === 'assignees') {
            const groups: { [key: string]: Task[] } = {};
            filteredTasks.forEach(task => {
                task.assignees.forEach(assignee => {
                    if (!groups[assignee]) {
                        groups[assignee] = [];
                    }
                    groups[assignee].push(task);
                });
            });
            return groups;
        }

        if (groupBy === 'priority') {
            const groups: { [key: string]: Task[] } = {
                'Urgent': [],
                'High': [],
                'Medium': [],
                'Low': []
            };

            filteredTasks.forEach(task => {
                if (groups[task.priority]) {
                    groups[task.priority].push(task);
                }
            });
            return groups;
        }

        if (groupBy === 'status') {
            const groups: { [key: string]: Task[] } = {
                'Open Tasks': [],
                'Active Tasks': [],
                'Completed': [],
                'Archive Tasks': []
            };

            filteredTasks.forEach(task => {
                if (groups[task.status]) {
                    groups[task.status].push(task);
                }
            });
            return groups;
        }

        return { 'All Tasks': filteredTasks };
    };

    // Get priority styling
    const getPriorityStyles = (priority: string) => {
        switch (priority) {
            case 'Urgent':
                return 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 ring-red-600/20';
            case 'High':
                return 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800 ring-orange-600/20';
            case 'Medium':
                return 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 ring-amber-600/20';
            case 'Low':
                return 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800 ring-green-600/20';
            default:
                return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 ring-gray-600/20';
        }
    };

    // Get status styling
    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'Completed Tasks':
                return 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 ring-emerald-600/20';
            case 'Archive Tasks':
                return 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 ring-amber-600/20';
            case 'Active Tasks':
                return 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800 ring-blue-600/20';
            case 'Open Tasks':
                return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 ring-slate-600/20';
            default:
                return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 ring-gray-600/20';
        }
    };

    // Helper function to get assignee name
    const getAssigneeName = (assignee: string | { id: number; name: string; email?: string }) => {
        return typeof assignee === 'string' ? assignee : assignee.name;
    };

    // Helper function to get member by ID
    const getMemberById = (memberId: string | number) => {
        // Find user by ID from the users prop
        const memberIdStr = memberId.toString();
        const user = users.find(u => u.id === memberIdStr);
        return user;
    };

    // Function to convert assignee IDs to names
    const convertAssigneeIdsToNames = (assigneeIds: any[]): string[] => {
        if (!Array.isArray(assigneeIds)) return [];
        
        return assigneeIds.map(id => {
            // First try to find in users array
            const user = users.find(u => u.id === parseInt(id));
            if (user) return user.name;
            
            // If not found in users, try to find in team members
            const teamMember = allTeamMembers.find(tm => tm.id === parseInt(id));
            if (teamMember) return teamMember.name;
            
            // If still not found, return the ID as string
            return id.toString();
        });
    };

    // Render cell content based on column type
    const renderCellContent = (task: Task, columnKey: string) => {
        switch (columnKey) {
            case 'title':
                return (
                    <div
                        className="text-sm font-medium text-foreground cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => onEditTask(task)}
                    >
                        {task.title}
                    </div>
                );
            case 'project':
                const projectName = typeof task.project === 'string' ? task.project : task.project?.title || task.project?.name || 'Unknown Project';
                return <span className="text-sm text-foreground">{projectName}</span>;
            case 'dueDate':
                try {
                    const dueDate = new Date(task.dueDate);
                    return <span className="text-sm text-foreground">{format(dueDate, 'MMM dd, yyyy')}</span>;
                } catch (error) {
                    return <span className="text-sm text-foreground">Invalid date</span>;
                }
            case 'startDate':
                try {
                    const startDate = new Date(task.startDate);
                    return <span className="text-sm text-foreground">{format(startDate, 'MMM dd, yyyy')}</span>;
                } catch (error) {
                    return <span className="text-sm text-foreground">Invalid date</span>;
                }
            case 'assignees':
                return (() => {
                    const assigneeNames: string[] = [];
                    
                    // First, try assignees array (should now contain names after transformation)
                    if (task.assignees && Array.isArray(task.assignees) && task.assignees.length > 0) {
                        task.assignees.forEach(assignee => {
                            if (typeof assignee === 'string') {
                                assigneeNames.push(assignee);
                            } else if (typeof assignee === 'number') {
                                // Handle case where assignees contains IDs
                                const assigneeUser = getMemberById(assignee);
                                if (assigneeUser) {
                                    assigneeNames.push(assigneeUser.name);
                                } else {
                                    assigneeNames.push(`Member ${assignee}`);
                                }
                            } else if (assignee && typeof assignee === 'object' && assignee.name) {
                                assigneeNames.push(assignee.name);
                            }
                        });
                    }
                    
                    // If no assignees from assignees array, try assignee_ids (convert IDs to names)
                    if (assigneeNames.length === 0 && task.assignee_ids && Array.isArray(task.assignee_ids) && task.assignee_ids.length > 0) {
                        task.assignee_ids.forEach(assigneeId => {
                            const assigneeUser = getMemberById(assigneeId);
                            if (assigneeUser) {
                                assigneeNames.push(assigneeUser.name);
                            } else {
                                assigneeNames.push(`Member ${assigneeId}`);
                            }
                        });
                    }
                    
                    // If still no assignees, try member_id
                    if (assigneeNames.length === 0 && task.member_id) {
                        const memberUser = getMemberById(task.member_id);
                        if (memberUser) {
                            assigneeNames.push(memberUser.name);
                        }
                    }
                    
                    // If still no assignees, try member (string)
                            if (assigneeNames.length === 0 && task.team_member && task.team_member !== 'Unassigned') {
            const teamMemberName = typeof task.team_member === 'string' ? task.team_member : task.team_member.name;
            assigneeNames.push(teamMemberName);
        }
                                    
                                    return (
                        <div className="flex flex-wrap gap-1">
                            {assigneeNames.length > 0 ? (
                                assigneeNames.map((name, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                        {name}
                                        </Badge>
                                ))
                            ) : (
                                    <span className="text-sm text-muted-foreground">No assignees</span>
                            )}
                    </div>
                );
                })();
            case 'priority':
                return (
                    <Badge className={`text-xs ${getPriorityStyles(task.priority)}`}>
                        {task.priority}
                    </Badge>
                );
            case 'status':
                return (
                    <Badge className={`text-xs ${getStatusStyles(task.status)}`}>
                        {task.status}
                    </Badge>
                );
            case 'description':
                return (
                    <span className="text-sm text-muted-foreground truncate max-w-xs">
                        {task.description}
                    </span>
                );
            case 'tags':
                return (
                    <div className="flex flex-wrap gap-1">
                        {task.tags && task.tags.length > 0 ? (
                            task.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                    {typeof tag === 'string' ? tag.split(':')[0] : tag}
                                </Badge>
                            ))
                        ) : (
                            <span className="text-sm text-muted-foreground">No tags</span>
                        )}
                    </div>
                );
            case 'subtasks':
                const completedSubtasks = task.subtasks ? task.subtasks.filter(st => st.completed).length : 0;
                const totalSubtasks = task.subtasks ? task.subtasks.length : 0;
                return (
                    <div className="text-sm text-foreground">
                        {completedSubtasks}/{totalSubtasks}
                    </div>
                );
            case 'dependencies':
                return (
                    <div className="text-sm text-foreground">
                        {task.dependencies ? task.dependencies.length : 0} deps
                    </div>
                );
            case 'comments':
                return (
                    <div className="text-sm text-foreground">
                        {task.comments ? task.comments.length : 0} comments
                    </div>
                );
            case 'customFields':
                return (
                    <div className="text-sm text-foreground">
                        {task.customFields && typeof task.customFields === 'object' 
                            ? Object.keys(task.customFields).length 
                            : 0} fields
                    </div>
                );
            default:
                return <span className="text-sm text-foreground">-</span>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Enhanced Filter Section */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                        <div className="relative w-full sm:flex-1 lg:max-w-md">
                            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search tasks..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                            <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as Task['status'] | 'all')}>
                                <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                    <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                    <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                                    <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20"
                                onClick={() => setIsColumnModalOpen(true)}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Column
                            </Button>
                            <Button
                                variant="outline"
                                className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20"
                                onClick={onOpenFilter}
                            >
                                <Filter className="mr-2 h-4 w-4" />
                                Filter
                            </Button>
                        </div>
                    </div>
                    <Button
                        onClick={onAddTask}
                        className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                    >
                        <Plus className="mr-2 h-5 w-5" /> Add Task
                    </Button>
                </div>
            </div>

            {/* Group By Controls */}
            <div className="flex flex-wrap items-center gap-3 mt-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">Group by:</span>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                {groupBy === 'none' ? 'None' :
                                    groupBy === 'project' ? 'Project' :
                                        groupBy === 'dueDate' ? 'Due Date' :
                                            groupBy === 'assignees' ? 'Assignees' :
                                                groupBy === 'priority' ? 'Priority' :
                                                    groupBy === 'status' ? 'Status' : 'None'}
                                <ChevronDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuItem onClick={() => setGroupBy('none')}>
                                None
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setGroupBy('project')}>
                                Project
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setGroupBy('dueDate')}>
                                Due Date
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setGroupBy('assignees')}>
                                Assignees
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setGroupBy('priority')}>
                                Priority
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setGroupBy('status')}>
                                Status
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* Expand/Collapse All buttons - Only show when grouping is active */}
                {groupBy !== 'none' && (
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={expandAllGroups}
                            className="text-xs"
                        >
                            Expand All
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={collapseAllGroups}
                            className="text-xs"
                        >
                            Collapse All
                        </Button>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                {/* Desktop Table View */}
                <div className="hidden lg:block">
                    {groupBy === 'none' ? (
                        <>
                            {/* Header - grid layout like project page */}
                            <div className={`grid gap-4 border-b border-border bg-muted p-4 font-medium text-foreground`}
                                style={{ gridTemplateColumns: `repeat(${visibleColumns.size + 1}, 1fr)` }}>
                                {availableColumns
                                    .filter(col => visibleColumns.has(col.key))
                                    .map(col => (
                                        <div key={col.key} className="cursor-pointer select-none flex items-center gap-1 hover:text-blue-600 transition-colors" onClick={() => handleSort(col.key)}>
                                            {col.label}
                                            <ArrowUpDown className="h-4 w-4" />
                                        </div>
                                    ))}
                                <div>Actions</div>
                            </div>
                            {/* Rows */}
                            <div className="divide-y divide-border">
                                {filteredTasks.map((task) => (
                                    <div key={task.id} className={`grid gap-4 p-4`}
                                        style={{ gridTemplateColumns: `repeat(${visibleColumns.size + 1}, 1fr)` }}>
                                        {availableColumns
                                            .filter(col => visibleColumns.has(col.key))
                                            .map(col => (
                                                <div key={col.key}>
                                                    {renderCellContent(task, col.key)}
                                                </div>
                                            ))}
                                        <div className="flex items-center space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 rounded-full p-0"
                                                onClick={() => onViewTask(task)}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 rounded-full p-0"
                                                onClick={() => onEditTask(task)}
                                            >
                                                <Edit3 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 rounded-full p-0"
                                                onClick={() => onDeleteTask(task.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(getGroupedTasks()).map(([groupName, groupTasks]) => (
                                groupTasks.length > 0 && (
                                    <div key={groupName} className="space-y-4">
                                        <div
                                            className="flex items-center justify-between cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                                            onClick={() => toggleGroup(groupName)}
                                        >
                                            <div className="flex items-center gap-2">
                                                {collapsedGroups.has(groupName) ? (
                                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                <h3 className="text-lg font-semibold text-foreground">{groupName}</h3>
                                            </div>
                                            <Badge variant="secondary" className="text-sm">
                                                {groupTasks.length} {groupTasks.length === 1 ? 'task' : 'tasks'}
                                            </Badge>
                                        </div>
                                        {!collapsedGroups.has(groupName) && (
                                            <div className="pl-6">
                                                <table className="w-full">
                                                    <thead>
                                                        <tr className="border-b border-border bg-muted/50">
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('title')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Task
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('project')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Project
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('dueDate')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Due Date
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('assignees')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Assignees
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('priority')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Priority
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                                                                <button
                                                                    onClick={() => handleSort('status')}
                                                                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                                                                >
                                                                    Status
                                                                    <ArrowUpDown className="h-4 w-4" />
                                                                </button>
                                                            </th>
                                                            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {groupTasks.map((task) => (
                                                            <tr key={task.id} className="transition-colors duration-200 hover:bg-muted/50">
                                                                <td className="px-6 py-4">
                                                                    <div
                                                                        className="text-sm font-medium text-foreground cursor-pointer hover:text-blue-600 transition-colors"
                                                                        onClick={() => onEditTask(task)}
                                                                    >
                                                                        {task.title}
                                                                    </div>
                                                                </td>
                                                                                                                                 <td className="px-6 py-4 text-sm text-foreground">
                                                                     {typeof task.project === 'string' ? task.project : 
                                                                      task.project?.title || task.project?.name || 'Unknown Project'}
                                                                 </td>
                                                                <td className="px-6 py-4 text-sm text-foreground">{task.dueDate}</td>
                                                                <td className="px-6 py-4">
                                                                    <div className="space-y-1">
                                                                        {(() => {
                                                                            // Try to get assignee names from various possible data sources
                                                                            const assigneeNames: string[] = [];
                                                                            
                                                                            // First, try assignee_ids (convert IDs to names)
                                                                            if (task.assignee_ids && Array.isArray(task.assignee_ids) && task.assignee_ids.length > 0) {
                                                                                task.assignee_ids.forEach(assigneeId => {
                                                                                    const assignee = getMemberById(assigneeId);
                                                                                    if (assignee) {
                                                                                        assigneeNames.push(assignee.name);
                                                                                    } else {
                                                                                        assigneeNames.push(`Member ${assigneeId}`);
                                                                                    }
                                                                                });
                                                                            }
                                                                            
                                                                            // If no assignee_ids, try assignees array
                                                                            if (assigneeNames.length === 0 && task.assignees && Array.isArray(task.assignees) && task.assignees.length > 0) {
                                                                                task.assignees.forEach(assignee => {
                                                                                    if (typeof assignee === 'string') {
                                                                                        assigneeNames.push(assignee);
                                                                                    } else if (typeof assignee === 'number') {
                                                                                        // Handle case where assignees contains IDs
                                                                                        const assigneeUser = getMemberById(assignee);
                                                                                        if (assigneeUser) {
                                                                                            assigneeNames.push(assigneeUser.name);
                                                                                        } else {
                                                                                            assigneeNames.push(`Member ${assignee}`);
                                                                                        }
                                                                                    } else if (assignee && typeof assignee === 'object' && assignee.name) {
                                                                                        assigneeNames.push(assignee.name);
                                                                                    }
                                                                                });
                                                                            }
                                                                            
                                                                            // If still no assignees, try member_id
                                                                            if (assigneeNames.length === 0 && task.member_id) {
                                                                                const member = getMemberById(task.member_id);
                                                                                if (member) {
                                                                                    assigneeNames.push(member.name);
                                                                                }
                                                                            }
                                                                            
                                                                            // Render the assignee names
                                                                            if (assigneeNames.length > 0) {
                                                                                return assigneeNames.map((name, i) => (
                                                                            <div key={i} className="text-sm text-foreground">
                                                                                    {name}
                                                                            </div>
                                                                                ));
                                                                            } else {
                                                                                return <div className="text-sm text-muted-foreground">No assignees</div>;
                                                                            }
                                                                        })()}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <span
                                                                        className={cn(
                                                                            'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                                                                            getPriorityStyles(task.priority),
                                                                        )}
                                                                    >
                                                                        {task.priority}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <span
                                                                        className={cn(
                                                                            'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                                                                            getStatusStyles(task.status),
                                                                        )}
                                                                    >
                                                                        {task.status}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center gap-2">
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 w-8 border-gray-200 p-0 hover:bg-gray-50"
                                                                            onClick={() => onEditTask(task)}
                                                                        >
                                                                            <Edit3 className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 w-8 border-gray-200 p-0 hover:border-red-200 hover:bg-red-50"
                                                                            onClick={() => onDeleteTask(task.id)}
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                )
                            ))}
                        </div>
                    )}
                </div>

                {/* Enhanced Mobile/Tablet Card View */}
                <div className="block lg:hidden">
                    {groupBy === 'none' ? (
                        <div className="divide-y divide-border">
                            {filteredTasks.map((task) => (
                                <div key={task.id} className="p-4 transition-colors duration-200 hover:bg-muted/50 sm:p-6">
                                    <div className="space-y-3 sm:space-y-4">
                                        {/* Header with title and actions */}
                                        <div className="flex items-start justify-between gap-2 sm:gap-4">
                                            <div className="min-w-0 flex-1">
                                                <h3
                                                    className="text-base leading-6 font-semibold text-foreground sm:text-lg cursor-pointer hover:text-blue-600 transition-colors"
                                                    onClick={() => onEditTask(task)}
                                                >
                                                    {task.title}
                                                </h3>
                                            </div>
                                            <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 w-8 border-border p-0 hover:bg-muted sm:h-9 sm:w-9"
                                                    onClick={() => onViewTask(task)}
                                                >
                                                    <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 w-8 border-border p-0 hover:bg-muted sm:h-9 sm:w-9"
                                                    onClick={() => onEditTask(task)}
                                                >
                                                    <Edit3 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 w-8 border-border p-0 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 sm:h-9 sm:w-9"
                                                    onClick={() => onDeleteTask(task.id)}
                                                >
                                                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Project and Due Date */}
                                        <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                                            <div className="flex items-center">
                                                <span className="w-20 font-medium text-muted-foreground">Project:</span>
                                                                                                 <span className="font-medium text-foreground">
                                                     {typeof task.project === 'string' ? task.project : 
                                                      task.project?.title || task.project?.name || 'Unknown Project'}
                                                 </span>
                                            </div>
                                            <div className="flex items-center">
                                                <span className="w-16 font-medium text-muted-foreground">Due:</span>
                                                <span className="font-medium text-foreground">{task.dueDate}</span>
                                            </div>
                                        </div>

                                        {/* Assignees */}
                                        {(() => {
                                            // Try to get assignee names from various possible data sources
                                            const assigneeNames: string[] = [];
                                            
                                            // First, try assignee_ids (convert IDs to names)
                                            if (task.assignee_ids && Array.isArray(task.assignee_ids) && task.assignee_ids.length > 0) {
                                                task.assignee_ids.forEach(assigneeId => {
                                                    const assignee = getMemberById(assigneeId);
                                                    if (assignee) {
                                                        assigneeNames.push(assignee.name);
                                                    } else {
                                                        assigneeNames.push(`Member ${assigneeId}`);
                                                    }
                                                });
                                            }
                                            
                                            // If no assignee_ids, try assignees array
                                            if (assigneeNames.length === 0 && task.assignees && Array.isArray(task.assignees) && task.assignees.length > 0) {
                                                task.assignees.forEach(assignee => {
                                                    if (typeof assignee === 'string') {
                                                        assigneeNames.push(assignee);
                                                    } else if (typeof assignee === 'number') {
                                                        // Handle case where assignees contains IDs
                                                        const assigneeUser = getMemberById(assignee);
                                                        if (assigneeUser) {
                                                            assigneeNames.push(assigneeUser.name);
                                                        } else {
                                                            assigneeNames.push(`Member ${assignee}`);
                                                        }
                                                    } else if (assignee && typeof assignee === 'object' && assignee.name) {
                                                        assigneeNames.push(assignee.name);
                                                    }
                                                });
                                            }
                                            
                                            // If still no assignees, try member_id
                                            if (assigneeNames.length === 0 && task.member_id) {
                                                const member = getMemberById(task.member_id);
                                                if (member) {
                                                    assigneeNames.push(member.name);
                                                }
                                            }
                                            
                                            // Render the assignee names
                                            if (assigneeNames.length > 0) {
                                                return (
                                            <div>
                                                <span className="mb-2 block text-sm font-medium text-muted-foreground">Assignees:</span>
                                                <div className="flex flex-wrap gap-2">
                                                            {assigneeNames.map((name, i) => (
                                                        <span
                                                            key={i}
                                                            className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm font-medium text-foreground"
                                                        >
                                                                    {name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                                );
                                            } else {
                                                return (
                                                    <div>
                                                        <span className="mb-2 block text-sm font-medium text-muted-foreground">Assignees:</span>
                                                        <span className="text-sm text-muted-foreground">No assignees</span>
                                                    </div>
                                                );
                                            }
                                        })()}

                                        {/* Priority and Status */}
                                        <div className="flex items-center justify-between pt-2">
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-medium text-muted-foreground">Priority:</span>
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ring-1 ring-inset',
                                                        getPriorityStyles(task.priority),
                                                    )}
                                                >
                                                    {task.priority}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-medium text-muted-foreground">Status:</span>
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ring-1 ring-inset',
                                                        getStatusStyles(task.status),
                                                    )}
                                                >
                                                    {task.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(getGroupedTasks()).map(([groupName, groupTasks]) => (
                                groupTasks.length > 0 && (
                                    <div key={groupName} className="space-y-4">
                                        <div
                                            className="flex items-center justify-between cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                                            onClick={() => toggleGroup(groupName)}
                                        >
                                            <div className="flex items-center gap-2">
                                                {collapsedGroups.has(groupName) ? (
                                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                <h3 className="text-lg font-semibold text-foreground">{groupName}</h3>
                                            </div>
                                            <Badge variant="secondary" className="text-sm">
                                                {groupTasks.length} {groupTasks.length === 1 ? 'task' : 'tasks'}
                                            </Badge>
                                        </div>
                                        {!collapsedGroups.has(groupName) && (
                                            <div className="pl-6">
                                                <div className="divide-y divide-border">
                                                    {groupTasks.map((task) => (
                                                        <div key={task.id} className="p-4 transition-colors duration-200 hover:bg-muted/50 sm:p-6">
                                                            <div className="space-y-3 sm:space-y-4">
                                                                {/* Header with title and actions */}
                                                                <div className="flex items-start justify-between gap-2 sm:gap-4">
                                                                    <div className="min-w-0 flex-1">
                                                                        <h3
                                                                            className="text-base leading-6 font-semibold text-foreground sm:text-lg cursor-pointer hover:text-blue-600 transition-colors"
                                                                            onClick={() => onEditTask(task)}
                                                                        >
                                                                            {task.title}
                                                                        </h3>
                                                                    </div>
                                                                    <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 w-8 border-border p-0 hover:bg-muted sm:h-9 sm:w-9"
                                                                            onClick={() => onViewTask(task)}
                                                                        >
                                                                            <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 w-8 border-border p-0 hover:bg-muted sm:h-9 sm:w-9"
                                                                            onClick={() => onEditTask(task)}
                                                                        >
                                                                            <Edit3 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="outline"
                                                                            size="sm"
                                                                            className="h-8 w-8 border-border p-0 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 sm:h-9 sm:w-9"
                                                                            onClick={() => onDeleteTask(task.id)}
                                                                        >
                                                                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                                                        </Button>
                                                                    </div>
                                                                </div>

                                                                {/* Project and Due Date */}
                                                                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                                                                    <div className="flex items-center">
                                                                        <span className="w-20 font-medium text-gray-500">Project:</span>
                                                                        <span className="font-medium text-gray-900">
                                             {typeof task.project === 'string' ? task.project : 
                                              task.project?.title || task.project?.name || 'Unknown Project'}
                                         </span>
                                                                    </div>
                                                                    <div className="flex items-center">
                                                                        <span className="w-16 font-medium text-gray-500">Due:</span>
                                                                        <span className="font-medium text-gray-900">{task.dueDate}</span>
                                                                    </div>
                                                                </div>

                                                                {/* Assignees */}
                                                                {(() => {
                                                                    // Try to get assignee names from various possible data sources
                                                                    const assigneeNames: string[] = [];
                                                                    
                                                                    // First, try assignee_ids (convert IDs to names)
                                                                    if (task.assignee_ids && Array.isArray(task.assignee_ids) && task.assignee_ids.length > 0) {
                                                                        task.assignee_ids.forEach(assigneeId => {
                                                                            const assignee = getMemberById(assigneeId);
                                                                            if (assignee) {
                                                                                assigneeNames.push(assignee.name);
                                                                            } else {
                                                                                assigneeNames.push(`Member ${assigneeId}`);
                                                                            }
                                                                        });
                                                                    }
                                                                    
                                                                    // If no assignee_ids, try assignees array
                                                                    if (assigneeNames.length === 0 && task.assignees && Array.isArray(task.assignees) && task.assignees.length > 0) {
                                                                        task.assignees.forEach(assignee => {
                                                                            if (typeof assignee === 'string') {
                                                                                assigneeNames.push(assignee);
                                                                            } else if (typeof assignee === 'number') {
                                                                                // Handle case where assignees contains IDs
                                                                                const assigneeUser = getMemberById(assignee);
                                                                                if (assigneeUser) {
                                                                                    assigneeNames.push(assigneeUser.name);
                                                                                } else {
                                                                                    assigneeNames.push(`Member ${assignee}`);
                                                                                }
                                                                            } else if (assignee && typeof assignee === 'object' && assignee.name) {
                                                                                assigneeNames.push(assignee.name);
                                                                            }
                                                                        });
                                                                    }
                                                                    
                                                                    // If still no assignees, try member_id
                                                                    if (assigneeNames.length === 0 && task.member_id) {
                                                                        const member = getMemberById(task.member_id);
                                                                        if (member) {
                                                                            assigneeNames.push(member.name);
                                                                        }
                                                                    }
                                                                    
                                                                    // Render the assignee names
                                                                    if (assigneeNames.length > 0) {
                                                                        return (
                                                                    <div>
                                                                        <span className="mb-2 block text-sm font-medium text-gray-500">Assignees:</span>
                                                                        <div className="flex flex-wrap gap-2">
                                                                                    {assigneeNames.map((name, i) => (
                                                                                <span
                                                                                    key={i}
                                                                                    className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-800"
                                                                                >
                                                                                            {name}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                        );
                                                                    } else {
                                                                        return (
                                                                            <div>
                                                                                <span className="mb-2 block text-sm font-medium text-gray-500">Assignees:</span>
                                                                                <span className="text-sm text-gray-500">No assignees</span>
                                                                            </div>
                                                                        );
                                                                    }
                                                                })()}

                                                                {/* Priority and Status */}
                                                                <div className="flex items-center justify-between pt-2">
                                                                    <div className="flex items-center gap-3">
                                                                        <span className="text-sm font-medium text-gray-500">Priority:</span>
                                                                        <span
                                                                            className={cn(
                                                                                'inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ring-1 ring-inset',
                                                                                getPriorityStyles(task.priority),
                                                                            )}
                                                                        >
                                                                            {task.priority}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex items-center gap-3">
                                                                        <span className="text-sm font-medium text-gray-500">Status:</span>
                                                                        <span
                                                                            className={cn(
                                                                                'inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ring-1 ring-inset',
                                                                                getStatusStyles(task.status),
                                                                            )}
                                                                        >
                                                                            {task.status}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            ))}
                        </div>
                    )}
                </div>

                {filteredTasks.length === 0 && (
                    <div className="p-12 text-center">
                        <div className="mx-auto h-12 w-12 text-gray-400">
                            <Search className="h-12 w-12" />
                        </div>
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No tasks found</h3>
                        <p className="mt-2 text-sm text-gray-500">Try adjusting your search or filter criteria</p>
                    </div>
                )}
            </div>

            {/* Column Management Modal - exactly like project page */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Manage Table Columns</DialogTitle>
                        <DialogDescription>
                            Select which columns to display in the task list table.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={selectAllColumns}>
                                    Select All
                                </Button>
                                <Button variant="outline" size="sm" onClick={resetToDefaults}>
                                    Reset to Defaults
                                </Button>
                            </div>
                            <span className="text-sm text-muted-foreground">
                                {visibleColumns.size} of {availableColumns.length} columns selected
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                            {availableColumns.map((column) => (
                                <div
                                    key={column.key}
                                    className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50"
                                >
                                    <input
                                        type="checkbox"
                                        id={column.key}
                                        checked={visibleColumns.has(column.key)}
                                        onChange={() => toggleColumn(column.key)}
                                        className="h-4 w-4 rounded border-border text-blue-600 focus:ring-blue-500"
                                    />
                                    <label htmlFor={column.key} className="flex-1 text-sm font-medium text-foreground cursor-pointer">
                                        {column.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsColumnModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={() => setIsColumnModalOpen(false)}>
                            Apply Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

// Enhanced Task Details Dialog
const EnhancedTaskDetailsDialog = ({
    task,
    onClose,
    users,
    onUpdateTask,
    onOpenDependencyManager,
    projects,
    loadingProjects,
    projectsFromAPI,
    projectsError,
    fetchProjectsFromAPI,
    loadingTaskDetails,
}: {
    task: Task;
    onClose: () => void;
    users: { id: string; name: string; email: string; avatar?: string }[];
    onUpdateTask: (updatedTask: Task) => void;
    onOpenDependencyManager?: (task: Task) => void;
    projects?: Array<{id: number, name: string, member_id?: number, member_name?: string, member_email?: string}>;
    loadingProjects: boolean;
    projectsFromAPI: Array<{id: number, name: string, member_id?: number, member_name?: string, member_email?: string}>;
    projectsError: string | null;
    fetchProjectsFromAPI: () => Promise<void>;
    loadingTaskDetails: boolean;
}) => {
    const [activeTab, setActiveTab] = useState('details');
    const [editMode, setEditMode] = useState(false);
    const [showMore, setShowMore] = useState(false);
    
    // State for editable fields
    const [editableTask, setEditableTask] = useState<Task>({
        ...task,
        hours_spent: task.hours_spent || 0,
        minutes_spent: task.minutes_spent || 0,
        time_notes: task.time_notes || '',
        editable_hours: task.editable_hours || 0,
        editable_minutes: task.editable_minutes || 0,
        editable_notes: task.editable_notes || ''
    });
    
    // Update editableTask when task prop changes (including when files are loaded)
    useEffect(() => {
        setEditableTask({
            ...task,
            hours_spent: task.hours_spent || 0,
            minutes_spent: task.minutes_spent || 0,
            time_notes: task.time_notes || '',
            editable_hours: task.editable_hours || 0,
            editable_minutes: task.editable_minutes || 0,
            editable_notes: task.editable_notes || ''
        });
        
        // Ensure files are loaded when task changes
        if (task && task.id && (!(task as any).task_files || (task as any).task_files.length === 0)) {
            // Load files if they are not present
            fetch(`/api/tasks/${task.id}/files`)
                .then(response => response.json())
                .then(data => {
                    if (data.success && data.data.length > 0) {
                        // Update the task with files
                        const updatedTask = {
                            ...task,
                            task_files: data.data
                        };
                        onUpdateTask(updatedTask);
                    }
                })
                .catch(error => {
                    console.error('Error loading files in useEffect:', error);
                });
        }
    }, [task, onUpdateTask]);
    
    // New state for enhanced functionality
    const [showCustomFieldsModal, setShowCustomFieldsModal] = useState(false);
    const [showTagsModal, setShowTagsModal] = useState(false);
    const [showSubtasksModal, setShowSubtasksModal] = useState(false);
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
    const [newTag, setNewTag] = useState('');
    const [newCustomField, setNewCustomField] = useState({ key: '', value: '' });
    
    // Custom fields state - initialize from task data or empty array
    const [customFields, setCustomFields] = useState(() => {
        // Convert task custom fields to array format if they exist
        if (task.customFields && typeof task.customFields === 'object') {
            return Object.entries(task.customFields).map(([key, value]) => ({
                key: key,
                value: value as string
            }));
        }
        return [];
    });
    
    // Mock tags
    const [tags, setTags] = useState(['planning:blue', 'design:purple', 'urgent:red']);

    // State for email compose modal
    const [showEmailCompose, setShowEmailCompose] = useState(false);
    const [emailForm, setEmailForm] = useState({
        recipient_email: '',
        subject: '',
        body: '',
        cc: '',
        bcc: ''
    });

    // State for emails
    const [emails, setEmails] = useState<any[]>([]);
    const [loadingEmails, setLoadingEmails] = useState(false);
    const [emailSearchQuery, setEmailSearchQuery] = useState('');

    // Parse tag to extract name and color
    const parseTag = (tag: string) => {
        const [name, colorName = 'blue'] = tag.split(':');
        return { name, colorName };
    };

    // Function to fetch emails for this task
    const fetchEmails = async () => {
        if (!editableTask) return;
        
        setLoadingEmails(true);
        try {
            console.log('Fetching emails for task ID:', editableTask.id);
            console.log('API URL:', `/api/emails/task?task_id=${editableTask.id}`);
            
            const response = await fetch(`/api/emails/task?task_id=${editableTask.id}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                }
            });
            
            console.log('Email fetch response status:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('Email fetch response data:', data);
                if (data.success) {
                    setEmails(data.data || []);
                    console.log('Emails set successfully:', data.data || []);
                    console.log('Number of emails found:', (data.data || []).length);
                } else {
                    console.error('API returned success: false', data);
                }
            } else {
                const errorText = await response.text();
                console.error('Failed to fetch emails:', response.status, response.statusText, errorText);
            }
        } catch (error) {
            console.error('Error fetching emails:', error);
        } finally {
            setLoadingEmails(false);
        }
    };

    // Fetch emails when dialog opens
    useEffect(() => {
        if (editableTask) {
            fetchEmails();
        }
    }, [editableTask?.id]);

    const handleSendEmail = async () => {
        if (!editableTask) return;
        
        try {
            console.log('Sending email for task:', editableTask.id);
            console.log('Task details:', {
                id: editableTask.id,
                title: editableTask.title,
                project_id: editableTask.project_id
            });
            
            const formData = new FormData();
            formData.append('recipient', emailForm.recipient_email);
            formData.append('subject', emailForm.subject);
            formData.append('message', emailForm.body);
            formData.append('taskTitle', editableTask.title);
            formData.append('taskId', editableTask.id.toString()); // Ensure it's a string
            formData.append('taskPriority', (editableTask.priority || 'Medium').toLowerCase());
            // Send taskDetails as individual fields since FormData doesn't handle nested objects well
            formData.append('taskDetails[status]', editableTask.status || '');
            formData.append('taskDetails[assignee]', editableTask.assignee || '');
            formData.append('taskDetails[due_date]', editableTask.dueDate || '');
            formData.append('taskDetails[project]', editableTask.project || '');
            // Send comments as individual fields (empty array)
            // formData.append('comments', JSON.stringify([])); // Empty comments array
            
            console.log('Email form data:', {
                recipient: emailForm.recipient_email,
                subject: emailForm.subject,
                taskId: editableTask.id,
                taskPriority: (editableTask.priority || 'Medium').toLowerCase(),
                taskTitle: editableTask.title
            });
            
            const response = await fetch('/api/emails/send-task', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });
            
            console.log('Send email response status:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                if (data.email) {
                    // Add the new email to the emails list immediately
                    const newEmail = {
                        id: data.email.id,
                        recipient_email: data.email.recipient_email,
                        subject: data.email.subject,
                        body: data.email.body,
                        task_id: data.email.task_id,
                        project_id: data.email.project_id,
                        created_at: data.email.created_at,
                        cc: emailForm.cc,
                        bcc: emailForm.bcc
                    };
                    
                    setEmails(prevEmails => [newEmail, ...prevEmails]);
                    
                    // Reset form and close modal
                    setEmailForm({
                        recipient_email: '',
                        subject: '',
                        body: '',
                        cc: '',
                        bcc: ''
                    });
                    setShowEmailCompose(false);
                    
                    // Show success notification
                    const notification = document.createElement('div');
                    notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                    notification.innerHTML = `
                        <div class="flex items-center">
                            <div class="flex-shrink-0">
                                <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                                </svg>
                            </div>
                            <div class="ml-3">
                                <p class="text-sm font-medium text-green-800">
                                    Email sent successfully!
                                </p>
                            </div>
                        </div>
                    `;
                    document.body.appendChild(notification);
                    setTimeout(() => {
                        notification.remove();
                    }, 3000);
                }
            } else {
                // Handle error response
                const errorData = await response.json();
                console.error('Email send error response:', errorData);
                
                // Show specific error notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="flex-shrink-0">
                            <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm8.707-8.707a1 1 0 00-1.414-1.414L11 9.586 9.707 8.293a1 1 0 00-1.414 1.414L9.586 11l-1.293 1.293a1 1 0 101.414 1.414L11 12.414l1.293 1.293a1 1 0 001.414-1.414L12.414 11l1.293-1.293a1 1 0 000-1.414z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-red-800">
                                Validation Error: ${errorData.message || 'Unknown error'}
                            </p>
                            ${errorData.errors ? `<p class="text-xs text-red-600 mt-1">${JSON.stringify(errorData.errors)}</p>` : ''}
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 5000);
            }
        } catch (error) {
            console.error('Error sending email:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm8.707-8.707a1 1 0 00-1.414-1.414L11 9.586 9.707 8.293a1 1 0 00-1.414 1.414L9.586 11l-1.293 1.293a1 1 0 101.414 1.414L11 12.414l1.293 1.293a1 1 0 001.414-1.414L12.414 11l1.293-1.293a1 1 0 000-1.414z" clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm font-medium text-red-800">
                            Failed to send email. Please try again.
                        </p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleCommentSubmit = (comment: string, mentions: string[], attachments: File[]) => {
        if (comment.trim() || attachments.length > 0) {
            const newComment = {
                id: Date.now(),
                user: mockUser.name,
                text: comment,
                timestamp: format(new Date(), 'yyyy-MM-dd'),
                mentions,
                attachments: attachments.map((file) => file.name),
            };

            const updatedTask = {
                ...task,
                comments: [...task.comments, newComment],
            };

            onUpdateTask(updatedTask);
        }
    };

    const handleStatusChange = (status: Task['status']) => {
        onUpdateTask({
            ...task,
            status,
        });
    };

    const handleSubtaskToggle = (subtaskId: number, completed: boolean) => {
        const updatedSubtasks = task.subtasks.map((subtask) => (subtask.id === subtaskId ? { ...subtask, completed } : subtask));

        onUpdateTask({
            ...task,
            subtasks: updatedSubtasks,
        });
    };

    // Handler functions for enhanced functionality
    const handleAddSubtask = () => {
        if (newSubtaskTitle.trim()) {
            const newSubtask = {
                id: Date.now(),
                title: newSubtaskTitle,
                completed: false,
                category: 'General'
            };
            
            onUpdateTask({
                ...task,
                subtasks: [...task.subtasks, newSubtask]
            });
            
            setNewSubtaskTitle('');
            setShowSubtasksModal(false);
        }
    };

    const handleAddTag = () => {
        if (newTag.trim()) {
            const tagWithColor = `${newTag}:blue`;
            setTags([...tags, tagWithColor]);
            setNewTag('');
            setShowTagsModal(false);
        }
    };

    const handleAddCustomField = () => {
        if (newCustomField.key.trim() && newCustomField.value.trim()) {
            const updatedCustomFields = [...customFields, newCustomField];
            setCustomFields(updatedCustomFields);
            
            // Convert array to object format for API
            const customFieldsObject = updatedCustomFields.reduce((acc, field) => {
                acc[field.key] = field.value;
                return acc;
            }, {} as Record<string, string>);
            
            // Update the task with new custom fields
            onUpdateTask({
                ...task,
                customFields: customFieldsObject
            });
            
            setNewCustomField({ key: '', value: '' });
            setShowCustomFieldsModal(false);
        }
    };

    const handleRemoveCustomField = (index: number) => {
        const updatedCustomFields = customFields.filter((_, i) => i !== index);
        setCustomFields(updatedCustomFields);
        
        // Convert array to object format for API
        const customFieldsObject = updatedCustomFields.reduce((acc, field) => {
            acc[field.key] = field.value;
            return acc;
        }, {} as Record<string, string>);
        
        // Update the task with updated custom fields
        onUpdateTask({
            ...task,
            customFields: customFieldsObject
        });
    };



    const getMemberName = (memberId: string | number) => {
        // Find user by ID from the users prop
        const user = users.find(u => u.id === memberId.toString());
        return user ? user.name : null;
    };

    const getMemberById = (memberId: string | number) => {
        // Find user by ID from the users prop
        return users.find(u => u.id === memberId.toString());
    };

    // Mock recipients for email integration
    const emailRecipients = [
        ...users.map((user) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            type: 'team' as const,
        })),
        {
            id: 'client1',
            name: 'Client Contact',
            email: 'client@example.com',
            type: 'client' as const,
        },
        {
            id: 'sub1',
            name: 'Plumbing Contractor',
            email: 'plumber@example.com',
            type: 'subcontractor' as const,
        },
        {
            id: 'sub2',
            name: 'Electrical Contractor',
            email: 'electrician@example.com',
            type: 'subcontractor' as const,
        },
    ];

    // Enhanced file handler functions
    const handleFileUpload = async (
        files: File[],
        metadata: {
            category?: string;
            tags?: string[];
            projectId?: string;
            roomId?: string;
            description?: string;
        },
    ) => {
        try {
            
            // Create FormData for file upload
            const formData = new FormData();
            files.forEach((file, index) => {
                formData.append(`files[${index}]`, file);
            });
            
            // Add metadata
            formData.append('category', metadata.category || '');
            formData.append('tags', JSON.stringify(metadata.tags || []));
            formData.append('projectId', metadata.projectId || '');
            formData.append('roomId', metadata.roomId || '');
            formData.append('description', metadata.description || '');
            formData.append('taskId', task.id.toString());
            
            // Use task's project_id as fallback if metadata.projectId is empty
            const projectId = metadata.projectId || task.project_id;
            
            if (!projectId) {
                throw new Error('No project ID available for file upload');
            }
            
            // Make API call to upload files
            const response = await fetch(`/api/projects/${projectId}/files/upload`, {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                
                // Automatically refresh the task to get updated file data
                try {
                    const taskResponse = await fetch(`/api/tasks/${task.id}`);
                    
                    if (taskResponse.ok) {
                        const taskData = await taskResponse.json();
                        
                        if (taskData.success) {
                            // Also load files separately to ensure they are included
                            try {
                                const filesResponse = await fetch(`/api/tasks/${task.id}/files`);
                                if (filesResponse.ok) {
                                    const filesData = await filesResponse.json();
                                    if (filesData.success) {
                                        // Ensure files are included in the task data
                                        taskData.data.task_files = filesData.data;
                                    }
                                }
                            } catch (filesError) {
                                console.error('Error loading files after upload:', filesError);
                            }
                            
                            // Update the task with new file data
                            onUpdateTask(taskData.data);
                            
                            // Show success message
                            const notification = document.createElement('div');
                            notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                            notification.innerHTML = `
                                <div class="flex items-center">
                                    <div class="ml-3">
                                        <p class="text-sm font-medium">
                                            Files uploaded and displayed successfully!
                                        </p>
                                    </div>
                                </div>
                            `;
                            document.body.appendChild(notification);
                            
                            // Remove notification after 3 seconds
                            setTimeout(() => {
                                if (notification.parentNode) {
                                    notification.parentNode.removeChild(notification);
                                }
                            }, 3000);
                        } else {
                            console.error('Task refresh failed:', taskData.message);
                        }
                    } else {
                        console.error('Task refresh failed with status:', taskResponse.status);
                    }
                } catch (refreshError) {
                    console.error('Error refreshing task after upload:', refreshError);
                }
            } else {
                throw new Error(data.message || 'Failed to upload files');
            }
        } catch (error) {
            console.error('Error uploading files:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Uploading Files!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to upload files.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleFileDelete = async (fileId: string) => {
        try {
            const response = await fetch(`/api/files/${fileId}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                }
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Delete error response:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                // Refresh the task to get updated file data
                const taskResponse = await fetch(`/api/tasks/${task.id}`);
                if (taskResponse.ok) {
                    const taskData = await taskResponse.json();
                    if (taskData.success) {
                        onUpdateTask(taskData.data);
                    }
                }
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">File Deleted Successfully!</p>
                            <p class="text-sm">The file has been permanently deleted.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(data.message || 'Failed to delete file');
            }
        } catch (error) {
            console.error('Error deleting file:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Deleting File!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to delete file.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleFileDownload = async (fileId: string) => {
        try {
            const response = await fetch(`/api/files/${fileId}/download`);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Download error response:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            // Get the file blob
            const blob = await response.blob();
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = ''; // Browser will use the filename from the response
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error downloading file:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Downloading File!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to download file.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };


    const handleFileShare = async (fileId: string, recipients: string[]) => {
        try {
            
            const response = await fetch(`/api/files/${fileId}/share`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    recipients: recipients,
                    taskId: task.id
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">File Shared Successfully!</p>
                            <p class="text-sm">File has been shared with ${recipients.length} recipient(s).</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(data.message || 'Failed to share file');
            }
        } catch (error) {
            console.error('Error sharing file:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Sharing File!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to share file.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleEmailThreadSend = (subject: string, body: string, to: string[], cc: string[], includeComments: boolean, attachments: File[]) => {
        console.log('Send email:', { subject, body, to, includeComments });
    };

    // Handle saving task changes
    const handleSaveTask = async () => {
        try {
            console.log('Saving task changes:', editableTask);
            
            // Convert assignee names to IDs for API
            const assigneeIds = [];
            if (editableTask.assignees && editableTask.assignees.length > 0) {
                editableTask.assignees.forEach(assigneeName => {
                    if (typeof assigneeName === 'string') {
                        // Find user by name
                        const user = users.find(u => u.name === assigneeName);
                        if (user) {
                            assigneeIds.push(parseInt(user.id));
                        }
                    } else if (typeof assigneeName === 'number') {
                        assigneeIds.push(assigneeName);
                    }
                });
            }
            
            // Prepare the data for API update
            const updateData = {
                title: editableTask.title,
                description: editableTask.description,
                start_date: editableTask.startDate,
                due_date: editableTask.dueDate,
                priority: editableTask.priority,
                status: editableTask.status,
                project_id: editableTask.project_id,
                member_id: editableTask.member_id,
                assignees: assigneeIds,
                subtasks: editableTask.subtasks || task.subtasks || [],
                custom_fields: editableTask.customFields || task.customFields || {},
                tags: editableTask.tags || task.tags || [],
                dependencies: editableTask.dependencies || task.dependencies || [],
                comments: editableTask.comments || task.comments || [],
                progress: editableTask.progress || task.progress || 0,
                files: editableTask.files || task.files || [],
                email_recipients: editableTask.emailRecipients || task.emailRecipients || [],
                activity_log: editableTask.activityLog || task.activityLog || []
            };

            // Make API call to update task
            const response = await fetch(`/api/tasks/${editableTask.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Task update API response:', data);

            if (data.success) {
                // Create a merged task object that preserves original data while applying updates
                const mergedTask = {
                    ...task,
                    ...editableTask,
                    assignees: editableTask.assignees || task.assignees,
                    // Preserve other important fields from original task
                    member: editableTask.member || task.member,
                    member_id: editableTask.member_id || task.member_id,
                    project: editableTask.project || task.project,
                    project_id: editableTask.project_id || task.project_id,
                };
                
                // Update the task in parent component
                onUpdateTask(mergedTask);
                setEditMode(false);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Task Updated Successfully!</p>
                            <p class="text-sm">Task "${editableTask.title}" has been updated with all changes.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(data.message || 'Failed to update task');
            }
        } catch (error) {
            console.error('Error updating task:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Updating Task!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to update task.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    // Handle canceling edit mode
    const handleCancelEdit = () => {
        setEditableTask(task); // Reset to original task data
        setEditMode(false);
    };

    // Format task dependencies for visualizer
    const formattedDependencies = task.dependencies.map((dep) => ({
        ...dep,
        fromTaskId: dep.id,
        toTaskId: task.id,
        critical: dep.type === 'Blocking',
    }));

    // Get related tasks for dependency visualization
    const relatedTasks = [
        task,
        ...task.dependencies.map((dep) => ({
            id: dep.id,
            title: dep.title,
            status: 'Active Tasks' as const,
            dueDate: task.dueDate,
            startDate: task.startDate,
        })),
    ];

    return (
        <>
        <Dialog open onOpenChange={onClose}>
            <DialogContent 
                className="max-w-[1200px] p-0"
            >
                <DialogHeader>
                    <DialogTitle className="sr-only">Task Details</DialogTitle>
                    <DialogDescription className="sr-only">View and edit task details</DialogDescription>
                </DialogHeader>
                <div className="flex h-[90vh] overflow-hidden">
                    {/* Main Content */}
                    <div className="flex-1 overflow-y-auto border-r">
                        {/* Task Header */}
                        <div className="sticky top-0 z-10 border-b bg-white px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    {editMode ? (
                                        <div className="space-y-2">
                                            <Input
                                                value={editableTask.title}
                                                onChange={(e) => setEditableTask({...editableTask, title: e.target.value})}
                                                className="text-xl font-semibold border-0 p-0 h-auto"
                                                placeholder="Task title"
                                            />
                                            <p className="text-sm text-gray-500">Created on {format(new Date(task.startDate), 'dd MMM')}</p>
                                        </div>
                                    ) : (
                                        <>
                                            <h2 className="text-xl font-semibold">
                                                Task {task.id} - {task.title}
                                            </h2>
                                            <p className="text-sm text-gray-500">Created on {format(new Date(task.startDate), 'dd MMM')}</p>
                                        </>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {!editMode ? (
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => setEditMode(true)}
                                            className="gap-2"
                                        >
                                            <Edit3 className="h-4 w-4" />
                                            Edit
                                        </Button>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={handleCancelEdit}
                                            >
                                                Cancel
                                            </Button>
                                            <Button 
                                                variant="default" 
                                                size="sm" 
                                                onClick={handleSaveTask}
                                            >
                                                Save
                                            </Button>
                                        </div>
                                    )}
                                    <Button variant="ghost" size="icon">
                                        <Share className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon">
                                        <Maximize2 className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={onClose}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                </div>
                        </div>

                        {/* Task Details with Tabs */}
                        <div className="flex-1 p-6">
                            <Tabs defaultValue="details" className="w-full">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="details">Details</TabsTrigger>
                                    <TabsTrigger value="files">Files</TabsTrigger>
                                    <TabsTrigger value="email">Email</TabsTrigger>
                                </TabsList>
                                
                                <TabsContent value="details" className="space-y-6">
                            {/* Status and Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Status</Label>
                                    <div className="mt-1">
                                        {editMode ? (
                                            <Select
                                                value={editableTask.status}
                                                onValueChange={(value) => setEditableTask({...editableTask, status: value as Task['status']})}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                                    <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                                    <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                                                    <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <Badge variant="secondary">{task.status}</Badge>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <Label>Dates</Label>
                                    <div className="mt-1">
                                        {editMode ? (
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1">
                                                        <Label className="text-xs text-gray-500">Start Date</Label>
                                                        <Input
                                                            type="date"
                                                            value={editableTask.startDate ? new Date(editableTask.startDate).toISOString().split('T')[0] : ''}
                                                            onChange={(e) => setEditableTask({...editableTask, startDate: e.target.value})}
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                    <ChevronRight className="h-4 w-4 text-gray-400 mt-6" />
                                                    <div className="flex-1">
                                                        <Label className="text-xs text-gray-500">Due Date</Label>
                                                        <Input
                                                            type="date"
                                                            value={editableTask.dueDate ? new Date(editableTask.dueDate).toISOString().split('T')[0] : ''}
                                                            onChange={(e) => setEditableTask({...editableTask, dueDate: e.target.value})}
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-sm">
                                                <span>{format(new Date(task.startDate), 'dd MMM')}</span>
                                                <ChevronRight className="h-4 w-4 text-gray-400" />
                                                <span>{format(new Date(task.dueDate), 'dd MMM')}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                    </div>

                                    {/* Priority and Time Estimate */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Priority</Label>
                                    <div className="mt-1">
                                        {editMode ? (
                                            <Select
                                                value={editableTask.priority}
                                                onValueChange={(value) => setEditableTask({...editableTask, priority: value as Task['priority']})}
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
                                        ) : (
                                            <Badge variant={task.priority === 'High' ? 'destructive' : 'secondary'}>
                                                {task.priority}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                                <div>
                                            <Label>Time Estimate</Label>
                                            <div className="mt-1">
                                                <span className="text-sm">8 hours</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Assignees */}
                                    <div>
                                        <Label>Assignees</Label>
                                        <div className="mt-2 space-y-2">
                                            {/* Edit Mode - Assignee Selection */}
                                            {editMode && (
                                                <div className="space-y-3">
                                                    {/* Assignees */}
                                                    <div>
                                                        <Label className="text-sm font-medium">Assignees</Label>
                                                        <Select
                                                            onValueChange={(value) => {
                                                                if (!editableTask.assignees?.includes(value)) {
                                                                    setEditableTask({
                                                                        ...editableTask,
                                                                        assignees: [...(editableTask.assignees || []), value]
                                                                    });
                                                                }
                                                            }}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Add assignees" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {users.map((user) => (
                                                                    <SelectItem key={user.id} value={user.id}>
                                                                        <div>
                                                                            <div className="font-medium">{user.name}</div>
                                                                            <div className="text-xs text-muted-foreground">{user.email}</div>
                                                                        </div>
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        
                                                        {/* Display selected assignees */}
                                                        {editableTask.assignees && editableTask.assignees.length > 0 && (
                                                            <div className="mt-2 space-y-1">
                                                                <div className="text-xs text-muted-foreground">Selected assignees:</div>
                                                                <div className="flex flex-wrap gap-1">
                                                                    {editableTask.assignees.map((assigneeId, index) => {
                                                                        const assignee = users.find(u => u.id === assigneeId);
                                                                        const isProjectMember = (() => {
                                                                            const selectedProject = projects?.find(p => p.id === editableTask.project_id);
                                                                            return selectedProject?.member_id?.toString() === assigneeId;
                                                                        })();
                                                                        
                                                                        // Try to get assignee name from multiple sources
                                                                        let assigneeName = assignee?.name;
                                                                        
                                                                        // If not found in users array, try to get from task's assignee data
                                                                        if (!assigneeName) {
                                                                            // Check if assigneeId is in task.assignee_ids and get corresponding name from task.assignees
                                                                            if (task.assignee_ids && task.assignees) {
                                                                                const assigneeIndex = task.assignee_ids.findIndex(id => id.toString() === assigneeId.toString());
                                                                                if (assigneeIndex !== -1 && task.assignees[assigneeIndex]) {
                                                                                    const taskAssignee = task.assignees[assigneeIndex];
                                                                                    assigneeName = typeof taskAssignee === 'string' ? taskAssignee : taskAssignee?.name;
                                                                                }
                                                                            }
                                                                        }
                                                                        
                                                                        // If still no name, try to get from member data
                                                                        if (!assigneeName && task.member_id?.toString() === assigneeId.toString()) {
                                                                            const memberData = task.member || task.team_member;
                                                                            if (typeof memberData === 'string') {
                                                                                assigneeName = memberData;
                                                                            } else if (typeof memberData === 'object' && memberData?.name) {
                                                                                assigneeName = memberData.name;
                                                                            }
                                                                        }
                                                                        
                                                                        // Final fallback
                                                                        if (!assigneeName) {
                                                                            assigneeName = `Member ${assigneeId}`;
                                                                        }
                                                                        
                                                                        return (
                                                                            <div key={index} className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                                                                                isProjectMember 
                                                                                    ? 'bg-green-100 text-green-800 border border-green-300' 
                                                                                    : 'bg-blue-100 text-blue-800'
                                                                            }`}>
                                                                                <span>{assigneeName}</span>
                                                                                {isProjectMember && (
                                                                                    <span className="text-xs">(Project Member)</span>
                                                                                )}
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => setEditableTask({
                                                                                        ...editableTask,
                                                                                        assignees: editableTask.assignees?.filter((_, i) => i !== index) || []
                                                                                    })}
                                                                                    className="ml-1 hover:bg-opacity-80 rounded-full w-4 h-4 flex items-center justify-center"
                                                                                >
                                                                                    ×
                                                                                </button>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* View Mode - Display Assignees */}
                                            {!editMode && (
                                                <>
                                            {/* Assignees from assignee_ids */}
                                            {task.assignee_ids && task.assignee_ids.length > 0 && (
                                                task.assignee_ids.map((assigneeId, index) => {
                                                    const assignee = getMemberById(assigneeId);
                                                    
                                                    return assignee ? (
                                                        <div key={index} className="flex items-center justify-between rounded-md border p-3">
                                                            <div className="flex items-center gap-2">
                                                                <Avatar className="h-6 w-6">
                                                                    <AvatarFallback className="text-xs">
                                                                        {assignee?.name?.charAt(0) || '?'}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <span className="text-sm font-medium">{assignee.name}</span>
                                                            </div>
                                                            <Badge variant="outline">Assigned</Badge>
                                                        </div>
                                                    ) : null;
                                                })
                                            )}
                                            
                                            {/* Fallback: Assignees from assignees array (string names) */}
                                            {task.assignees && task.assignees.length > 0 && (!task.assignee_ids || task.assignee_ids.length === 0) && (
                                                task.assignees.map((assignee, index) => {
                                                    const assigneeName = typeof assignee === 'string' 
                                                        ? assignee 
                                                        : (assignee?.name || '');
                                                    
                                                    // Skip if assignee name is empty
                                                    if (!assigneeName || assigneeName.trim() === '') {
                                                        return null;
                                                    }
                                                    
                                                    return (
                                                        <div key={index} className="flex items-center justify-between rounded-md border p-3">
                                                            <div className="flex items-center gap-2">
                                                                <Avatar className="h-6 w-6">
                                                                    <AvatarFallback className="text-xs">
                                                                        {assigneeName.charAt(0) || '?'}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <span className="text-sm font-medium">{assigneeName}</span>
                                                            </div>
                                                            <Badge variant="outline">Assigned</Badge>
                                                        </div>
                                                    );
                                                })
                                            )}
                                            
                                            {((!task.assignee_ids || task.assignee_ids.length === 0) && (!task.assignees || task.assignees.length === 0)) && (
                                                <div className="text-center py-4 text-muted-foreground">
                                                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                    <p className="text-sm">No assignees</p>
                                                </div>
                                            )}
                                    </>
                                    )}
                                    </div>


                                    {/* Tags */}
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <Label className="text-lg">Tags</Label>
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="gap-2"
                                                onClick={() => setShowTagsModal(true)}
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add tag
                                            </Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {tags.map((tag, index) => {
                                                const { name, colorName } = parseTag(tag);
                                                return (
                                                    <Badge key={index} variant="outline" className={`bg-${colorName}-100 text-${colorName}-800 border-${colorName}-200`}>
                                                        {name}
                                                    </Badge>
                                                );
                                            })}
                                            {tags.length === 0 && (
                                                <div className="text-center py-4 text-muted-foreground">
                                                    <p className="text-sm">No tags</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Custom Fields */}
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <Label className="text-lg">Custom Fields</Label>
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="gap-2"
                                                onClick={() => setShowCustomFieldsModal(true)}
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add field
                                            </Button>
                                        </div>
                                        <div className="space-y-2">
                                            {customFields.map((field, index) => (
                                                <div key={index} className="flex items-center justify-between rounded-md border p-3">
                                                    <div className="flex-1">
                                                    <span className="text-sm font-medium">{field.key}</span>
                                                        <span className="text-sm text-muted-foreground ml-2">{field.value}</span>
                                                    </div>
                                                    {editMode && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleRemoveCustomField(index)}
                                                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            ))}
                                            {customFields.length === 0 && (
                                                <div className="text-center py-4 text-muted-foreground">
                                                    <p className="text-sm">No custom fields</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Time Tracking Fields */}
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <Label className="text-lg">Time Tracking</Label>
                                        </div>
                                        <div className="space-y-4 p-4 bg-muted/50 rounded-lg border">
                                            {/* Debug info */}
                                            {(() => {
                                                console.log('Task time tracking data:', {
                                                    hours_spent: task.hours_spent,
                                                    minutes_spent: task.minutes_spent,
                                                    time_notes: task.time_notes,
                                                    editable_hours: editableTask.hours_spent,
                                                    editable_minutes: editableTask.minutes_spent,
                                                    editable_notes: editableTask.time_notes
                                                });
                                                return null;
                                            })()}
                                            
                                            {/* Time Selection with Dropdowns */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="task-hours">Hours</Label>
                                                    {editMode ? (
                                                        <Select
                                                            value={(editableTask.hours_spent || 0).toString()}
                                                            onValueChange={(value) => setEditableTask({...editableTask, hours_spent: parseInt(value) || 0})}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select hours" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {Array.from({ length: 25 }, (_, i) => (
                                                                    <SelectItem key={i} value={i.toString()}>
                                                                        {i}h
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    ) : (
                                                        <div className="mt-1 text-sm font-medium">
                                                            {task.hours_spent || 0}h
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <Label htmlFor="task-minutes">Minutes</Label>
                                                    {editMode ? (
                                                        <Select
                                                            value={(editableTask.minutes_spent || 0).toString()}
                                                            onValueChange={(value) => setEditableTask({...editableTask, minutes_spent: parseInt(value) || 0})}
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select minutes" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {Array.from({ length: 12 }, (_, i) => (
                                                                    <SelectItem key={i * 5} value={(i * 5).toString()}>
                                                                        {i * 5}m
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    ) : (
                                                        <div className="mt-1 text-sm font-medium">
                                                            {task.minutes_spent || 0}m
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            {/* Manual Input Option */}
                                            {editMode && (
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <Label htmlFor="task-hours-manual">Manual Hours</Label>
                                                        <Input
                                                            id="task-hours-manual"
                                                            type="number"
                                                            min="0"
                                                            max="999"
                                                            value={editableTask.hours_spent || 0}
                                                            onChange={(e) => setEditableTask({...editableTask, hours_spent: parseInt(e.target.value) || 0})}
                                                            placeholder="0"
                                                            className="mt-1"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="task-minutes-manual">Manual Minutes</Label>
                                                        <Input
                                                            id="task-minutes-manual"
                                                            type="number"
                                                            min="0"
                                                            max="59"
                                                            value={editableTask.minutes_spent || 0}
                                                            onChange={(e) => setEditableTask({...editableTask, minutes_spent: parseInt(e.target.value) || 0})}
                                                            placeholder="0"
                                                            className="mt-1"
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                            
                                            <div>
                                                <Label htmlFor="task-time-notes">Time Notes</Label>
                                                {editMode ? (
                                                    <Textarea
                                                        id="task-time-notes"
                                                        value={editableTask.time_notes || ''}
                                                        onChange={(e) => setEditableTask({...editableTask, time_notes: e.target.value})}
                                                        placeholder="What did you work on?"
                                                        rows={3}
                                                        className="mt-1"
                                                    />
                                                ) : (
                                                    <div className="mt-1 text-sm text-gray-700 whitespace-pre-line">
                                                        {task.time_notes || 'No time notes'}
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <div className="p-3 bg-blue-50 rounded-lg">
                                                <p className="text-sm font-medium text-blue-800">
                                                    Total Time: {editableTask.hours_spent || task.hours_spent || 0}h {editableTask.minutes_spent || task.minutes_spent || 0}m
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description */}
                                <div>
                                <Label>Description</Label>
                                <div className="mt-2">
                                    {editMode ? (
                                        <Textarea
                                            value={editableTask.description}
                                            onChange={(e) => setEditableTask({...editableTask, description: e.target.value})}
                                            className="min-h-[100px]"
                                        />
                                    ) : (
                                        <div className="rounded-md border p-3">{task.description}</div>
                                    )}
                                </div>
                            </div>

                            {/* Project Selection - Only in Edit Mode */}
                            {editMode && (
                                <div>
                                    <Label>Project</Label>
                                    <div className="mt-2">
                                        {loadingProjects ? (
                                            <div className="flex items-center gap-2 p-3 border rounded-md">
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                                <span className="text-sm text-muted-foreground">Loading projects...</span>
                                            </div>
                                        ) : projectsError ? (
                                            <div className="p-3 border border-red-200 rounded-md bg-red-50">
                                                <p className="text-sm text-red-700">Error loading projects: {projectsError}</p>
                                                <Button 
                                                    variant="outline" 
                                                    size="sm" 
                                                    className="mt-2"
                                                    onClick={fetchProjectsFromAPI}
                                                >
                                                    Retry
                                                </Button>
                                            </div>
                                        ) : projectsFromAPI && projectsFromAPI.length > 0 ? (
                                            <Select
                                                value={editableTask.project_id?.toString() || ''}
                                                onValueChange={(value) => {
                                                    const selectedProject = projectsFromAPI.find(p => p.id.toString() === value);
                                                    setEditableTask({
                                                        ...editableTask,
                                                        project_id: parseInt(value),
                                                        project: selectedProject?.name || '',
                                                        // Auto-assign project member if available
                                                        member_id: selectedProject?.member_id || editableTask.member_id,
                                                        assignees: selectedProject?.member_id 
                                                            ? [...(editableTask.assignees || []), selectedProject.member_id.toString()]
                                                            : editableTask.assignees
                                                    });
                                                }}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a project" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {projectsFromAPI.map((project, index) => (
                                                        <SelectItem key={`project-${project.id}-${index}`} value={project.id.toString()}>
                                                            <div>
                                                                <div className="font-medium">{project.name}</div>
                                                                {project.member_name && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        Assigned to: {project.member_name}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : (
                                            <div className="p-3 border border-yellow-200 rounded-md bg-yellow-50">
                                                <p className="text-sm text-yellow-700">No projects available</p>
                                                <p className="text-xs text-yellow-600 mt-1">Create some projects first to assign tasks to them.</p>
                                            </div>
                                        )}
                                        
                                        {/* Show auto-assignment notification */}
                                        {(() => {
                                            const selectedProject = projectsFromAPI.find(p => p.id === editableTask.project_id);
                                            return selectedProject?.member_name ? (
                                                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md">
                                                    <p className="text-sm text-green-700">
                                                        ✅ <strong>Project Member Auto-Assigned:</strong> {selectedProject.member_name}
                                                        {selectedProject.member_email && ` (${selectedProject.member_email})`}
                                                    </p>
                                                    <p className="text-xs text-green-600 mt-1">
                                                        This member has been automatically added to the task assignees.
                                                    </p>
                                                </div>
                                            ) : null;
                                        })()}
                                    </div>
                                </div>
                            )}

                            {/* Subtasks */}
                                <div className="mb-4 flex items-center justify-between">
                                    <Label className="text-lg">Subtasks</Label>
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                className="gap-2"
                                                onClick={() => setShowSubtasksModal(true)}
                                            >
                                        <Plus className="h-4 w-4" />
                                        Add subtask
                                </Button>
                            </div>
                            <div className="space-y-2">
                                    {task.subtasks.map((subtask) => (
                                        <div key={subtask.id} className="flex items-center gap-2 rounded-md border p-2">
                                            <Checkbox 
                                                checked={subtask.completed}
                                                onCheckedChange={(checked) => handleSubtaskToggle(subtask.id, checked as boolean)}
                                            />
                                            <span className={cn(subtask.completed && "text-gray-500 line-through")}>
                                                {subtask.title}
                                                </span>
                                        </div>
                                        ))}
                                            {task.subtasks.length === 0 && (
                                                <div className="text-center py-4 text-muted-foreground">
                                                    <p className="text-sm">No subtasks</p>
                                                </div>
                                            )}
                                    </div>
                            </div>

                            {/* Dependencies */}
                            <div>
                                <Label className="text-lg">Dependencies</Label>
                                <div className="mt-2 space-y-2">
                                    {task.dependencies.map((dep) => (
                                        <div key={dep.id} className="flex items-center justify-between rounded-md border p-3">
                                            <div className="flex items-center gap-2">
                                                <Link className="h-4 w-4 text-blue-500" />
                                                <span>{dep.title}</span>
                                            </div>
                                            <Badge variant={dep.type === 'Blocking' ? 'destructive' : 'outline'}>
                                                {dep.type}
                                            </Badge>
                                        </div>
                                    ))}
                                    {task.dependencies.length === 0 && (
                                        <div className="text-center py-4 text-muted-foreground">
                                            <Link className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                            <p className="text-sm">No dependencies</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </TabsContent>

                                <TabsContent value="files" className="py-4">
                                    {/* Refresh Files Button */}
                                    <div className="mb-4">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={async () => {
                                                try {
                                                    const response = await fetch(`/api/tasks/${task.id}/files`);
                                                    
                                                    if (response.ok) {
                                                        const data = await response.json();
                                                        
                                                        if (data.success) {
                                                            // Update the task with new file data without triggering modal refresh
                                                            const updatedTask = {
                                                                ...task,
                                                                task_files: data.data
                                                            };
                                                            // Use handleFileUpdate to prevent modal refresh
                                                            handleFileUpdate(updatedTask);
                                                        } else {
                                                            // Set empty files if no files found
                                                            const updatedTask = {
                                                                ...task,
                                                                task_files: []
                                                            };
                                                            handleFileUpdate(updatedTask);
                                                        }
                                                    } else {
                                                        // Set empty files if API fails
                                                        const updatedTask = {
                                                            ...task,
                                                            task_files: []
                                                        };
                                                        handleFileUpdate(updatedTask);
                                                    }
                                                } catch (error) {
                                                    console.error('Error refreshing files:', error);
                                                    // Set empty files if there's an error
                                                    const updatedTask = {
                                                        ...task,
                                                        task_files: []
                                                    };
                                                    handleFileUpdate(updatedTask);
                                                }
                                            }}
                                        >
                                            <RefreshCw className="h-4 w-4 mr-2" />
                                            Refresh Files
                                        </Button>
                                    </div>
                                    
                                    <EnhancedFileManager
                                        key={`file-manager-${task.id}`}
                                        defaultProjectId={task.project_id?.toString() || ''}
                                        files={((task as any).task_files || []).map((file: any) => ({
                                            id: file.id.toString(),
                                            name: file.original_name || file.file_name,
                                            type: file.mime_type,
                                            size: file.file_size || 0,
                                            url: file.file_url || (file.file_path ? `/storage/${file.file_path}` : ''),
                                            thumbnail: file.thumbnail_url || file.thumbnail_path,
                                            uploadedAt: file.created_at || file.uploaded_at,
                                            uploadedBy: file.uploaded_by?.name || file.uploaded_by || 'Unknown',
                                            description: file.description || '',
                                            tags: file.tags || [],
                                            category: file.file_category || 'other',
                                            projectId: file.project_id?.toString() || task.project_id?.toString() || '',
                                            originalName: file.original_name
                                        }))}
                                        onUpload={handleFileUpload}
                                        onDelete={handleFileDelete}
                                        onDownload={(fileId: string) => handleFileDownload(fileId)}
                                        onShare={(fileId: string, recipients: string[]) => handleFileShare(fileId, recipients)}
                                        onUpdate={async (fileId: string, updates: any) => {
                                            try {
                                                // Make API call to update the file
                                                const response = await fetch(`/api/files/${fileId}`, {
                                                    method: 'PUT',
                                                    headers: {
                                                        'Content-Type': 'application/json',
                                                        'Accept': 'application/json',
                                                    },
                                                    body: JSON.stringify(updates)
                                                });
                                                
                                                if (!response.ok) {
                                                    const errorText = await response.text();
                                                    console.error('Update error response:', errorText);
                                                    throw new Error(`HTTP error! status: ${response.status}`);
                                                }
                                                
                                                const data = await response.json();
                                                
                                                if (data.success) {
                                                    // Refresh the task to get updated file data
                                                    const taskResponse = await fetch(`/api/tasks/${task.id}`);
                                                    if (taskResponse.ok) {
                                                        const taskData = await taskResponse.json();
                                                        if (taskData.success) {
                                                            // Use handleFileUpdate to prevent modal refresh
                                                            handleFileUpdate(taskData.data);
                                                        }
                                                    }
                                                } else {
                                                    throw new Error(data.message || 'Failed to update file');
                                                }
                                            } catch (error) {
                                                console.error('Error updating file:', error);
                                            }
                                        }}
                                        projects={projectsFromAPI.map(p => ({ id: p.id.toString(), name: p.name }))}
                                        rooms={[
                                            { id: '1', name: 'Kitchen' },
                                            { id: '2', name: 'Bathroom' },
                                            { id: '3', name: 'Living Room' },
                                            { id: '4', name: 'Bedroom' },
                                            { id: '5', name: 'Office' },
                                        ]}
                                    />
                                </TabsContent>

                                <TabsContent value="email" className="py-4">
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-semibold">Email Communication</h3>
                                            <Button 
                                                onClick={() => setShowEmailCompose(true)}
                                                className="gap-2"
                                            >
                                                <Mail className="h-4 w-4" />
                                                Compose Email
                                            </Button>
                                        </div>
                                        
                                        <div className="bg-muted/50 p-4 rounded-lg border">
                                            <p className="text-sm text-muted-foreground">
                                                Send emails related to this task. The email will automatically include the task ID ({task.id}) and project information.
                                            </p>
                                        </div>

                                        {/* Email List */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="text-md font-medium">Emails for Task #{task.id}</h4>
                                                    <p className="text-sm text-gray-600">All emails sent related to this specific task</p>
                                                </div>
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    onClick={fetchEmails}
                                                    disabled={loadingEmails}
                                                >
                                                    {loadingEmails ? 'Loading...' : 'Refresh'}
                                                </Button>
                                            </div>
                                            
                                            {/* Email Filter/Search */}
                                            <div className="flex items-center gap-2 mb-4">
                                                <Input
                                                    placeholder="Search emails by subject or recipient..."
                                                    value={emailSearchQuery}
                                                    onChange={(e) => setEmailSearchQuery(e.target.value)}
                                                    className="flex-1"
                                                />
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEmailSearchQuery('')}
                                                >
                                                    Clear
                                                </Button>
                                            </div>
                                            
                                            {loadingEmails ? (
                                                <div className="flex items-center justify-center py-8">
                                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                                                </div>
                                            ) : emails.length === 0 ? (
                                                <div className="text-center py-8 text-gray-500">
                                                    <Mail className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                                                    <p>No emails sent yet</p>
                                                    <p className="text-sm">Compose your first email to get started</p>
                                                </div>
                                            ) : (() => {
                                                // Filter emails based on search query
                                                const filteredEmails = emails.filter(email => 
                                                    emailSearchQuery === '' || 
                                                    email.subject.toLowerCase().includes(emailSearchQuery.toLowerCase()) ||
                                                    email.recipient_email.toLowerCase().includes(emailSearchQuery.toLowerCase()) ||
                                                    email.body.toLowerCase().includes(emailSearchQuery.toLowerCase())
                                                );
                                                
                                                return filteredEmails.length === 0 ? (
                                                    <div className="text-center py-8 text-gray-500">
                                                        <Mail className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                                                        <p>No emails found matching your search</p>
                                                        <p className="text-sm">Try adjusting your search terms</p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3 max-h-96 overflow-y-auto">
                                                        {filteredEmails.map((email) => (
                                                        <div key={email.id} className="border rounded-lg p-4 bg-white">
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className="font-medium text-sm">To:</span>
                                                                        <span className="text-sm text-gray-600">{email.recipient_email}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 mb-2">
                                                                        <span className="font-medium text-sm">Subject:</span>
                                                                        <span className="text-sm font-medium">{email.subject}</span>
                                                                    </div>
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    {new Date(email.created_at).toLocaleDateString()}
                                                                </div>
                                                            </div>
                                                            <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                                                                {email.body}
                                                            </div>
                                                            <div className="mt-2 flex items-center gap-4 text-xs">
                                                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-medium">
                                                                    Task ID: {email.task_id}
                                                                </span>
                                                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
                                                                    Project ID: {email.project_id}
                                                                </span>
                                                                <span className="text-gray-500">
                                                                    {new Date(email.created_at).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>

                    {/* Activity Feed */}
                    <div className="w-[400px] overflow-y-auto bg-gray-50 p-4">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-semibold">Activity</h3>
                            <Button variant="ghost" size="sm" onClick={() => setShowMore(!showMore)}>
                                Show more
                                    </Button>
                            </div>

                            <div className="space-y-4">
                            {/* System Update */}
                            <div className="flex gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                                    <Clock className="h-4 w-4 text-blue-500" />
                                        </div>
                                <div>
                                    <p className="text-sm">You changed due date from {format(new Date(task.startDate), 'dd MMM')} to {format(new Date(task.dueDate), 'dd MMM')}</p>
                                    <p className="text-xs text-gray-500">2 hours ago</p>
                                    </div>
                            </div>

                            {/* Comments */}
                            {(task.comments || []).map((comment) => (
                                <div key={comment.id} className="flex gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>{comment.user?.charAt(0) || '?'}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium">{comment.user}</p>
                                            <p className="text-xs text-gray-500">{format(new Date(comment.timestamp), 'dd MMM')}</p>
                                            </div>
                                        <p className="text-sm">{comment.text}</p>
                                        <div className="mt-2 flex gap-3">
                                            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                                Like
                                                        </Button>
                                            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                                Reply
                                            </Button>
                                            <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                                Copy
                                </Button>
                                                </div>
                                        </div>
                            </div>
                            ))}
                            </div>
                            </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>

            {/* Custom Fields Modal */}
            <Dialog open={showCustomFieldsModal} onOpenChange={setShowCustomFieldsModal}>
                <DialogContent className="max-w-md" >
                    <DialogHeader>
                        <DialogTitle>Add Custom Field</DialogTitle>
                        <DialogDescription>
                            Add a custom field to this task
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="field-key">Field Name</Label>
                            <Input
                                id="field-key"
                                placeholder="e.g., Phase, Budget, Duration"
                                value={newCustomField.key}
                                onChange={(e) => setNewCustomField({ ...newCustomField, key: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="field-value">Field Value</Label>
                            <Input
                                id="field-value"
                                placeholder="e.g., Planning, $50,000, 2 weeks"
                                value={newCustomField.value}
                                onChange={(e) => setNewCustomField({ ...newCustomField, value: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCustomFieldsModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddCustomField} disabled={!newCustomField.key.trim() || !newCustomField.value.trim()}>
                            Add Field
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>


            {/* Tags Modal */}
            <Dialog open={showTagsModal} onOpenChange={setShowTagsModal}>
                <DialogContent className="max-w-md" >
                    <DialogHeader>
                        <DialogTitle>Add Tag</DialogTitle>
                        <DialogDescription>
                            Add a tag to this task
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="tag-name">Tag Name</Label>
                            <Input
                                id="tag-name"
                                placeholder="e.g., planning, design, urgent"
                                value={newTag}
                                onChange={(e) => setNewTag(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowTagsModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddTag} disabled={!newTag.trim()}>
                            Add Tag
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Subtasks Modal */}
            <Dialog open={showSubtasksModal} onOpenChange={setShowSubtasksModal}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Subtask</DialogTitle>
                        <DialogDescription>
                            Add a subtask to this task
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="subtask-title">Subtask Title</Label>
                            <Input
                                id="subtask-title"
                                placeholder="e.g., Review design mockups"
                                value={newSubtaskTitle}
                                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowSubtasksModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddSubtask} disabled={!newSubtaskTitle.trim()}>
                            Add Subtask
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Email Compose Modal */}
            <Dialog open={showEmailCompose} onOpenChange={setShowEmailCompose}>
                <DialogContent className="max-w-2xl" >
                    <DialogHeader>
                        <DialogTitle>Compose Email</DialogTitle>
                        <DialogDescription>
                            Send an email related to this task. Task ID and project information will be automatically included.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="email-to">To</Label>
                            <Input
                                id="email-to"
                                type="email"
                                placeholder="recipient@example.com"
                                value={emailForm.recipient_email}
                                onChange={(e) => setEmailForm({...emailForm, recipient_email: e.target.value})}
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="email-subject">Subject</Label>
                            <Input
                                id="email-subject"
                                placeholder="Email subject"
                                value={emailForm.subject}
                                onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})}
                            />
                        </div>
                        
                        <div>
                            <Label htmlFor="email-body">Message</Label>
                            <Textarea
                                id="email-body"
                                placeholder="Write your message here..."
                                value={emailForm.body}
                                onChange={(e) => setEmailForm({...emailForm, body: e.target.value})}
                                rows={8}
                            />
                        </div>
                        
                        {editableTask && (
                            <div className="bg-blue-50 p-3 rounded-lg">
                                <p className="text-sm text-blue-700">
                                    <strong>Task Information:</strong><br/>
                                    Task ID: {editableTask.id}<br/>
                                    Task Title: {editableTask.title}<br/>
                                    {editableTask.project_id && `Project ID: ${editableTask.project_id}`}
                                </p>
                            </div>
                        )}
                    </div>
                    
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEmailCompose(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSendEmail} disabled={!emailForm.recipient_email || !emailForm.subject || !emailForm.body}>
                            <Mail className="h-4 w-4 mr-2" />
                            Send Email
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

// ClickUp-style Filter Modal Content for Tasks
const ClickUpTaskFilterModalContent = ({
    tasks,
    activeFilters,
    setActiveFilters,
    onClose
}: {
    tasks: Task[];
    activeFilters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>;
    setActiveFilters: (filters: Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>) => void;
    onClose: () => void;
}) => {
    const [selectedField, setSelectedField] = useState('title');
    const [selectedOperator, setSelectedOperator] = useState('is');
    const [filterValue, setFilterValue] = useState('');

    const availableFields = [
        { value: 'title', label: 'Task Title' },
        { value: 'project', label: 'Project' },
        { value: 'status', label: 'Status' },
        { value: 'priority', label: 'Priority' },
        { value: 'assignees', label: 'Assignees' },
        { value: 'dueDate', label: 'Due Date' },
        { value: 'startDate', label: 'Start Date' },
        { value: 'description', label: 'Description' },
        { value: 'tags', label: 'Tags' }
    ];

    const operators = [
        { value: 'is', label: 'is' },
        { value: 'is not', label: 'is not' },
        { value: 'contains', label: 'contains' },
        { value: 'does not contain', label: 'does not contain' },
        { value: 'is empty', label: 'is empty' },
        { value: 'is not empty', label: 'is not empty' },
        { value: 'greater than', label: 'greater than' },
        { value: 'less than', label: 'less than' }
    ];

    const addFilter = () => {
        if (filterValue.trim()) {
            const newFilter = {
                id: `filter-${Date.now()}`,
                field: selectedField,
                operator: selectedOperator,
                value: filterValue
            };
            setActiveFilters([...activeFilters, newFilter]);
            setFilterValue('');
        }
    };

    const removeFilter = (filterId: string) => {
        setActiveFilters(activeFilters.filter(f => f.id !== filterId));
    };

    const clearAllFilters = () => {
        setActiveFilters([]);
    };

    return (
        <div className="space-y-4">
            {/* Filter Builder */}
            <div className="border border-border rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-medium">Add Filter Condition</h3>
                <div className="flex items-center gap-2">
                    <Select value={selectedField} onValueChange={setSelectedField}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {availableFields.map(field => (
                                <SelectItem key={field.value} value={field.value}>
                                    {field.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {operators.map(op => (
                                <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {!['is empty', 'is not empty'].includes(selectedOperator) && (
                        <TaskFilterValueInput
                            field={selectedField}
                            value={filterValue}
                            onChange={setFilterValue}
                            tasks={tasks}
                        />
                    )}

                    <Button onClick={addFilter} disabled={!filterValue.trim()}>
                        Add
                    </Button>
                </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Active Filters</h3>
                        <Button variant="outline" size="sm" onClick={clearAllFilters}>
                            Clear All
                        </Button>
                    </div>
                    <div className="space-y-2">
                        {activeFilters.map((filter) => {
                            const fieldLabel = availableFields.find(f => f.value === filter.field)?.label;
                            return (
                                <div key={filter.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                    <span className="text-sm">
                                        <span className="font-medium">{fieldLabel}</span>
                                        <span className="mx-2">{filter.operator}</span>
                                        <span className="font-medium">"{filter.value}"</span>
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFilter(filter.id)}
                                    >
                                        ×
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {activeFilters.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No filters applied. Add a filter condition above.</p>
                </div>
            )}

            <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={onClose}>
                    Apply Filters ({activeFilters.length} conditions)
                </Button>
            </DialogFooter>
        </div>
    );
};

// ClickUp-style Filter Value Input Component for Tasks
const TaskFilterValueInput = ({
    field,
    value,
    onChange,
    tasks
}: {
    field: string;
    value: string;
    onChange: (value: string) => void;
    tasks: Task[];
}) => {
    const [searchValue, setSearchValue] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Reset search value when parent value changes (e.g., when filter is added)
    useEffect(() => {
        if (!value) {
            setSearchValue('');
        }
    }, [value]);

    // Get unique values for the selected field
    const getFieldValues = () => {
        const values = new Set<string>();
        tasks.forEach(task => {
            let fieldValue: any;

            switch (field) {
                case 'title':
                    fieldValue = task.title;
                    break;
                case 'project':
                    fieldValue = task.project;
                    break;
                case 'status':
                    fieldValue = task.status;
                    break;
                case 'priority':
                    fieldValue = task.priority;
                    break;
                case 'assignees':
                    fieldValue = task.assignees.join(', ');
                    break;
                case 'dueDate':
                    fieldValue = task.dueDate;
                    break;
                case 'startDate':
                    fieldValue = task.startDate;
                    break;
                case 'description':
                    fieldValue = task.description;
                    break;
                case 'tags':
                    fieldValue = task.tags.join(', ');
                    break;
                default:
                    fieldValue = (task as any)[field];
            }

            if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                if (Array.isArray(fieldValue)) {
                    fieldValue.forEach(val => values.add(val.toString()));
                } else {
                    values.add(fieldValue.toString());
                }
            }
        });
        return Array.from(values).sort();
    };

    const fieldValues = getFieldValues();
    const filteredValues = fieldValues.filter(val =>
        val.toLowerCase().includes(searchValue.toLowerCase())
    );

    const handleSelect = (selectedValue: string) => {
        onChange(selectedValue);
        setSearchValue(selectedValue); // Keep the selected value visible
        setShowDropdown(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setSearchValue(newValue);
        onChange(newValue); // Update the parent state as user types
        setShowDropdown(true);
    };

    const handleFocus = () => {
        setShowDropdown(true);
        // If there's a value from parent and no search value, use the parent value
        if (value && !searchValue) {
            setSearchValue(value);
        }
    };

    const handleBlur = () => {
        setTimeout(() => setShowDropdown(false), 200);
    };

    // Determine what to show in the input field
    const displayValue = searchValue || value || '';

    return (
        <div className="relative flex-1">
            <Input
                placeholder="Enter value or search..."
                value={displayValue}
                onChange={handleInputChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className="w-full"
            />
            {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                    <div className="p-2 border-b border-border">
                        <div className="text-sm font-medium text-foreground">Available Values</div>
                    </div>
                    {filteredValues.length > 0 ? (
                        filteredValues.map((val) => (
                            <div
                                key={val}
                                className="p-2 hover:bg-muted cursor-pointer text-sm"
                                onClick={() => handleSelect(val)}
                            >
                                {val}
                            </div>
                        ))
                    ) : (
                        <div className="p-2 text-sm text-muted-foreground text-center">
                            No values found
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Main dashboard component
export default function EnhancedTaskDashboard() {
    const { user: currentUser } = useAuth();
    
    // Set document title
    useEffect(() => {
        document.title = 'Task Management - Veranda Pro';
    }, []);
    
    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<Task['status']>('Open Tasks');
    const [activeTab, setActiveTab] = useState('tasks');
    const [showDependencyManager, setShowDependencyManager] = useState(false);
    const [taskForDependencies, setTaskForDependencies] = useState<Task | null>(null);

    // Add state for real projects from API
    const [projectsFromAPI, setProjectsFromAPI] = useState<Array<{id: number, name: string}>>([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [projectsError, setProjectsError] = useState<string | null>(null);

    // Add state for real tasks from API
    const [loadingTasks, setLoadingTasks] = useState(true);
    const [tasksError, setTasksError] = useState<string | null>(null);

    // Add state for task view loading
    const [loadingTaskDetails, setLoadingTaskDetails] = useState(false);
    
    // Add debounce state to prevent rapid clicking
    const [isOpeningTask, setIsOpeningTask] = useState(false);


    // State for real users/members from database
    const [realUsers, setRealUsers] = useState<User[]>([]);
    const [allTeamMembers, setAllTeamMembers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);

    // State for delete confirmation modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);


    // Function to ensure all required fields exist in database
    const ensureDatabaseFields = async () => {
        try {
            console.log('Checking and ensuring database fields...');
            // This endpoint doesn't exist, so we'll skip it for now
            // The fields are already added via migration
            console.log('Database fields already ensured via migration');
        } catch (error) {
            console.error('Error ensuring database fields:', error);
        }
    };

    // Fetch projects and tasks from API on component mount
    useEffect(() => {
        // Add a flag to prevent multiple calls
        let isMounted = true;
        
        const fetchData = async () => {
            if (!isMounted) return;
            
            console.log('Starting data fetch...');
            await fetchProjectsFromAPI();
            await fetchUsersFromAPI();
            await fetchTasksFromAPI();
            await fetchReportsData();
            await ensureDatabaseFields(); // Ensure all required fields exist
        };
        
        fetchData();
        
        return () => {
            isMounted = false;
        };
    }, []);

    const fetchProjectsFromAPI = async () => {
        try {
            setLoadingProjects(true);
            setProjectsError(null);
            
            console.log('Fetching projects from API...');
            const response = await fetch('/api/task-data/projects');
            console.log('Projects response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Projects API response:', data);

            if (data.success) {
                setProjectsFromAPI(data.data);
                console.log('Projects loaded successfully:', data.data);
            } else {
                throw new Error(data.message || 'Failed to fetch projects');
            }
        } catch (error) {
            console.error('Error fetching projects:', error);
            setProjectsError(error instanceof Error ? error.message : 'Failed to fetch projects');
        } finally {
            setLoadingProjects(false);
        }
    };

    const fetchUsersFromAPI = async () => {
        try {
            setLoadingUsers(true);
            console.log('Fetching users/members from API...');
            
            const response = await fetch('/api/members');
            console.log('Users response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Users API response:', data);

            if (data.success) {
                // Transform API response to match User interface
                const transformedUsers = data.members.map((user: any) => ({
                    id: user.id.toString(),
                    name: user.name,
                    email: user.email || '',
                    avatar: user.avatar || ''
                }));
                
                setRealUsers(transformedUsers);
                setAllTeamMembers(transformedUsers);
                console.log('Users loaded successfully:', transformedUsers);
            } else {
                throw new Error(data.message || 'Failed to fetch users');
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            // Fallback to mock users if API fails
            setRealUsers(mockUsers);
            setAllTeamMembers(mockUsers);
        } finally {
            setLoadingUsers(false);
        }
    };

    const fetchTasksFromAPI = async () => {
        try {
            setLoadingTasks(true);
            setTasksError(null);
            
            console.log('Fetching tasks from API...');
            const response = await fetch('/api/tasks');
            console.log('Tasks response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Tasks API response:', data);

            if (data.success) {
                // Transform API response to match frontend format
                const transformedTasks = data.data.data.map((task: any) => ({
                    ...task,
                    startDate: task.start_date,
                    dueDate: task.due_date,
                    project: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title ?? (task.project as { title?: string; name?: string; }).name ?? 'No Project') : 'No Project',
                    project_data: task.project && typeof task.project === 'object' ? task.project as { title?: string; name?: string; } : null,
                    project_title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project',
                    project_name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project',
                    project_info: task.project && typeof task.project === 'object' ? { title: (task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project', name: (task.project as { title?: string; name?: string; }).name || (task.project as { title?: string; name?: string; }).title || 'No Project' } : { title: 'No Project', name: 'No Project' },
                    project_display: { title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project', name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).name || (task.project as { title?: string; name?: string; }).title || 'No Project') : 'No Project' },
                    project_details: { title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project', name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).name || (task.project as { title?: string; name?: string; }).title || 'No Project') : 'No Project' },
                    project_display_name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project',
                    project_display_title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project',
                    project_display_info: { title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project', name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).name || (task.project as { title?: string; name?: string; }).title || 'No Project') : 'No Project' },
                    project_display_data: { title: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).title || (task.project as { title?: string; name?: string; }).name || 'No Project') : 'No Project', name: task.project && typeof task.project === 'object' ? ((task.project as { title?: string; name?: string; }).name || (task.project as { title?: string; name?: string; }).title || 'No Project') : 'No Project' },
                    member: task.member || 'Unassigned',  // Make sure member is included
                    member_id: task.member_id,  // Include member_id
                    team_member: task.team_member || 'Unassigned',  // Include team_member
                    team_member_id: task.team_member_id,  // Include team_member_id
                    assignees: task.assignees || [],  // Backend now provides names directly
                    assignee_ids: task.assignee_ids || [],  // Keep original IDs for form editing
                    dependencies: task.dependencies || [],
                    subtasks: task.subtasks || [],
                    customFields: task.custom_fields || {},
                    tags: task.tags || [],
                    comments: task.comments || [],
                }));
                
                setTasks(transformedTasks);
                console.log('Tasks loaded successfully:', transformedTasks);
            } else {
                throw new Error(data.message || 'Failed to fetch tasks');
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setTasksError(error instanceof Error ? error.message : 'Failed to fetch tasks');
            // Keep empty array if API fails - no fallback to mock data
            setTasks([]);
        } finally {
            setLoadingTasks(false);
        }
    };





    const handleCreateTask = async (newTask: Task) => {
        try {
            console.log('Creating new task:', newTask);
            
            // Prepare the data for API creation with all possible fields
            const createData = {
                title: newTask.title,
                description: newTask.description,
                start_date: newTask.startDate,
                due_date: newTask.dueDate,
                priority: newTask.priority,
                status: newTask.status,
                project_id: newTask.project_id,
                team_member_id: newTask.team_member_id,
                assignee_ids: newTask.assignee_ids || [],
                assignees: newTask.assignees || [],
                subtasks: newTask.subtasks || [],
                custom_fields: newTask.customFields || {},
                tags: newTask.tags || [],
                dependencies: newTask.dependencies || [],
                comments: newTask.comments || [],
                progress: newTask.progress || 0,
                // Additional fields that might be missing from table
                files: newTask.files || [],
                email_recipients: newTask.emailRecipients || [],
                activity_log: newTask.activityLog || []
            };

            // Make API call to create task
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(createData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Task creation API response:', data);

            if (data.success) {
                // Add the created task to local state
                const createdTask = {
                    ...newTask,
                    id: data.data.id, // Use the ID returned from the API
                    subtasks: data.data.subtasks || newTask.subtasks || [],
                    customFields: data.data.custom_fields || newTask.customFields || {},
                    tags: data.data.tags || newTask.tags || [],
                    dependencies: data.data.dependencies || newTask.dependencies || []
                };
                
                setTasks(prevTasks => [createdTask, ...prevTasks]);
                setShowTaskForm(false);
                
                // Refresh the task list to ensure we have the latest data
                await fetchTasksFromAPI();
            
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Task Created Successfully!</p>
                            <p class="text-sm">Task "${newTask.title}" has been created with all fields.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
                
                console.log('Task created and added to list:', createdTask);
            } else {
                throw new Error(data.message || 'Failed to create task');
            }
        } catch (error) {
            console.error('Error creating task:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Creating Task!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to create task.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleViewTask = async (task: Task) => {
        // Prevent double opening by checking if task is already selected or if already opening
        if (selectedTask && selectedTask.id === task.id) {
            return;
        }
        
        if (isOpeningTask) {
            return;
        }
        
        try {
            setIsOpeningTask(true);
            setLoadingTaskDetails(true);
            setSelectedTask(task); // Set immediately to prevent double opening
            
            // Fetch complete task details from API
            console.log('Fetching complete task details for task ID:', task.id);
            
            const response = await fetch(`/api/tasks/${task.id}`);
            console.log('Task details response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('Task details API response:', data);

            if (data.success) {
                // Transform API response to match frontend format
                const completeTask = {
                    ...data.data,
                    startDate: data.data.start_date,
                    dueDate: data.data.due_date,
                    project: data.data.project?.title || data.data.project?.name || '',
                    assignees: data.data.assignees || [],
                    assignee_ids: data.data.assignee_ids || [],
                    dependencies: data.data.dependencies || [],
                    subtasks: data.data.subtasks || [],
                    customFields: data.data.custom_fields || {},
                    tags: data.data.tags || [],
                    comments: data.data.comments || [],
                };
                
                // Load task files automatically
                try {
                    const filesResponse = await fetch(`/api/tasks/${task.id}/files`);
                    if (filesResponse.ok) {
                        const filesData = await filesResponse.json();
                        
                        if (filesData.success) {
                            // Add files to the task
                            completeTask.task_files = filesData.data;
                        } else {
                            // Initialize empty files array if no files
                            completeTask.task_files = [];
                        }
                    } else {
                        // Initialize empty files array if API fails
                        completeTask.task_files = [];
                    }
                } catch (filesError) {
                    console.error('Error loading task files:', filesError);
                    // Initialize empty files array if there's an error
                    completeTask.task_files = [];
                }
                
                setSelectedTask(completeTask);
            } else {
                throw new Error(data.message || 'Failed to fetch task details');
            }
        } catch (error) {
            console.error('Error fetching task details:', error);
            // Keep the task that was already set
        } finally {
            setLoadingTaskDetails(false);
            setIsOpeningTask(false);
            console.log('Loading state set to false');
        }
    };

    const handleEditTask = (task: Task) => {
        // Prevent double opening by checking if task is already selected
        if (selectedTask && selectedTask.id === task.id && isEditMode) {
            return;
        }
        
        setIsEditMode(true);
        setSelectedTask(task);
    };

    // Separate function for file updates to prevent modal refresh
    const handleFileUpdate = (updatedTask: Task) => {
        // Update the selectedTask directly without triggering modal refresh
        if (selectedTask && selectedTask.id === updatedTask.id) {
            setSelectedTask(updatedTask);
        }
        
        // Update the tasks array
        setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    };

    const handleUpdateTask = async (updatedTask: Task) => {
        try {
            console.log('Updating task with ID:', updatedTask.id);
            
            // Find the original task to preserve assignee data
            const originalTask = tasks.find(t => t.id === updatedTask.id);
            if (!originalTask) {
                throw new Error('Original task not found');
            }
            
            // Convert assignee names to IDs for API
            const assigneeIds = [];
            const assigneesToProcess = updatedTask.assignees && updatedTask.assignees.length > 0 
                ? updatedTask.assignees 
                : originalTask.assignees || [];
            
            if (assigneesToProcess.length > 0) {
                assigneesToProcess.forEach(assigneeName => {
                    if (typeof assigneeName === 'string') {
                        // Find user by name
                        const user = realUsers.find(u => u.name === assigneeName);
                        if (user) {
                            assigneeIds.push(parseInt(user.id));
                        }
                    } else if (typeof assigneeName === 'number') {
                        assigneeIds.push(assigneeName);
                    }
                });
            }
            
            // Prepare the data for API update with all possible fields
            const updateData = {
                title: updatedTask.title,
                description: updatedTask.description,
                start_date: updatedTask.startDate,
                due_date: updatedTask.dueDate,
                priority: updatedTask.priority,
                status: updatedTask.status,
                project_id: updatedTask.project_id,
                team_member_id: updatedTask.team_member_id,
                assignees: assigneeIds,
                subtasks: updatedTask.subtasks || originalTask.subtasks || [],
                custom_fields: updatedTask.customFields || originalTask.customFields || {},
                tags: updatedTask.tags || originalTask.tags || [],
                dependencies: updatedTask.dependencies || originalTask.dependencies || [],
                comments: updatedTask.comments || originalTask.comments || [],
                progress: updatedTask.progress || originalTask.progress || 0,
                // Additional fields that might be missing from table
                files: updatedTask.files || originalTask.files || [],
                email_recipients: updatedTask.emailRecipients || originalTask.emailRecipients || [],
                activity_log: updatedTask.activityLog || originalTask.activityLog || []
            };

            // Make API call to update task
            const response = await fetch(`/api/tasks/${updatedTask.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Task update API response:', data);

            if (data.success) {
                // Create a merged task object that preserves original data while applying updates
                const mergedTask = {
                    ...originalTask,
                    ...updatedTask,
                    assignees: assigneesToProcess,
                    // Preserve other important fields from original task
                    member: updatedTask.member || originalTask.member,
                    member_id: updatedTask.member_id || originalTask.member_id,
                    project: updatedTask.project || originalTask.project,
                    project_id: updatedTask.project_id || originalTask.project_id,
                    // Preserve task_files relationship if it exists in updatedTask
                    task_files: (updatedTask as any).task_files || (originalTask as any).task_files || [],
                };
                
                // Update local state with merged task
                setTasks(tasks.map((t) => (t.id === updatedTask.id ? mergedTask : t)));
                
                // Update selectedTask if it's the same task to prevent modal refresh
                if (selectedTask && selectedTask.id === updatedTask.id) {
                    setSelectedTask(mergedTask);
                }
                
                // Close the dialog only if it's not a file update
                if (!(updatedTask as any).task_files) {
                    setSelectedTask(undefined);
                }
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Task Updated Successfully!</p>
                            <p class="text-sm">Task "${updatedTask.title}" has been updated with all changes.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(data.message || 'Failed to update task');
            }
        } catch (error) {
            console.error('Error updating task:', error);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Updating Task!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to update task.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const handleDeleteTask = (taskId: number) => {
        // Find the task to delete
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            setTaskToDelete(task);
            setShowDeleteModal(true);
        }
    };

    const confirmDeleteTask = async () => {
        if (!taskToDelete) return;
        
        try {
            console.log('Deleting task with ID:', taskToDelete.id);
            
            // Make API call to delete task
            const response = await fetch(`/api/tasks/${taskToDelete.id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Task deletion API response:', data);

            if (data.success) {
                // Remove task from local state
                setTasks(tasks.filter((t) => t.id !== taskToDelete.id));
                
                // Refresh the task list to ensure we have the latest data
                await fetchTasksFromAPI();
                
                // Close modal
                setShowDeleteModal(false);
                setTaskToDelete(null);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Task Deleted Successfully!</p>
                            <p class="text-sm">Task "${taskToDelete.title}" has been permanently deleted.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(data.message || 'Failed to delete task');
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            
            // Close modal
            setShowDeleteModal(false);
            setTaskToDelete(null);
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Error Deleting Task!</p>
                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to delete task.'}</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    };

    const cancelDeleteTask = () => {
        setShowDeleteModal(false);
        setTaskToDelete(null);
    };

    const handleOpenDependencyManager = (task: Task) => {
        setTaskForDependencies(task);
        setShowDependencyManager(true);
    };

    const handleUpdateDependencies = (taskId: number, dependencies: Task['dependencies']) => {
        setTasks(tasks.map(task =>
            task.id === taskId
                ? { ...task, dependencies }
                : task
        ));
    };



    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    boxWidth: 12,
                    padding: 15,
                    color: '#374151',
                },
            },
        },
    };

    // Filter state (lifted)
    const [filterSearch, setFilterSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | Task['status']>('all');

    // ClickUp-style filter modal state
    const [showClickUpFilter, setShowClickUpFilter] = useState(false);
    const [activeFilters, setActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);

    // Apply ClickUp-style filters
    const applyClickUpFilters = (task: Task) => {
        if (activeFilters.length === 0) return true;

        return activeFilters.every(filter => {
            let fieldValue: any;

            switch (filter.field) {
                case 'title':
                    fieldValue = task.title;
                    break;
                case 'project':
                    fieldValue = task.project;
                    break;
                case 'status':
                    fieldValue = task.status;
                    break;
                case 'priority':
                    fieldValue = task.priority;
                    break;
                case 'assignees':
                    fieldValue = task.assignees.join(', ');
                    break;
                case 'dueDate':
                    fieldValue = task.dueDate;
                    break;
                case 'startDate':
                    fieldValue = task.startDate;
                    break;
                case 'description':
                    fieldValue = task.description;
                    break;
                case 'tags':
                    fieldValue = task.tags.join(', ');
                    break;
                default:
                    fieldValue = (task as any)[filter.field];
            }

            const conditionValue = filter.value;

            switch (filter.operator) {
                case 'is':
                    return fieldValue?.toString().toLowerCase() === conditionValue.toString().toLowerCase();
                case 'is not':
                    return fieldValue?.toString().toLowerCase() !== conditionValue.toString().toLowerCase();
                case 'contains':
                    return fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'does not contain':
                    return !fieldValue?.toString().toLowerCase().includes(conditionValue.toString().toLowerCase());
                case 'is empty':
                    return !fieldValue || fieldValue.toString().trim() === '';
                case 'is not empty':
                    return fieldValue && fieldValue.toString().trim() !== '';
                case 'greater than':
                    return Number(fieldValue) > Number(conditionValue);
                case 'less than':
                    return Number(fieldValue) < Number(conditionValue);
                default:
                    return true;
            }
        });
    };

    // Filtered tasks (shared by all tabs)
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const projectName = typeof task.project === 'string' ? task.project : 
                               task.project?.title || task.project?.name || '';
            const matchesSearch =
                filterSearch === '' ||
                task.title.toLowerCase().includes(filterSearch.toLowerCase()) ||
                projectName.toLowerCase().includes(filterSearch.toLowerCase());
            const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
            const matchesClickUpFilters = applyClickUpFilters(task);

            return matchesSearch && matchesStatus && matchesClickUpFilters;
        });
    }, [tasks, filterSearch, filterStatus, activeFilters]);

    // State for reports data
    const [reportsData, setReportsData] = useState({
        analytics: null,
        projectPerformance: [],
        teamWorkload: [],
        priorityBreakdown: [],
        timeTracking: null
    });
    const [loadingReports, setLoadingReports] = useState(false);
    const [reportsError, setReportsError] = useState<string | null>(null);

    // Function to fetch all reports data
    const fetchReportsData = async () => {
        try {
            setLoadingReports(true);
            setReportsError(null);

            // Fetch analytics data
            const analyticsResponse = await fetch('/api/tasks/reports/analytics');
            const analyticsData = await analyticsResponse.json();

            // Fetch project performance data
            const projectResponse = await fetch('/api/tasks/reports/project-performance');
            const projectData = await projectResponse.json();

            // Fetch team workload data
            const teamResponse = await fetch('/api/tasks/reports/team-workload');
            const teamData = await teamResponse.json();

            // Fetch priority breakdown data
            const priorityResponse = await fetch('/api/tasks/reports/priority-breakdown');
            const priorityData = await priorityResponse.json();


            if (analyticsData.success && projectData.success && teamData.success && 
                priorityData.success) {
                setReportsData({
                    analytics: analyticsData.data,
                    projectPerformance: projectData.data,
                    teamWorkload: teamData.data,
                    priorityBreakdown: priorityData.data,
                });
                console.log('Reports data loaded successfully');
            } else {
                throw new Error('Failed to fetch some reports data');
            }
        } catch (error) {
            console.error('Error fetching reports data:', error);
            setReportsError(error instanceof Error ? error.message : 'Failed to fetch reports data');
        } finally {
            setLoadingReports(false);
        }
    };

    // Chart data for reports - moved after reportsData state
    const pieData = {
        labels: ['Open Tasks', 'Active Tasks', 'Completed Tasks', 'Archive Tasks'],
        datasets: [
            {
                data: reportsData.analytics?.status_breakdown ? [
                    reportsData.analytics.status_breakdown['Open Tasks'] || 0,
                    reportsData.analytics.status_breakdown['Active Tasks'] || 0,
                    reportsData.analytics.status_breakdown['Archive Tasks'] || 0,
                    reportsData.analytics.status_breakdown['Completed Tasks'] || 0,
                ] : [
                    tasks.filter((t) => t.status === 'Open Tasks').length,
                    tasks.filter((t) => t.status === 'Active Tasks').length,
                    tasks.filter((t) => t.status === 'Archive Tasks').length,
                    tasks.filter((t) => t.status === 'Completed Tasks').length,
                ],
                backgroundColor: ['#F87171', '#60A5FA', '#FBBF24', '#34D399'],
                borderColor: ['#ffffff'],
                borderWidth: 2,
            },
        ],
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="space-y-8 p-5">
                {/* User Greeting */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-foreground sm:text-2xl">Manage Your Tasks, {currentUser?.name || 'User'}</h1>
                        <p className="text-gray-500">Organize tasks, track progress, and collaborate efficiently</p>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border bg-card shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <FileText className="h-4 w-4 text-blue-500" />
                                Open Tasks
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">12</div>
                            <p className="text-sm text-muted-foreground">Tasks pending</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border bg-card shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <Clock className="h-4 w-4 text-orange-500" />
                                Active Tasks
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">8</div>
                            <p className="text-sm text-muted-foreground">Active Tasks</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border bg-card shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                Completed Tasks
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">24</div>
                            <p className="text-sm text-muted-foreground">Finished this month</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border bg-card shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                <Archive className="h-4 w-4 text-gray-500" />
                                Archive Tasks
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">156</div>
                            <p className="text-sm text-muted-foreground">Total archived</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="mb-4 grid w-full grid-cols-5 border border-border bg-card">
                        <TabsTrigger value="tasks" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                            <LayoutList className="h-4" />
                            Tasks
                        </TabsTrigger>
                        <TabsTrigger value="gantt" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                            <BarChart className="h-4" />
                            Gantt Chart
                        </TabsTrigger>
                        <TabsTrigger value="calendar" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                            <CalendarIcon className="h-4" />
                            Calendar
                        </TabsTrigger>
                        <TabsTrigger value="kanban" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                            <LayoutList className="h-4" />
                            Kanban
                        </TabsTrigger>
                        <TabsTrigger value="reports" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                            <BarChart className="h-4" />
                            Reports
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="tasks">
                        {loadingTasks ? (
                            <div className="flex items-center justify-center p-8">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                    <p className="text-muted-foreground">Loading tasks...</p>
                                </div>
                            </div>
                        ) : tasksError ? (
                            <div className="flex items-center justify-center p-8">
                                <div className="text-center">
                                    <p className="text-red-500 mb-2">Error loading tasks</p>
                                    <p className="text-muted-foreground text-sm">{tasksError}</p>
                                </div>
                            </div>
                        ) : (
                            <EnhancedTaskList
                                tasks={filteredTasks}
                                users={realUsers.length > 0 ? realUsers : mockUsers}
                                                                 onAddTask={(status) => {
                                     console.log('Add task with status:', status);
                                     setSelectedStatus(status);
                                     setIsEditMode(false);
                                     setShowTaskForm(true);
                                 }}
                                onViewTask={handleViewTask}
                                onEditTask={handleEditTask}
                                onDeleteTask={handleDeleteTask}
                                onOpenFilter={() => setShowClickUpFilter(true)}
                            />
                        )}
                    </TabsContent>
                    <TabsContent value="gantt">
                        <div className="space-y-6">
                            {/* Enhanced Filter Section */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                        <div className="relative w-full sm:flex-1 lg:max-w-md">
                                            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                placeholder="Search tasks..."
                                                value={filterSearch}
                                                onChange={e => setFilterSearch(e.target.value)}
                                                className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                            <Select value={filterStatus} onValueChange={v => setFilterStatus(v as 'all' | Task['status'])}>
                                                <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Statuses</SelectItem>
                                                    <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                                    <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                                    <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                                                    <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {activeTab === 'tasks' && (
                                                <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Column
                                                </Button>
                                            )}
                                            <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                <Search className="mr-2 h-4 w-4" />
                                                Filter
                                            </Button>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => {
                                            setIsEditMode(false);
                                            setShowTaskForm(true);
                                        }}
                                        className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                    >
                                        <Plus className="mr-2 h-5 w-5" /> Add Task
                                    </Button>
                                </div>
                            </div>
                            <ResponsiveGanttChart 
                    tasks={filteredTasks} 
                    onTaskUpdate={handleUpdateTask}
                    onTaskClick={(task) => {
                        // Use handleViewTask to prevent double opening
                        handleViewTask(task);
                    }}
                />
                        </div>
                    </TabsContent>

                    <TabsContent value="calendar">
                        <div className="space-y-6">
                            {/* Enhanced Filter Section */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                        <div className="relative w-full sm:flex-1 lg:max-w-md">
                                            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                placeholder="Search tasks..."
                                                value={filterSearch}
                                                onChange={e => setFilterSearch(e.target.value)}
                                                className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                            <Select value={filterStatus} onValueChange={v => setFilterStatus(v as 'all' | Task['status'])}>
                                                <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Statuses</SelectItem>
                                                    <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                                    <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                                    <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                                                    <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {activeTab === 'tasks' && (
                                                <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Column
                                                </Button>
                                            )}
                                            <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                <Search className="mr-2 h-4 w-4" />
                                                Filter
                                            </Button>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => {
                                            setIsEditMode(false);
                                            setShowTaskForm(true);
                                        }}
                                        className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                    >
                                        <Plus className="mr-2 h-5 w-5" /> Add Task
                                    </Button>
                                </div>
                            </div>
                            <EnhancedCalendarView tasks={filteredTasks} />
                        </div>
                    </TabsContent>
                    <TabsContent value="kanban">
                        <div className="space-y-6">
                            {/* Enhanced Filter Section */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                        <div className="relative w-full sm:flex-1 lg:max-w-md">
                                            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                placeholder="Search tasks..."
                                                value={filterSearch}
                                                onChange={e => setFilterSearch(e.target.value)}
                                                className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                            <Select value={filterStatus} onValueChange={v => setFilterStatus(v as 'all' | Task['status'])}>
                                                <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Statuses</SelectItem>
                                                    <SelectItem value="Open Tasks">Open Tasks</SelectItem>
                                                    <SelectItem value="Active Tasks">Active Tasks</SelectItem>
                                                    <SelectItem value="Completed Tasks">Completed Tasks</SelectItem>
                                                    <SelectItem value="Archive Tasks">Archive Tasks</SelectItem>

                                                </SelectContent>
                                            </Select>
                                            {activeTab === 'tasks' && (
                                                <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Column
                                                </Button>
                                            )}
                                            <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20" onClick={() => setShowClickUpFilter(true)}>
                                                <Search className="mr-2 h-4 w-4" />
                                                Filter
                                            </Button>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={() => {
                                            setIsEditMode(false);
                                            setShowTaskForm(true);
                                        }}
                                        className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                    >
                                        <Plus className="mr-2 h-5 w-5" /> Add Task
                                    </Button>
                                </div>
                            </div>
                            <div className="w-full">
                                <NewKanbanBoard
                                    tasks={filteredTasks}
                                    users={mockUsers}
                                    onTaskClick={handleViewTask}
                                    onAddTask={(status) => {
                                        console.log('Add task with status:', status);
                                        setIsEditMode(false);
                                        setShowTaskForm(true);
                                    }}
                                    onMoveTask={async (taskId, newStatus) => {
                                        try {
                                            console.log('Moving task', taskId, 'to', newStatus);
                                            
                                            // Find the task to update
                                            const taskToUpdate = tasks.find(t => t.id === taskId);
                                            if (!taskToUpdate) {
                                                throw new Error('Task not found');
                                            }
                                            
                                            // Create updated task object
                                            const updatedTask = {
                                                ...taskToUpdate,
                                                status: newStatus
                                            };
                                            
                                            // Update local state immediately for better UX
                                            setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));
                                            
                                            // Prepare the data for API update
                                            const updateData = {
                                                title: updatedTask.title,
                                                description: updatedTask.description,
                                                start_date: updatedTask.startDate,
                                                due_date: updatedTask.dueDate,
                                                priority: updatedTask.priority,
                                                status: updatedTask.status,
                                                project_id: updatedTask.project_id,
                                                team_member_id: updatedTask.team_member_id,
                                                assignee_ids: updatedTask.assignee_ids || [],
                                                assignees: updatedTask.assignees || [],
                                                subtasks: updatedTask.subtasks || [],
                                                custom_fields: updatedTask.customFields || {},
                                                tags: updatedTask.tags || [],
                                                dependencies: updatedTask.dependencies || [],
                                                comments: updatedTask.comments || [],
                                                progress: updatedTask.progress || 0,
                                                files: updatedTask.files || [],
                                                email_recipients: updatedTask.emailRecipients || [],
                                                activity_log: updatedTask.activityLog || []
                                            };

                                            // Make API call to update task status
                                            const response = await fetch(`/api/tasks/${taskId}`, {
                                                method: 'PUT',
                                                headers: {
                                                    'Content-Type': 'application/json',
                                                    'Accept': 'application/json',
                                                },
                                                body: JSON.stringify(updateData)
                                            });

                                            if (!response.ok) {
                                                throw new Error(`HTTP error! status: ${response.status}`);
                                            }

                                            const data = await response.json();
                                            
                                            if (data.success) {
                                                console.log('Task status updated successfully in database');
                                                
                                                // Show success notification
                                                const notification = document.createElement('div');
                                                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                                                notification.innerHTML = `
                                                    <div class="flex items-center">
                                                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg></div>
                                                        <div>
                                                            <p class="font-bold">Task Moved Successfully!</p>
                                                            <p class="text-sm">Task "${updatedTask.title}" moved to ${newStatus}.</p>
                                                        </div>
                                                    </div>
                                                `;
                                                document.body.appendChild(notification);
                                                setTimeout(() => {
                                                    notification.remove();
                                                }, 3000);
                                            } else {
                                                throw new Error(data.message || 'Failed to update task status');
                                            }
                                        } catch (error) {
                                            console.error('Error moving task:', error);
                                            
                                            // Revert local state on error
                                            setTasks(tasks);
                                            
                                            // Show error notification
                                            const notification = document.createElement('div');
                                            notification.className = 'fixed bottom-4 right-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded shadow-md z-50';
                                            notification.innerHTML = `
                                                <div class="flex items-center">
                                                    <div class="py-1"><svg class="h-6 w-6 text-red-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                                    </svg></div>
                                                    <div>
                                                        <p class="font-bold">Error Moving Task!</p>
                                                        <p class="text-sm">${error instanceof Error ? error.message : 'Failed to move task.'}</p>
                                                    </div>
                                                </div>
                                            `;
                                            document.body.appendChild(notification);
                                            setTimeout(() => {
                                                notification.remove();
                                            }, 3000);
                                        }
                                    }}
                                    onEditTask={handleEditTask}
                                    onDeleteTask={handleDeleteTask}
                                />
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="reports">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-bold tracking-tight">Performance Analytics</h2>
                                    <p className="text-sm text-gray-500">Track project metrics and team performance insights</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={fetchReportsData}
                                        disabled={loadingReports}
                                    >
                                        <RefreshCw className={`mr-1 h-4 w-4 ${loadingReports ? 'animate-spin' : ''}`} />
                                        Refresh
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            console.log('Filtering data for last 30 days');
                                            // Logic to filter reports for last 30 days
                                        }}
                                    >
                                        <CalendarIcon className="mr-1 h-4 w-4" />
                                        Last 30 Days
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            console.log('Exporting reports');
                                            // Logic to export reports
                                        }}
                                    >
                                        <FileText className="mr-1 h-4 w-4" />
                                        Export
                                    </Button>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-4">
                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <LayoutList className="h-4 w-4 text-blue-500" />
                                            Total Tasks
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="animate-pulse">
                                                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded"></div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {reportsData.analytics?.total_tasks || tasks.length}
                                                </div>
                                                <p className={`text-sm ${reportsData.analytics?.monthly_growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {reportsData.analytics?.monthly_growth >= 0 ? '↑' : '↓'} {Math.abs(reportsData.analytics?.monthly_growth || 0)}% from last month
                                                </p>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            Completed Tasks
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="animate-pulse">
                                                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded"></div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {reportsData.analytics?.status_breakdown?.['Completed Tasks'] || tasks.filter((t) => t.status === 'Completed Tasks').length}
                                                </div>
                                                <p className="text-sm text-green-600">↑ 8% from last month</p>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <PieChart className="h-4 w-4 text-orange-500" />
                                            Completion Rate
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="animate-pulse">
                                                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded"></div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {reportsData.analytics?.completion_rate || 
                                                        (tasks.length > 0
                                                            ? ((tasks.filter((t) => t.status === 'Completed Tasks').length / tasks.length) * 100).toFixed(1)
                                                            : '0')}%
                                                </div>
                                                <p className="text-sm text-red-600">↓ 3% from last month</p>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                                            <Clock className="h-4 w-4 text-purple-500" />
                                            Active Tasks
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="animate-pulse">
                                                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                                                <div className="h-4 bg-gray-200 rounded"></div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-2xl font-bold text-foreground">
                                                    {reportsData.analytics?.status_breakdown?.['Active Tasks'] || tasks.filter((t) => t.status === 'Active Tasks').length}
                                                </div>
                                                <p className="text-sm text-amber-600">↑ 15% from last month</p>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                <Card className="border-border bg-card shadow-sm lg:col-span-1">
                                    <CardHeader className="flex items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">Task Status Distribution</CardTitle>
                                    </CardHeader>
                                    <CardContent className="h-[300px]">
                                        <div className="h-full w-full">
                                            <Pie data={pieData} options={chartOptions} />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="border-border bg-card shadow-sm lg:col-span-2">
                                    <CardHeader className="flex items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">Project Performance</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="space-y-4">
                                                {[1, 2, 3, 4].map((i) => (
                                                    <div key={i} className="animate-pulse">
                                                        <div className="mb-1 flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <div className="h-3 w-3 rounded-sm bg-gray-200"></div>
                                                                <div className="h-4 bg-gray-200 rounded w-24"></div>
                                                            </div>
                                                            <div className="h-4 bg-gray-200 rounded w-8"></div>
                                                        </div>
                                                        <div className="h-2 bg-gray-200 rounded"></div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : reportsData.projectPerformance.length > 0 ? (
                                            <div className="space-y-4">
                                                {reportsData.projectPerformance.map((project, index) => {
                                                    const colors = ['bg-blue-500', 'bg-green-500', 'bg-amber-500', 'bg-purple-500', 'bg-red-500', 'bg-indigo-500'];
                                                    const color = colors[index % colors.length];
                                                    
                                                    return (
                                                        <div key={project.project_id}>
                                                            <div className="mb-1 flex items-center justify-between">
                                                                <div className="flex items-center gap-2">
                                                                    <div className={`h-3 w-3 rounded-sm ${color}`}></div>
                                                                    <span className="text-sm font-medium">{project.project_name}</span>
                                                                </div>
                                                                <span className="text-sm font-medium">{project.completion_rate}%</span>
                                                            </div>
                                                            <Progress value={project.completion_rate} className="h-2" />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="text-center text-gray-500 py-8">
                                                <p>No project data available</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">Task Priority Breakdown</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="space-y-4">
                                                {[1, 2, 3, 4].map((i) => (
                                                    <div key={i} className="animate-pulse">
                                                        <div className="flex items-center justify-between">
                                                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                                                            <div className="h-4 bg-gray-200 rounded w-12"></div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : reportsData.priorityBreakdown.length > 0 ? (
                                            <div className="space-y-4">
                                                {reportsData.priorityBreakdown.map((item) => {
                                                    const getBadgeVariant = (priority: string) => {
                                                        switch (priority) {
                                                            case 'Urgent':
                                                                return 'destructive';
                                                            case 'High':
                                                                return 'destructive';
                                                            case 'Medium':
                                                                return 'secondary';
                                                            case 'Low':
                                                                return 'outline';
                                                            default:
                                                                return 'outline';
                                                        }
                                                    };
                                                    
                                                    return (
                                                        <div key={item.priority} className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={getBadgeVariant(item.priority) as any}>
                                                                    {item.priority}
                                                                </Badge>
                                                            </div>
                                                            <span className="text-sm font-medium">{item.count} tasks</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="text-center text-gray-500 py-8">
                                                <p>No priority data available</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card className="border-border bg-card shadow-sm">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">Team Workload</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {loadingReports ? (
                                            <div className="space-y-4">
                                                {[1, 2, 3, 4].map((i) => (
                                                    <div key={i} className="animate-pulse">
                                                        <div className="mb-1 flex items-center justify-between">
                                                            <div className="h-4 bg-gray-200 rounded w-24"></div>
                                                            <div className="h-4 bg-gray-200 rounded w-12"></div>
                                                        </div>
                                                        <div className="h-2 bg-gray-200 rounded"></div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : reportsData.teamWorkload.length > 0 ? (
                                            <div className="space-y-4">
                                                {reportsData.teamWorkload.map((member) => (
                                                    <div key={member.member_id}>
                                                        <div className="mb-1 flex items-center justify-between">
                                                            <span className="text-sm font-medium text-foreground">{member.member_name}</span>
                                                            <span className="text-sm font-medium text-foreground">{member.total_tasks} tasks</span>
                                                        </div>
                                                        <Progress value={member.workload_percentage} className="h-2 bg-muted" />
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center text-gray-500 py-8">
                                                <p>No team data available</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Task Forms and Dialogs */}
            {showTaskForm && (
                <EnhancedTaskForm
                    onSubmit={handleCreateTask}
                    onCancel={() => setShowTaskForm(false)}
                    users={realUsers.length > 0 ? realUsers : mockUsers}
                    projects={projectsForTaskForm}
                    availableTasks={tasks.map((t) => ({ id: t.id, title: t.title }))}
                    initialTask={isEditMode ? selectedTask : { status: selectedStatus }}
                    isEdit={isEditMode}
                />
            )}

            {selectedTask && !showTaskForm && (
                <EnhancedTaskDetailsDialog
                    task={selectedTask}
                    onClose={() => {
                        setSelectedTask(undefined);
                        setLoadingTaskDetails(false); // Reset loading state when modal is closed
                        setIsOpeningTask(false); // Reset debounce state
                    }}
                    users={realUsers.length > 0 ? realUsers : mockUsers}
                    onUpdateTask={handleUpdateTask}
                    onOpenDependencyManager={handleOpenDependencyManager}
                    projects={projectsForTaskForm}
                    loadingProjects={loadingProjects}
                    projectsFromAPI={projectsFromAPI}
                    projectsError={projectsError}
                    fetchProjectsFromAPI={fetchProjectsFromAPI}
                    loadingTaskDetails={loadingTaskDetails}
                />
            )}

            {/* ClickUp-style Filter Modal */}
            <Dialog open={showClickUpFilter} onOpenChange={setShowClickUpFilter}>
                <DialogContent className="max-w-4xl bg-card border-border text-foreground">
                    <DialogHeader>
                        <DialogTitle>Task Filters</DialogTitle>
                        <DialogDescription>
                            Create advanced filters to find specific tasks
                        </DialogDescription>
                    </DialogHeader>
                    <ClickUpTaskFilterModalContent
                        tasks={tasks}
                        activeFilters={activeFilters}
                        setActiveFilters={setActiveFilters}
                        onClose={() => setShowClickUpFilter(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Dependency Manager */}
            {taskForDependencies && (
                <DependencyManager
                    task={taskForDependencies}
                    allTasks={tasks}
                    isOpen={showDependencyManager}
                    onClose={() => {
                        setShowDependencyManager(false);
                        setTaskForDependencies(null);
                    }}
                    onSave={handleUpdateDependencies}
                />
            )}

            {/* Delete Confirmation Modal */}
            <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                            Confirm Delete
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this task? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {taskToDelete && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-medium text-red-800">Task: {taskToDelete.title}</h4>
                                        <p className="text-sm text-red-600 mt-1">
                                            Project: {taskToDelete.project || 'No project'}
                                        </p>
                                        <p className="text-sm text-red-600">
                                            Status: {taskToDelete.status}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={cancelDeleteTask}>
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={confirmDeleteTask}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </AppLayout>
    );
}


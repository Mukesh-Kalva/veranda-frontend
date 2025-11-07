import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import FileUpload from '@/components/FileUpload';
import FileUploadModal from '@/components/FileUploadModal';
import FileEditModal from '@/components/FileEditModal';
import FilePreviewModal from '@/components/FilePreviewModal';
import DeleteConfirmationModal from '@/components/DeleteConfirmationModal';
import FolderEditModal from '@/components/FolderEditModal';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Plus, Upload, Settings, Flag, Filter, MoreVertical, Heart, MessageCircle, ChevronDown, ChevronRight, LayoutDashboard, Search, Paperclip, Image, Smile, Mic, Video, Repeat, FileText, CopyPlus, Copy, SendHorizontal, LayoutList, BarChart, CalendarIcon, File, Download, Trash2, Eye, Edit, MoreHorizontal } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, isSameDay, isSameMonth, parseISO, addDays, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks, isToday } from 'date-fns';
import { ChevronLeft } from 'lucide-react';

// Task interface for this component
export interface Task {
  id: number;
  title: string;
  status: string;
  assignee?: string;
  startDate?: string;
  dueDate?: string;
  priority?: string;
  description?: string;
  dependencies?: Array<{
    id: number;
    type: string;
    title: string;
    fromTaskId?: number;
    toTaskId?: number;
    critical?: boolean
  }>;
}





interface Project {
    id: number;
    title: string;
    status: 'Unqualified' | 'Under Progress' | 'Win' | 'Lost' | 'Archived';
    stage: string;
    client: {
        name: string;
        email: string;
        phone: string;
        address: string;
    };
    description: string;
    type: string;
    startDate: string;
    endDate: string;
    customRequests?: string;
    customFields?: Array<{ label: string; value: string }>;
    clientCustomFields?: Array<{ label: string; value: string }>;
    documentationFields?: {
        quote_generate?: string;
        contract?: string;
        variation?: string;
        plan?: string;
        soil_report?: string;
        bal_certificate?: string;
        engineering?: string;
    };
    fileUploads?: Array<{
        id: string;
        name: string;
        path: string;
        size: number;
        type: string;
        field_name: string;
        uploaded_at: string;
    }>;
    tasks: Array<ProjectTask>;
    addedCustomFields?: Array<{ label: string; value: string }>;
}

interface Activity {
    id: number;
    type: 'email' | 'completion' | 'update' | 'schedule';
    title: string;
    user: string;
    task?: string;
    timestamp: string;
}

interface ProjectTask {
  id: number;
  title: string;
  status: string;
  assignee?: string;
  startDate?: string;
  dueDate?: string;
  priority?: string;
  description?: string;
  dependencies?: Array<{
    id: number;
    type: string;
    title: string;
    fromTaskId?: number;
    toTaskId?: number;
    critical?: boolean
  }>;
  // Time tracking fields
  hours_spent?: number;
  minutes_spent?: number;
  time_notes?: string;
}

interface TeamMember {
  id: number;
  name: string;
  email: string;
}

interface ProjectFile {
  id: string;
  original_name: string;
  file_name: string;
  file_path: string;
  file_url?: string;
  mime_type: string;
  file_extension: string;
  file_size: number;
  file_category: string;
  file_type: string;
  description?: string;
  folder_id?: number;
  uploaded_by?: number;
  created_at: string;
  updated_at: string;
  folder?: {
    id: number;
    name: string;
  };
  uploader?: {
    id: number;
    name: string;
    email: string;
  };
}

// Project folder interface for file management
interface ProjectFolder {
  id: number;
  name: string;
  description?: string;
  parent_id?: number;
  project_id: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Mock data for demonstration
const mockProjects: Project[] = [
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
        tasks: [
            {
                id: 1,
                title: 'Site measurement',
                status: 'Completed',
                assignee: 'Jane Smith',
                startDate: '2023-04-15',
                dueDate: '2023-04-20'
            },
            {
                id: 2,
                title: 'Initial client consultation',
                status: 'Completed',
                assignee: 'John Doe',
                startDate: '2023-04-18',
                dueDate: '2023-04-22',
                dependencies: [
                    { id: 1, type: 'finish-to-start', title: 'Site measurement', fromTaskId: 1, toTaskId: 2, critical: true }
                ]
            },
            {
                id: 3,
                title: 'Prepare quote',
                status: 'In Progress',
                assignee: 'John Smith',
                startDate: '2023-04-23',
                dueDate: '2023-04-30',
                dependencies: [
                    { id: 2, type: 'finish-to-start', title: 'Initial client consultation', fromTaskId: 2, toTaskId: 3, critical: true }
                ]
            },
            {
                id: 4,
                title: 'Design approval',
                status: 'To Do',
                assignee: 'Jane Smith',
                startDate: '2023-05-01',
                dueDate: '2023-05-05',
                dependencies: [
                    { id: 3, type: 'finish-to-start', title: 'Prepare quote', fromTaskId: 3, toTaskId: 4, critical: true }
                ]
            },
            {
                id: 5,
                title: 'Material procurement',
                status: 'To Do',
                assignee: 'John Doe',
                startDate: '2023-05-06',
                dueDate: '2023-05-15',
                dependencies: [
                    { id: 4, type: 'finish-to-start', title: 'Design approval', fromTaskId: 4, toTaskId: 5, critical: true }
                ]
            }
        ],
        // addedCustomFields: [{ label: 'Budget', value: '$50,000' }, { label: 'Timeline', value: '6 months' }],
    },
    // ... existing mock projects ...
];

const mockActivities: Activity[] = [
    {
        id: 1,
        type: 'email',
        title: 'Sent quote confirmation email',
        user: 'Jane Smith',
        task: 'Site measurement',
        timestamp: '28/4/2023, 10:30:00 am',
    },
    {
        id: 2,
        type: 'completion',
        title: 'Completed initial consultation',
        user: 'John Doe',
        task: 'Initial client consultation',
        timestamp: '30/4/2023, 3:45:00 pm',
    },
    {
        id: 3,
        type: 'update',
        title: 'Client requested changes to design',
        user: 'John Smith',
        task: 'Prepare quote',
        timestamp: '2/5/2023, 9:15:00 am',
    },
    {
        id: 4,
        type: 'schedule',
        title: 'Scheduled follow-up meeting',
        user: 'John Doe',
        task: 'Prepare quote',
        timestamp: '5/5/2023, 11:05:00 am',
    },
];

// Mock file data for demonstration
const mockFiles = [
  { name: 'Quote.pdf', size: '1.2 MB', date: '2023-06-01', folder: 'Documents', tasks: 'Prepare quote' },
  { name: 'Design.png', size: '800 KB', date: '2023-06-02', folder: 'Designs', tasks: 'Site measurement' },
  { name: 'Contract.docx', size: '200 KB', date: '2023-06-03', folder: 'Contracts', tasks: 'Initial client consultation' },
];

const ViewModeHeader = () => {
    return (

        <div className="mb-6">
            <div className="mb-4 flex flex-wrap items-center gap-3">
                {/* <Button variant="ghost" size="sm" className="rounded-md">
                    <List className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="rounded-md">
                    <LayoutDashboard className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="rounded-md">
                    <History className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="rounded-md">
                    <UserSquare2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="rounded-md">
                    <Table2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="rounded-md">
                    <LayoutDashboard className="h-4 w-4" />
                </Button> */}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Input className="w-full sm:w-64" placeholder="Search..." />
                <Button className="whitespace-nowrap">

                    <Plus className="mr-2 h-4 w-4" />
                    Add Task
                </Button>
            </div>
        </div>
    );
};

const KANBAN_COLUMNS = [
  { id: 'Open', title: 'Open' },
  { id: 'Active/In Progress', title: 'Active/In Progress' },
  { id: 'Completed', title: 'Completed' },
  { id: 'Archive', title: 'Archive' },
];

// Add types for KanbanBoard props
interface KanbanBoardProps {
  tasks: Task[];
  onTaskUpdate?: (updatedTask: Task) => void;
}

const KanbanBoard = ({ tasks, onTaskUpdate }: KanbanBoardProps) => {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [taskStates, setTaskStates] = useState<Task[]>(tasks);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Update task states when props change
  useEffect(() => {
    setTaskStates(tasks);
  }, [tasks]);

  // Get tasks for each column
  const getColumnTasks = (columnId: string) => {
    switch (columnId) {
      case 'Open':
        return taskStates.filter(
          (t) => t.status === 'Open Tasks'
        );
      case 'Active/In Progress':
        return taskStates.filter(
          (t) => t.status === 'Active Tasks'
        );
      case 'Completed':
        return taskStates.filter((t) => t.status === 'Completed Tasks');
      case 'Archive':
        return taskStates.filter(
          (t) => t.status === 'Archive Tasks'
        );
      default:
        return [];
    }
  };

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

  // Function to update task status via API
  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      setIsUpdating(true);
      const response = await axios.put(`/api/tasks/${taskId}`, {
        status: newStatus
      });

      if (response.data.success) {
        console.log('Task status updated successfully:', response.data);
        return true;
      } else {
        console.error('Failed to update task status:', response.data.message);
        return false;
      }
    } catch (error) {
      console.error('Error updating task status:', error);
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetColumn: string) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (!draggedTask) return;

    // Set status according to new column
    let newStatus = draggedTask.status;
    switch (targetColumn) {
      case 'Open':
        newStatus = 'Open Tasks';
        break;
      case 'Active/In Progress':
        newStatus = 'Active Tasks';
        break;
      case 'Completed':
        newStatus = 'Completed Tasks';
        break;
      case 'Archive':
        newStatus = 'Archive Tasks';
        break;
    }

    // Optimistically update the UI first
    const updatedTasks = taskStates.map(task =>
      task.id === draggedTask.id
        ? { ...task, status: newStatus }
        : task
    );

    setTaskStates(updatedTasks);
    setDraggedTask(null);

    // Update the task status in the database
    const success = await updateTaskStatus(draggedTask.id, newStatus);
    
    if (success) {
      // If API call succeeded, notify parent component
      const updatedTask = { ...draggedTask, status: newStatus };
      if (onTaskUpdate) {
        onTaskUpdate(updatedTask);
      }
    } else {
      // If API call failed, revert the UI change
      const revertedTasks = taskStates.map(task =>
        task.id === draggedTask.id
          ? { ...task, status: draggedTask.status }
          : task
      );
      setTaskStates(revertedTasks);
      
      // Show error message to user
      alert('Failed to update task status. Please try again.');
    }
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  return (
    <div className="overflow-x-auto pb-4">
      {/* Responsive width for Kanban board */}
      <div className="flex gap-4 min-w-max w-full  mx-auto">
        {KANBAN_COLUMNS.map((column) => {
          const columnTasks = getColumnTasks(column.id);
          const isDragOver = dragOverColumn === column.id;

          return (
            <div
              key={column.id}
              className={`flex flex-col w-full transition-all duration-200 ${
                isDragOver ? 'rounded-lg p-2 ' + (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'bg-white/10' : 'bg-blue-50') : ''
              }`}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-500 md:text-base">
                  {column.title} ({columnTasks.length})
                </h3>
                <Button variant="ghost" size="sm" className="md:p-2">
                  <Plus className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
              </div>
              <div className={`flex flex-col space-y-2 min-h-[200px] transition-all duration-200 ${
                isDragOver ? 'bg-blue-100 rounded-lg p-2' : ''
              }`}>
                {columnTasks.map((task) => (
                  <Card
                    key={task.id}
                    className={`shadow-sm transition-all duration-200 hover:shadow-md cursor-move ${
                      draggedTask?.id === task.id ? 'opacity-50 scale-95' : ''
                    } ${isUpdating ? 'pointer-events-none' : ''}`}
                    draggable={!isUpdating}
                    onDragStart={(e) => handleDragStart(e, task)}
                    onDragEnd={handleDragEnd}
                  >
                    <CardHeader className="p-3 pb-0 md:p-4 md:pb-0">
                      <div className="flex items-center justify-between">
                        <CardTitle className="line-clamp-2 text-sm md:text-base">{task.title}</CardTitle>
                        <div className={`inline-block w-2 h-2 rounded-full ${
                          task.status === 'Completed' ? 'bg-green-500' :
                          task.status === 'In Progress' ? 'bg-blue-500' :
                          task.status === 'Review' ? 'bg-amber-500' : 'bg-gray-400'
                        }`} />
                      </div>
                      <CardDescription className="text-xs md:text-sm">{task.assignee || 'Unassigned'}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 pt-2 md:p-4 md:pt-2">
                      <div className="mb-2 flex justify-between text-xs md:text-sm">
                        <span className="text-gray-500">Status</span>
                        <span className="font-medium">{task.status}</span>
                      </div>
                      {task.startDate && task.dueDate && (
                        <div className="text-xs text-muted-foreground">
                          {task.startDate} - {task.dueDate}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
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
};

const priorities = [
  { label: 'Low', color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300', icon: <Flag className="inline-block mr-1 text-green-500" size={16} /> },
  { label: 'Medium', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300', icon: <Flag className="inline-block mr-1 text-blue-500" size={16} /> },
  { label: 'High', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300', icon: <Flag className="inline-block mr-1 text-orange-500" size={16} /> },
  { label: 'Urgent', color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300', icon: <Flag className="inline-block mr-1 text-red-500" size={16} /> },
];
const statusOptions = [
  { label: 'To Do', value: 'to do' },
  { label: 'Progress', value: 'progress' },
  { label: 'Complete', value: 'complete' },
  { label: 'Archive', value: 'archive' },
];

const ProjectDetails = ({ project }: { project: Project }) => {
    // Load global custom fields from localStorage
    const [globalCustomFields, setGlobalCustomFields] = useState<Array<{ label: string; value: string }>>([]);

    // Use only addedCustomFields (from modal/global modal) + global custom fields
    const [projectCustomFields, setProjectCustomFields] = useState<Array<{ label: string; value: string }>>(
        project.addedCustomFields || []
    );
    const [customFieldInputs, setCustomFieldInputs] = useState<{ [label: string]: string }>(
      Object.fromEntries((project.addedCustomFields || []).map(f => [f.label, f.value]))
    );
    const [clientCustomFields, setClientCustomFields] = useState<Array<{ label: string; value: string }>>(
        project.clientCustomFields || []
    );
    const [clientCustomFieldInputs, setClientCustomFieldInputs] = useState<{ [label: string]: string }>(
      Object.fromEntries((project.clientCustomFields || []).map(f => [f.label, f.value]))
    );
    const [status] = useState(project.status);
    const [assignee] = useState(project.tasks[0]?.assignee || 'Unassigned');
    const [startDate] = useState(project.startDate);
    const [dueDate] = useState(project.endDate || '');
    const [priority] = useState('Urgent'); // Replace with project.priority if available
    const [tags] = useState(['deck', 'patio']); // Replace with project.tags if available
    const [description, setDescription] = useState(project.description);
    const [newProjectField, setNewProjectField] = useState({ label: '', value: '' });
    const [newClientField, setNewClientField] = useState({ label: '', value: '' });
    const [tempProjectFields, setTempProjectFields] = useState<Array<{ label: string; value: string }>>([]);
    const [tempClientFields, setTempClientFields] = useState<Array<{ label: string; value: string }>>([]);
    const [projectDialogOpen, setProjectDialogOpen] = useState(false);
    const [clientDialogOpen, setClientDialogOpen] = useState(false);
    const [showSuccessNotification, setShowSuccessNotification] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    // Add state for edit modal and editable fields
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editableProject, setEditableProject] = useState<Project>(project);
    const [currentProject, setCurrentProject] = useState<Project>(project);
    
    // Client dropdown state
    const [allClients, setAllClients] = useState<Array<{id: number, name: string, email: string, phone: string, address: string}>>([]);
    const [clientSearchTerm, setClientSearchTerm] = useState('');
    const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
    const [isLoadingClients, setIsLoadingClients] = useState(false);

    // Client custom fields edit modal state
    const [clientEditModalOpen, setClientEditModalOpen] = useState(false);
    const [editableClientCustomFields, setEditableClientCustomFields] = useState<Array<{ label: string; value: string }>>([]);
    const [editableClientCustomFieldInputs, setEditableClientCustomFieldInputs] = useState<{ [label: string]: string }>({});

    // State for Documentation Generation fields in the edit modal
    const [editableDocFields, setEditableDocFields] = useState({
      quoteGenerate: '',
      contract: '',
      variation: '',
      plan: '',
      soilReport: '',
      balCertificate: '',
      engineering: '',
    });

    // State for Documentation Generation fields in the main card
    const [docFields, setDocFields] = useState({
      quoteGenerate: '',
      contract: '',
      variation: '',
      plan: '',
      soilReport: '',
      balCertificate: '',
      engineering: '',
    });

    // State for file uploads
    const [fileUploads, setFileUploads] = useState<Array<{
        id: string;
        name: string;
        path: string;
        size: number;
        type: string;
        field_name: string;
        uploaded_at: string;
    }>>(project.fileUploads || []);

    // Set document title
    useEffect(() => {
        document.title = `${project.title} - Project Details - Veranda Pro`;
    }, [project.title]);

    // Open modal and prefill with current project
    const handleEditClick = () => {
      setEditableProject(currentProject);
      setClientSearchTerm(currentProject.client.name);
      setEditModalOpen(true);
      fetchAllClients(); // Fetch clients when modal opens
    };

    const handleEditChange = (field: keyof Project, value: any) => {
      setEditableProject(prev => ({ ...prev, [field]: value }));
    };

    // Fetch all clients
    const fetchAllClients = async () => {
        setIsLoadingClients(true);
        try {
            const response = await axios.get('/api/clients');
            if (response.data.success) {
                setAllClients(response.data.clients);
            }
        } catch (error) {
            console.error('Error fetching clients:', error);
        } finally {
            setIsLoadingClients(false);
        }
    };

    // Filter clients based on search term
    const filteredClients = allClients.filter(client => 
        client.name.toLowerCase().includes(clientSearchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(clientSearchTerm.toLowerCase())
    );

    // Handle client selection
    const handleClientSelect = (client: {id: number, name: string, email: string, phone: string, address: string}) => {
        setEditableProject(prev => ({
            ...prev,
            client: {
                name: client.name,
                email: client.email,
                phone: client.phone,
                address: client.address
            }
        }));
        setClientSearchTerm(client.name);
        setIsClientDropdownOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Element;
            if (!target.closest('.client-dropdown-container')) {
                setIsClientDropdownOpen(false);
            }
        };

        if (isClientDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isClientDropdownOpen]);

    // File upload handlers
    const handleFileUploaded = (fileInfo: any) => {
        setFileUploads(prev => [...prev, fileInfo]);
        setSuccessMessage('File uploaded successfully!');
        setShowSuccessNotification(true);
        setTimeout(() => setShowSuccessNotification(false), 3000);
    };

    const handleFileDeleted = (filePath: string) => {
        setFileUploads(prev => prev.filter(file => file.path !== filePath));
        setSuccessMessage('File deleted successfully!');
        setShowSuccessNotification(true);
        setTimeout(() => setShowSuccessNotification(false), 3000);
    };

    const getFilesForField = (fieldName: string) => {
        return fileUploads.filter(file => file.field_name === fieldName);
    };

    const handleEditSave = async () => {
      try {
        // Prepare data for API call
        const updateData = {
          title: editableProject.title,
          client: editableProject.client.name,
          client_data: {
            name: editableProject.client.name,
            email: editableProject.client.email,
            phone: editableProject.client.phone,
            address: editableProject.client.address,
          },
          type: editableProject.type,
          start_date: editableProject.startDate || null,
          due_date: editableProject.endDate || null,
          stage: editableProject.stage,
          description: editableProject.description,
          custom_fields: projectCustomFields.map(field => ({
            label: field.label,
            value: customFieldInputs[field.label] || field.value
          })),
          client_custom_fields: clientCustomFields.map(field => ({
            label: field.label,
            value: clientCustomFieldInputs[field.label] || field.value
          })),
          file_uploads: fileUploads,
        };

        // Call the API to update the project
        const response = await axios.put(`/project/update/${project.id}`, updateData, {
          headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          }
        });
        
        if (response.data.success) {
          // Update local state with the response data
      setCurrentProject(editableProject);
      setEditModalOpen(false);
          
          // Update the main project state to reflect changes
          const updatedProject = { ...project };
          updatedProject.title = editableProject.title;
          updatedProject.client.name = editableProject.client.name;
          updatedProject.type = editableProject.type;
          updatedProject.startDate = editableProject.startDate;
          updatedProject.endDate = editableProject.endDate;
          updatedProject.stage = editableProject.stage;
          updatedProject.description = editableProject.description;
          updatedProject.customRequests = editableProject.customRequests;
          updatedProject.customFields = projectCustomFields.map(field => ({
            label: field.label,
            value: customFieldInputs[field.label] || field.value
          }));
          updatedProject.clientCustomFields = clientCustomFields.map(field => ({
            label: field.label,
            value: clientCustomFieldInputs[field.label] || field.value
          }));
          updatedProject.documentationFields = {
            quote_generate: docFields.quoteGenerate,
            contract: docFields.contract,
            variation: docFields.variation,
            plan: docFields.plan,
            soil_report: docFields.soilReport,
            bal_certificate: docFields.balCertificate,
            engineering: docFields.engineering,
          };
          
          // Show success message
          setSuccessMessage('Project updated successfully!');
          setShowSuccessNotification(true);
          
          // Hide notification after 5 seconds
          setTimeout(() => {
            setShowSuccessNotification(false);
          }, 5000);
          
          // Update the current project state with the updated data
          setCurrentProject(editableProject);
        } else {
          throw new Error(response.data.message || 'Failed to update project');
        }
      } catch (error) {
        console.error('Error updating project:', error);
        alert('Failed to update project. Please try again.');
      }
    };

    // Client custom fields edit functions
    const handleClientEditClick = () => {
      setEditableClientCustomFields([...clientCustomFields, ...globalCustomFields]);
      setEditableClientCustomFieldInputs({ ...clientCustomFieldInputs });
      setEditableDocFields({
        quoteGenerate: docFields.quoteGenerate || '',
        contract: docFields.contract || '',
        variation: docFields.variation || '',
        plan: docFields.plan || '',
        soilReport: docFields.soilReport || '',
        balCertificate: docFields.balCertificate || '',
        engineering: docFields.engineering || '',
      });
      setClientEditModalOpen(true);
    };

    // Update handleClientEditSave to save values
    const handleClientEditSave = async () => {
      try {
        // Prepare data for API call - include documentation fields and client custom fields
        const updateData = {
          // Include documentation generation fields
          documentation_fields: {
            quote_generate: editableDocFields.quoteGenerate,
            contract: editableDocFields.contract,
            variation: editableDocFields.variation,
            plan: editableDocFields.plan,
            soil_report: editableDocFields.soilReport,
            bal_certificate: editableDocFields.balCertificate,
            engineering: editableDocFields.engineering,
          },
          // Include client custom fields
          client_custom_fields: editableClientCustomFields.map(field => ({
            label: field.label,
            value: editableClientCustomFieldInputs[field.label] || field.value
          })),
          file_uploads: fileUploads,
        };

        // Call the API to update the project
        const response = await axios.put(`/project/update/${project.id}`, updateData, {
          headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          }
        });
        
        if (response.data.success) {
          // Update local state
      setClientCustomFieldInputs(editableClientCustomFieldInputs);
      setDocFields({ ...editableDocFields });
      setClientEditModalOpen(false);
          
          // Update the main project state to reflect changes
          const updatedProject = { ...project };
          updatedProject.clientCustomFields = editableClientCustomFields.map(field => ({
            label: field.label,
            value: editableClientCustomFieldInputs[field.label] || field.value
          }));
          updatedProject.documentationFields = {
            quote_generate: editableDocFields.quoteGenerate,
            contract: editableDocFields.contract,
            variation: editableDocFields.variation,
            plan: editableDocFields.plan,
            soil_report: editableDocFields.soilReport,
            bal_certificate: editableDocFields.balCertificate,
            engineering: editableDocFields.engineering,
          };
          
          // Show success message
          setSuccessMessage('Documentation and client fields updated successfully!');
          setShowSuccessNotification(true);
          
          // Hide notification after 5 seconds
          setTimeout(() => {
            setShowSuccessNotification(false);
          }, 5000);
          
          // Update the current project state with the updated data
          setCurrentProject(editableProject);
        } else {
          throw new Error(response.data.message || 'Failed to update project');
        }
      } catch (error) {
        console.error('Error updating project:', error);
        alert('Failed to update project. Please try again.');
      }
    };

    // Load global custom fields on component mount
    useEffect(() => {
        const storedGlobalFields = localStorage.getItem('globalCustomFields');
        if (storedGlobalFields) {
            try {
                const globalFields = JSON.parse(storedGlobalFields);
                setGlobalCustomFields(globalFields);

                // Initialize inputs for global fields
                const globalInputs = Object.fromEntries(globalFields.map((f: any) => [f.label, f.value]));
                setCustomFieldInputs(prev => ({ ...prev, ...globalInputs }));
                setClientCustomFieldInputs(prev => ({ ...prev, ...globalInputs }));
            } catch (error) {
                console.error('Error parsing global custom fields:', error);
            }
        }
    }, []);

    // Update currentProject when project prop changes
    useEffect(() => {
        setCurrentProject(project);
    }, [project]);

    // Sync with prop changes (e.g. after global custom fields are added)
    useEffect(() => {
        // Load project custom fields from database
        const projectFields = project.customFields || [];
        setProjectCustomFields(projectFields);
        setCustomFieldInputs(Object.fromEntries(projectFields.map(f => [f.label, f.value])));
        
        // Load client custom fields from database
        const clientFields = project.clientCustomFields || [];
        setClientCustomFields(clientFields);
        setClientCustomFieldInputs(Object.fromEntries(clientFields.map(f => [f.label, f.value])));
        
        // Load documentation fields from database
        const docFieldsFromDB = project.documentationFields || {};
        setDocFields({
            quoteGenerate: docFieldsFromDB.quote_generate || '',
            contract: docFieldsFromDB.contract || '',
            variation: docFieldsFromDB.variation || '',
            plan: docFieldsFromDB.plan || '',
            soilReport: docFieldsFromDB.soil_report || '',
            balCertificate: docFieldsFromDB.bal_certificate || '',
            engineering: docFieldsFromDB.engineering || '',
        });

        // Load file uploads from database
        setFileUploads(project.fileUploads || []);
        
        setCurrentProject(project);
    }, [project.customFields, project.clientCustomFields, project.documentationFields, project.fileUploads, project]);

    // Check for custom fields in URL parameters on component mount
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const customFieldsParam = urlParams.get('customFields');
        const projectIdParam = urlParams.get('projectId');

        if (customFieldsParam && projectIdParam && parseInt(projectIdParam) === project.id) {
            try {
                const newFields = JSON.parse(decodeURIComponent(customFieldsParam));
                if (Array.isArray(newFields)) {
                    // Add new fields to project-specific fields only
                    const updatedFields = [...projectCustomFields, ...newFields];
                    setProjectCustomFields(updatedFields);

                    // Update inputs
                    const newInputs = { ...customFieldInputs };
                    newFields.forEach((field: { label: string; value: string }) => {
                        newInputs[field.label] = field.value;
                    });
                    setCustomFieldInputs(newInputs);

                    // Clear URL parameters
                    const newUrl = window.location.pathname;
                    window.history.replaceState({}, '', newUrl);

                    // Show success notification
                    setSuccessMessage(`Successfully added ${newFields.length} custom field${newFields.length > 1 ? 's' : ''} to project!`);
                    setShowSuccessNotification(true);

                    // Hide notification after 5 seconds
                    setTimeout(() => {
                        setShowSuccessNotification(false);
                    }, 5000);
                }
            } catch (error) {
                console.error('Error parsing custom fields from URL:', error);
            }
        }
    }, [project.id, projectCustomFields, customFieldInputs]);

    const addProjectCustomField = async () => {
        if (newProjectField.label && newProjectField.value) {
            try {
            // Add to project-specific fields only
            const updatedFields = [...projectCustomFields, newProjectField];
            setProjectCustomFields(updatedFields);
            setCustomFieldInputs({ ...customFieldInputs, [newProjectField.label]: newProjectField.value });

                // Save to database
                const updateData = {
                    custom_fields: updatedFields
                };

                const response = await axios.put(`/project/update/${project.id}`, updateData, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    }
                });

                if (response.data.success) {
                    // Show success message
                    setSuccessMessage('Custom field added successfully!');
                    setShowSuccessNotification(true);
                    setTimeout(() => setShowSuccessNotification(false), 3000);
                }

            setNewProjectField({ label: '', value: '' });
            } catch (error) {
                console.error('Error adding custom field:', error);
                alert('Failed to add custom field. Please try again.');
            }
        }
    };

    const addTempProjectField = () => {
        if (newProjectField.label && newProjectField.value) {
            setTempProjectFields([...tempProjectFields, newProjectField]);
            setNewProjectField({ label: '', value: '' });
        }
    };

    const removeTempProjectField = (index: number) => {
        setTempProjectFields(tempProjectFields.filter((_, i) => i !== index));
    };

    const saveAllProjectFields = async () => {
        const allFields = [...tempProjectFields];

        try {
        // Add to project-specific fields only
        const updatedFields = [...projectCustomFields, ...allFields];
        setProjectCustomFields(updatedFields);

        const newInputs = { ...customFieldInputs };
        allFields.forEach(field => {
            newInputs[field.label] = field.value;
        });
        setCustomFieldInputs(newInputs);

            // Save to database
            const updateData = {
                custom_fields: updatedFields
            };

            const response = await axios.put(`/project/update/${project.id}`, updateData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Show success message
                setSuccessMessage(`${allFields.length} custom fields added successfully!`);
                setShowSuccessNotification(true);
                setTimeout(() => setShowSuccessNotification(false), 3000);
            }

        setTempProjectFields([]);
        setProjectDialogOpen(false);
        } catch (error) {
            console.error('Error saving custom fields:', error);
            alert('Failed to save custom fields. Please try again.');
        }
    };

    const addClientCustomField = async () => {
        if (newClientField.label && newClientField.value) {
            try {
            // Add to project-specific client fields only
            const updatedFields = [...clientCustomFields, newClientField];
            setClientCustomFields(updatedFields);
            setClientCustomFieldInputs({ ...clientCustomFieldInputs, [newClientField.label]: newClientField.value });

                // Save to database
                const updateData = {
                    client_custom_fields: updatedFields
                };

                const response = await axios.put(`/project/update/${project.id}`, updateData, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    }
                });

                if (response.data.success) {
                    // Show success message
                    setSuccessMessage('Client custom field added successfully!');
                    setShowSuccessNotification(true);
                    setTimeout(() => setShowSuccessNotification(false), 3000);
                }

            setNewClientField({ label: '', value: '' });
            } catch (error) {
                console.error('Error adding client custom field:', error);
                alert('Failed to add client custom field. Please try again.');
            }
        }
    };

    const addTempClientField = () => {
        if (newClientField.label && newClientField.value) {
            setTempClientFields([...tempClientFields, newClientField]);
            setNewClientField({ label: '', value: '' });
        }
    };

    const removeTempClientField = (index: number) => {
        setTempClientFields(tempClientFields.filter((_, i) => i !== index));
    };

    const saveAllClientFields = async () => {
        const allFields = [...tempClientFields];

        try {
        // Add to project-specific client fields only
        const updatedFields = [...clientCustomFields, ...allFields];
        setClientCustomFields(updatedFields);

        const newInputs = { ...clientCustomFieldInputs };
        allFields.forEach(field => {
            newInputs[field.label] = field.value;
        });
        setClientCustomFieldInputs(newInputs);

            // Save to database
            const updateData = {
                client_custom_fields: updatedFields
            };

            const response = await axios.put(`/project/update/${project.id}`, updateData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Show success message
                setSuccessMessage(`${allFields.length} client custom fields added successfully!`);
                setShowSuccessNotification(true);
                setTimeout(() => setShowSuccessNotification(false), 3000);
            }

        setTempClientFields([]);
        setClientDialogOpen(false);
        } catch (error) {
            console.error('Error saving client custom fields:', error);
            alert('Failed to save client custom fields. Please try again.');
        }
    };

    // Priority badge logic
    const priorityBadge = (
      <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300 flex items-center gap-1">
        <Flag className="inline-block mr-1 text-red-500" size={16} /> Urgent
      </Badge>
    );

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Success Notification */}
        {showSuccessNotification && (
          <div className="col-span-1 md:col-span-2">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-center">
                <CheckCircle2 className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-800 font-medium">{successMessage}</span>
              </div>
            </div>
          </div>
        )}

        {/* Card 1 (Left) */}
            <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>{currentProject.title}</CardTitle>
            <Button variant="outline" size="sm" onClick={handleEditClick}>
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Stage */}
            <div className="flex items-center gap-2">
              <span className="font-medium">Stage:</span>
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                {currentProject.stage || status}
              </Badge>
                    </div>
            {/* Assignee */}
                    <div>
              <span className="font-medium">Assignee:</span>
              <span className="ml-2 text-muted-foreground">{(currentProject.tasks && Array.isArray(currentProject.tasks) && currentProject.tasks[0]) ? currentProject.tasks[0].assignee : 'Unassigned'}</span>
                    </div>
            {/* Dates */}
            <div className="flex flex-col sm:flex-row gap-2">
                        <div>
                <span className="font-medium">Start:</span> <span className="ml-2 text-muted-foreground">{currentProject.startDate}</span>
                        </div>
                        <div>
                <span className="font-medium">Due:</span> <span className="ml-2 text-muted-foreground">{currentProject.endDate}</span>
                        </div>
                    </div>
            {/* Priority */}
            <div className="flex items-center gap-2">
              <span className="font-medium">Priority:</span>
              {priorityBadge}
            </div>
            {/* Module Link */}
                    <div>
              <span className="font-medium">Module Link:</span> <a href="/design-studio" className="text-blue-600 underline ml-2">/design-studio</a>
                    </div>
            {/* Address */}
                        <div>
              <span className="font-medium">Address:</span> <span className="ml-2 text-muted-foreground">{currentProject.client.address}</span>
                                </div>
            {/* Tags */}
            <div>
              <span className="font-medium">Tags:</span>
              <div className="inline-flex gap-2 ml-2">
                {tags.map(tag => (
                  <Badge key={tag} variant="outline">{tag}</Badge>
                            ))}
                        </div>
            </div>
            {/* Relationships */}
            <div>
              <span className="font-medium">Relationships:</span> <span className="ml-2 text-muted-foreground">(empty)</span>
            </div>
            {/* Description */}
                          <div>
                <span className="font-medium">Description:</span>
                <Textarea className="mt-1 w-full" value={currentProject.description} readOnly placeholder="write your note here" />
              </div>
            {/* Custom Fields Table (no header) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Custom Fields</span>
                <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Fields
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card dark:bg-card max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Custom Project Fields</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="project-field-label">Field Label</Label>
                          <Input
                            id="project-field-label"
                            placeholder="e.g., Budget, Timeline, Special Requirements"
                            value={newProjectField.label}
                            onChange={(e) => setNewProjectField({ ...newProjectField, label: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="project-field-value">Field Value</Label>
                          <Input
                            id="project-field-value"
                            placeholder="Enter the value for this field"
                            value={newProjectField.value}
                            onChange={(e) => setNewProjectField({ ...newProjectField, value: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={addTempProjectField} variant="outline" className="flex-1">
                          Add to List
                        </Button>
                        <Button onClick={addProjectCustomField} variant="outline" className="flex-1">
                          Add Single Field
                        </Button>
                      </div>

                      {/* Temporary fields list */}
                      {tempProjectFields.length > 0 && (
                        <div className="space-y-2">
                          <Label>Fields to be added:</Label>
                          <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                            {tempProjectFields.map((field, index) => (
                              <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                <div className="flex-1">
                                  <div className="text-sm font-medium">{field.label}</div>
                                  <div className="text-xs text-muted-foreground">{field.value}</div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeTempProjectField(index)}
                                  className="h-6 w-6 p-0"
                                >
                                  ×
                                </Button>
                              </div>
                            ))}
                          </div>
                          <Button onClick={saveAllProjectFields} className="w-full">
                            Save All Fields ({tempProjectFields.length})
                          </Button>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              {(projectCustomFields.length > 0 || globalCustomFields.length > 0) ? (
                <table className="w-full border text-sm">
                  <tbody>
                    {/* Project-specific custom fields */}
                    {projectCustomFields.map((field, idx) => (
                      <tr key={`project-${idx}`}>
                        <td className="p-2 w-1/2">
                          <span className="font-medium">{field.label}:</span>
                        </td>
                        <td className="p-2 w-1/2">
                          <span className="text-muted-foreground">{customFieldInputs[field.label] || field.value || ''}</span>
                        </td>
                      </tr>
                    ))}
                    {/* Global custom fields */}
                    {globalCustomFields.map((field, idx) => (
                      <tr key={`global-${idx}`}>
                        <td className="p-2 w-1/2">
                          <span className="font-medium">{field.label} (Global):</span>
                        </td>
                        <td className="p-2 w-1/2">
                          <span className="text-muted-foreground">{customFieldInputs[field.label] || field.value || ''}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  No custom fields added yet. Click "Add Fields" to add custom fields.
                </div>
              )}


            </div>
                </CardContent>
            </Card>
        {/* Card 2 (Right) */}
            <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>Documentation Generation</CardTitle>
            <Button variant="outline" size="sm" onClick={handleClientEditClick}>
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-medium">Quote Generate:</span> 
              <div className="ml-2 mt-1">
                {docFields.quoteGenerate && <span className="text-muted-foreground">{docFields.quoteGenerate}</span>}
                {getFilesForField('quote_generate').length > 0 && (
                  <div className="mt-2 space-y-1">
                    {getFilesForField('quote_generate').map((file) => (
                      <div key={file.id} className="flex items-center gap-2 text-sm">
                        <File className="h-3 w-3 text-blue-600" />
                        <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {file.name}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                {!docFields.quoteGenerate && getFilesForField('quote_generate').length === 0 && (
                  <span className="text-muted-foreground">(Add details or link to quote generation)</span>
                )}
              </div>
            </div>
            <div>
              <span className="font-medium">Contract:</span> 
              <div className="ml-2 mt-1">
                {docFields.contract && <span className="text-muted-foreground">{docFields.contract}</span>}
                {getFilesForField('contract').length > 0 && (
                  <div className="mt-2 space-y-1">
                    {getFilesForField('contract').map((file) => (
                      <div key={file.id} className="flex items-center gap-2 text-sm">
                        <File className="h-3 w-3 text-blue-600" />
                        <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {file.name}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                {!docFields.contract && getFilesForField('contract').length === 0 && (
                  <span className="text-muted-foreground">(Add contract details or file)</span>
                )}
              </div>
            </div>
            <div>
              <span className="font-medium">Variation:</span> 
              <div className="ml-2 mt-1">
                {docFields.variation && <span className="text-muted-foreground">{docFields.variation}</span>}
                {getFilesForField('variation').length > 0 && (
                  <div className="mt-2 space-y-1">
                    {getFilesForField('variation').map((file) => (
                      <div key={file.id} className="flex items-center gap-2 text-sm">
                        <File className="h-3 w-3 text-blue-600" />
                        <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {file.name}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                {!docFields.variation && getFilesForField('variation').length === 0 && (
                  <span className="text-muted-foreground">(Add variation details)</span>
                )}
              </div>
            </div>
            <div className="font-bold mt-4 mb-2">Request Service</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                <span className="font-medium">Plan:</span> 
                <div className="ml-2 mt-1">
                  {docFields.plan && <span className="text-muted-foreground">{docFields.plan}</span>}
                  {getFilesForField('plan').length > 0 && (
                    <div className="mt-2 space-y-1">
                      {getFilesForField('plan').map((file) => (
                        <div key={file.id} className="flex items-center gap-2 text-sm">
                          <File className="h-3 w-3 text-blue-600" />
                          <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {file.name}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  {!docFields.plan && getFilesForField('plan').length === 0 && (
                    <span className="text-muted-foreground">(empty)</span>
                  )}
                </div>
                    </div>
                    <div>
                <span className="font-medium">Soil Report:</span> 
                <div className="ml-2 mt-1">
                  {docFields.soilReport && <span className="text-muted-foreground">{docFields.soilReport}</span>}
                  {getFilesForField('soil_report').length > 0 && (
                    <div className="mt-2 space-y-1">
                      {getFilesForField('soil_report').map((file) => (
                        <div key={file.id} className="flex items-center gap-2 text-sm">
                          <File className="h-3 w-3 text-blue-600" />
                          <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {file.name}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  {!docFields.soilReport && getFilesForField('soil_report').length === 0 && (
                    <span className="text-muted-foreground">(empty)</span>
                  )}
                </div>
                    </div>
                    <div>
                <span className="font-medium">BAL Certificate:</span> 
                <div className="ml-2 mt-1">
                  {docFields.balCertificate && <span className="text-muted-foreground">{docFields.balCertificate}</span>}
                  {getFilesForField('bal_certificate').length > 0 && (
                    <div className="mt-2 space-y-1">
                      {getFilesForField('bal_certificate').map((file) => (
                        <div key={file.id} className="flex items-center gap-2 text-sm">
                          <File className="h-3 w-3 text-blue-600" />
                          <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {file.name}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  {!docFields.balCertificate && getFilesForField('bal_certificate').length === 0 && (
                    <span className="text-muted-foreground">(empty)</span>
                  )}
                </div>
                    </div>
                    <div>
                <span className="font-medium">Engineering:</span> 
                <div className="ml-2 mt-1">
                  {docFields.engineering && <span className="text-muted-foreground">{docFields.engineering}</span>}
                  {getFilesForField('engineering').length > 0 && (
                    <div className="mt-2 space-y-1">
                      {getFilesForField('engineering').map((file) => (
                        <div key={file.id} className="flex items-center gap-2 text-sm">
                          <File className="h-3 w-3 text-blue-600" />
                          <a href={file.path} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {file.name}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  {!docFields.engineering && getFilesForField('engineering').length === 0 && (
                    <span className="text-muted-foreground">(empty)</span>
                  )}
                </div>
              </div>
                    </div>
            {/* Custom Fields Table for right card (no header) */}

              <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Custom Fields</span>
                <Dialog open={clientDialogOpen} onOpenChange={setClientDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Fields
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card dark:bg-card max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Custom Client Fields</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="client-field-label">Field Label</Label>
                          <Input
                            id="client-field-label"
                            placeholder="e.g., Preferred Contact Method, Company, Notes"
                            value={newClientField.label}
                            onChange={(e) => setNewClientField({ ...newClientField, label: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="client-field-value">Field Value</Label>
                          <Input
                            id="client-field-value"
                            placeholder="Enter the value for this field"
                            value={newClientField.value}
                            onChange={(e) => setNewClientField({ ...newClientField, value: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={addTempClientField} variant="outline" className="flex-1">
                          Add to List
                        </Button>
                        <Button onClick={addClientCustomField} variant="outline" className="flex-1">
                          Add Single Field
                        </Button>
                      </div>
                      {/* Temporary fields list */}
                      {tempClientFields.length > 0 && (
                        <div className="space-y-2">
                          <Label>Fields to be added:</Label>
                          <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-2">
                            {tempClientFields.map((field, index) => (
                              <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                                <div className="flex-1">
                                  <div className="text-sm font-medium">{field.label}</div>
                                  <div className="text-xs text-muted-foreground">{field.value}</div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeTempClientField(index)}
                                  className="h-6 w-6 p-0"
                                >
                                  ×
                                </Button>
                              </div>
                            ))}
                          </div>
                          <Button onClick={saveAllClientFields} className="w-full">
                            Save All Fields ({tempClientFields.length})
                          </Button>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              {(clientCustomFields.length > 0 || globalCustomFields.length > 0) ? (
                <table className="w-full border text-sm">
                  <tbody>
                    {/* Client-specific custom fields */}
                    {clientCustomFields.map((field, idx) => (
                      <tr key={`client-${idx}`}>
                        <td className="p-2 w-1/2">
                          <span className="font-medium">{field.label}:</span>
                        </td>
                        <td className="p-2 w-1/2">
                          <span className="text-muted-foreground">{clientCustomFieldInputs[field.label] || field.value || ''}</span>
                        </td>
                      </tr>
                    ))}
                    {/* Global custom fields */}
                    {globalCustomFields.map((field, idx) => (
                      <tr key={`global-client-${idx}`}>
                        <td className="p-2 w-1/2">
                          <span className="font-medium">{field.label} (Global):</span>
                        </td>
                        <td className="p-2 w-1/2">
                          <span className="text-muted-foreground">{clientCustomFieldInputs[field.label] || field.value || ''}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  No custom fields added yet. Click "Add Fields" to add custom fields.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Edit Project Details Modal */}
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent className="bg-card dark:bg-card max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Project Details</DialogTitle>
              <DialogDescription>
                Update project information and client details.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="edit-title">Title</Label>
                  <Input
                    id="edit-title"
                    value={editableProject.title}
                    onChange={e => handleEditChange('title', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-type">Type</Label>
                  <Input
                    id="edit-type"
                    value={editableProject.type}
                    onChange={e => handleEditChange('type', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-start">Start Date</Label>
                  <Input
                    id="edit-start"
                    type="date"
                    value={editableProject.startDate}
                    onChange={e => handleEditChange('startDate', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-end">Due Date</Label>
                  <Input
                    id="edit-end"
                    type="date"
                    value={editableProject.endDate || ''}
                    onChange={e => handleEditChange('endDate', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-stage">Stage</Label>
                  <Input
                    id="edit-stage"
                    value={editableProject.stage || editableProject.status}
                    onChange={e => handleEditChange('stage', e.target.value)}
                  />
                </div>
                <div className="relative">
                  <Label htmlFor="edit-client-name">Client Name</Label>
                  <div className="relative client-dropdown-container">
                  <Input
                    id="edit-client-name"
                      value={clientSearchTerm}
                      onChange={e => {
                        setClientSearchTerm(e.target.value);
                        setIsClientDropdownOpen(true);
                      }}
                      onFocus={() => setIsClientDropdownOpen(true)}
                      placeholder="Search clients..."
                    />
                    {isClientDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {isLoadingClients ? (
                          <div className="p-3 text-center text-gray-500">Loading clients...</div>
                        ) : filteredClients.length > 0 ? (
                          filteredClients.map((client) => (
                            <div
                              key={client.id}
                              className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-200 dark:border-gray-600 last:border-b-0"
                              onClick={() => handleClientSelect(client)}
                            >
                              <div className="font-medium text-gray-900 dark:text-gray-100">{client.name}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{client.email}</div>
                              {client.phone && (
                                <div className="text-xs text-gray-400 dark:text-gray-500">{client.phone}</div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="p-3 text-center text-gray-500">No clients found</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-client-email">Client Email</Label>
                  <Input
                    id="edit-client-email"
                    type="email"
                    value={editableProject.client.email}
                    onChange={e => handleEditChange('client', { ...editableProject.client, email: e.target.value })}
                    readOnly
                    className="bg-gray-50 dark:bg-gray-700"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-client-phone">Client Phone</Label>
                  <Input
                    id="edit-client-phone"
                    value={editableProject.client.phone}
                    onChange={e => handleEditChange('client', { ...editableProject.client, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-client-address">Client Address</Label>
                  <Input
                    id="edit-client-address"
                    value={editableProject.client.address}
                    onChange={e => handleEditChange('client', { ...editableProject.client, address: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editableProject.description}
                  onChange={e => handleEditChange('description', e.target.value)}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit-custom-requests">Custom Requests</Label>
                <Textarea
                  id="edit-custom-requests"
                  value={editableProject.customRequests || ''}
                  onChange={e => handleEditChange('customRequests', e.target.value)}
                  rows={2}
                />
              </div>

              {/* Custom Fields Section in Edit Modal */}
              {(projectCustomFields.length > 0 || globalCustomFields.length > 0) && (
                <div>
                  <Label className="text-base font-medium">Custom Fields</Label>
                  <div className="mt-2 space-y-2">
                    {/* Project-specific custom fields */}
                    {projectCustomFields.map((field, idx) => (
                      <div key={`edit-project-${idx}`} className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm text-muted-foreground">Field Label</Label>
                          <div className="flex items-center space-x-1 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md border border-blue-200 dark:border-blue-800 mt-1">
                            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">{field.label}</span>
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Field Value</Label>
                          <Input
                            value={customFieldInputs[field.label] || field.value || ''}
                            onChange={e => setCustomFieldInputs({ ...customFieldInputs, [field.label]: e.target.value })}
                            placeholder={field.label}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    ))}

                    {/* Global custom fields */}
                    {globalCustomFields.map((field, idx) => (
                      <div key={`edit-global-${idx}`} className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm text-muted-foreground">Field Label</Label>
                          <div className="flex items-center space-x-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-md border border-green-200 dark:border-green-800 mt-1">
                            <span className="text-xs font-medium text-green-700 dark:text-green-300">{field.label}</span>
                            <span className="text-xs text-green-500">(Global)</span>
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Field Value</Label>
                          <Input
                            value={customFieldInputs[field.label] || field.value || ''}
                            onChange={e => setCustomFieldInputs({ ...customFieldInputs, [field.label]: e.target.value })}
                            placeholder={field.label}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* File Uploads Section in Edit Modal */}
              <div>
                <Label className="text-base font-medium">Project Files</Label>
                <div className="mt-2 space-y-2">
                  <div className="grid grid-cols-1 gap-4">
                    <FileUpload
                      fieldName="project_files"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('project_files')}
                      className=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditSave}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Client Custom Fields Edit Modal */}
        <Dialog open={clientEditModalOpen} onOpenChange={setClientEditModalOpen}>
          <DialogContent className="bg-card dark:bg-card max-w-4xl max-h-[70vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Documentation Generation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* File Uploads Section in Client Edit Modal */}
              <div>
                <Label className="text-lg font-semibold text-gray-800 mb-4 block">Documentation Files</Label>
                <div className="grid grid-cols-2 gap-6">
                    <FileUpload
                      fieldName="quote_generate"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('quote_generate')}
                      className=""
                    />
                    <FileUpload
                      fieldName="contract"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('contract')}
                      className=""
                    />
                    <FileUpload
                      fieldName="variation"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('variation')}
                      className=""
                    />
                    <FileUpload
                      fieldName="plan"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('plan')}
                      className=""
                    />
                    <FileUpload
                      fieldName="soil_report"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('soil_report')}
                      className=""
                    />
                    <FileUpload
                      fieldName="bal_certificate"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('bal_certificate')}
                      className=""
                    />
                    <FileUpload
                      fieldName="engineering"
                      projectId={project.id}
                      onFileUploaded={handleFileUploaded}
                      onFileDeleted={handleFileDeleted}
                      existingFiles={getFilesForField('engineering')}
                      className=""
                    />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setClientEditModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleClientEditSave}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

    );
};

// Utility to get initials from name
function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

const ActivityLog = ({ activities, onChatClick, project }: { activities: Activity[]; onChatClick?: (activity: Activity) => void; project: Project }) => {
    const [newComment, setNewComment] = useState('');
    const [isCommenting, setIsCommenting] = useState(false);
    const [commentTab, setCommentTab] = useState<'comment' | 'email'>('comment');
    const [replyToActivity, setReplyToActivity] = useState<Activity | null>(null);
    const [emailData, setEmailData] = useState({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: ''
    });
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
    const [allComments, setAllComments] = useState<Array<{
        id: number;
        content: string;
        sender: string;
        recipients: string[];
        timestamp: string;
        activityId?: number;
        type: 'comment' | 'email';
        liked?: boolean;
        likeCount?: number;
        replies?: Array<{
            id: number;
            content: string;
            sender_name: string;
            created_at: string;
            type: string;
            liked?: boolean;
            like_count?: number;
        }>;
        replies_count?: number;
        attachments?: Array<{
            original_name: string;
            filename: string;
            path: string;
            size: number;
            type: string;
            extension: string;
            uploaded_at: string;
        }>;
        emoji_reactions?: string;
    }>>([]);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [replyingTo, setReplyingTo] = useState<number | null>(null);
    const [replyText, setReplyText] = useState('');
    const [attachments, setAttachments] = useState<Array<{
        original_name: string;
        filename: string;
        path: string;
        size: number;
        type: string;
        extension: string;
        uploaded_at: string;
    }>>([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedEmojis, setSelectedEmojis] = useState<string[]>([]);

    // Handle like functionality
    const handleLike = async (commentId: number, currentLiked: boolean) => {
        try {
            const response = await axios.post(`/api/comments/${commentId}/like`, {
                liked: !currentLiked
            }, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Update the comment in the local state
                setAllComments(prev => prev.map(comment => 
                    comment.id === commentId 
                        ? { 
                            ...comment, 
                            liked: response.data.liked,
                            likeCount: response.data.like_count 
                        }
                        : comment
                ));
            }
        } catch (error) {
            console.error('Error toggling like:', error);
            // Fallback: update locally if API fails
            setAllComments(prev => prev.map(comment => 
                comment.id === commentId 
                    ? { 
                        ...comment, 
                        liked: !currentLiked,
                        likeCount: (comment.likeCount || 0) + (currentLiked ? -1 : 1)
                    }
                    : comment
            ));
        }
    };

    // Handle reply functionality
    const handleReply = async (parentCommentId: number) => {
        if (!replyText.trim() || !project) return;

        setIsSubmitting(true);
        try {
            const replyData = {
                content: replyText,
                recipients: ['Reply'], // Simple recipient for replies
                project_id: project.id,
                type: 'comment',
                sender_name: 'You', // You can customize this
                sender_type: 'user',
                sender_id: 'current-user',
                parent_id: parentCommentId // This makes it a reply
            };

            const response = await axios.post('/api/comments', replyData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Add reply to the parent comment
                setAllComments(prev => prev.map(comment => 
                    comment.id === parentCommentId 
                        ? {
                            ...comment,
                            replies: [
                                ...(comment.replies || []),
                                {
                                    id: response.data.comment.id,
                                    content: replyText,
                                    sender_name: 'You',
                                    created_at: new Date().toISOString(),
                                    type: 'comment',
                                    liked: false,
                                    like_count: 0
                                }
                            ],
                            replies_count: (comment.replies_count || 0) + 1
                        }
                        : comment
                ));

                // Reset reply form
                setReplyText('');
                setReplyingTo(null);
            }
        } catch (error) {
            console.error('Error submitting reply:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle file upload
    const handleFileUpload = async (file: File) => {
        if (!project) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('project_id', project.id.toString());

        try {
            const response = await axios.post('/api/comments/upload', formData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'multipart/form-data',
                }
            });

            if (response.data.success) {
                setAttachments(prev => [...prev, response.data.file]);
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to upload file');
        }
    };

    // Handle emoji selection
    const handleEmojiSelect = (emoji: string) => {
        setSelectedEmojis(prev => [...prev, emoji]);
        setShowEmojiPicker(false);
    };

    // Remove attachment
    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    // Remove emoji
    const removeEmoji = (index: number) => {
        setSelectedEmojis(prev => prev.filter((_, i) => i !== index));
    };

    // Define recipient type
    type Recipient = {
        id: string;
        name: string;
        email: string;
        type: 'client' | 'team';
    };

    // Load existing comments when component mounts
    useEffect(() => {
        if (!project || !project.id) {
            return;
        }

        const loadComments = async () => {
            try {
                // First test if API is available
                const testResponse = await axios.get('/api/test');
                console.log('API test response:', testResponse.data);

                const response = await axios.get(`/api/comments?project_id=${project.id}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    }
                });

                if (response.data.success && response.data.comments) {
                    const formattedComments = response.data.comments.map((comment: any) => ({
                        id: comment.id,
                        content: comment.content,
                        sender: comment.sender_name || 'Unknown User',
                        recipients: comment.recipients || [],
                        timestamp: new Date(comment.created_at).toLocaleString(),
                        activityId: comment.activity_id,
                        type: comment.type || 'comment',
                        liked: comment.liked || false,
                        likeCount: comment.like_count || 0,
                        replies: comment.replies || [],
                        replies_count: comment.replies_count || 0,
                        attachments: comment.attachments || [],
                        emoji_reactions: comment.emoji_reactions || ''
                    }));
                    setAllComments(formattedComments);
                }
            } catch (error) {
                console.error('Error loading comments:', error);
                console.log('API might not be set up yet. Comments will work locally.');
                // Continue without comments if API fails - this is expected during development
            }
        };

        loadComments();
    }, [project?.id]);

    // Get available recipients (client + team members from project)
    const getAvailableRecipients = (): Recipient[] => {
        const recipients: Recipient[] = [];
        
        // Check if project exists
        if (!project) {
            return recipients;
        }
        
        // Add client
        if (project.client) {
            recipients.push({
                id: `client-${project.client.email}`,
                name: project.client.name,
                email: project.client.email,
                type: 'client'
            });
        }
        
        // Add team members from project tasks
        if (project.tasks && Array.isArray(project.tasks)) {
            const uniqueTeamMembers = new Map();
            project.tasks.forEach(task => {
                if (task.assignee && task.assignee !== 'Unassigned') {
                    uniqueTeamMembers.set(task.assignee, {
                        id: `team-${task.assignee}`,
                        name: task.assignee,
                        email: `${task.assignee.toLowerCase().replace(' ', '.')}@example.com`, // Mock email
                        type: 'team'
                    });
                }
            });
            recipients.push(...Array.from(uniqueTeamMembers.values()));
        }
        
        return recipients;
    };

    const handleSubmitComment = async () => {
        if (!project || !project.id) {
            alert('Project not available');
            return;
        }

        if ((!newComment.trim() && selectedEmojis.length === 0) || selectedRecipients.length === 0) {
            alert('Please enter a comment or select emojis and select at least one recipient');
            return;
        }

        setIsSubmitting(true);
        try {
            // Get sender info from first selected recipient
            const firstRecipient = getAvailableRecipients().find(r => r.name === selectedRecipients[0]);
            const senderType = firstRecipient?.type || 'client';
            const senderId = firstRecipient?.id || 'unknown';
            
            // Create comment data
            const commentData = {
                content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
                recipients: selectedRecipients,
                project_id: project.id,
                activity_id: replyToActivity?.id || null,
                type: 'comment',
                sender_name: selectedRecipients[0],
                sender_type: senderType,
                sender_id: senderId,
                attachments: attachments,
                emoji_reactions: selectedEmojis.join(' ')
            };

            // Try to send to backend first
            try {
                const response = await axios.post('/api/comments', commentData, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    }
                });

                if (response.data.success) {
                    // Add comment to local state
                    // Get the sender name from the first selected recipient
                    const senderName = selectedRecipients.length > 0 ? selectedRecipients[0] : 'Unknown';
                    
                    // If multiple recipients, the first one is the sender, rest are recipients
                    const actualRecipients = selectedRecipients.length > 1 ? selectedRecipients.slice(1) : selectedRecipients;
                    
                    const newCommentData = {
                        id: response.data.comment.id || Date.now(),
                        content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
                        sender: senderName,
                        recipients: actualRecipients,
                        timestamp: new Date().toLocaleString(),
                        activityId: replyToActivity?.id,
                        type: 'comment' as const,
                        liked: false,
                        likeCount: 0
                    };
                    
                    setAllComments(prev => [newCommentData, ...prev]);
                    
                    // Reset form
            setNewComment('');
                    setSelectedRecipients([]);
                    setAttachments([]);
                    setSelectedEmojis([]);
            setIsCommenting(false);
            setReplyToActivity(null);
                    
                    // Show success notification
                    const notification = document.createElement('div');
                    notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                    notification.innerHTML = `
                        <div class="flex items-center">
                            <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg></div>
                            <div>
                                <p class="font-bold">Comment Sent!</p>
                                <p class="text-sm">Comment sent to ${selectedRecipients.length} recipient(s).</p>
                            </div>
                        </div>
                    `;
                    document.body.appendChild(notification);
                    setTimeout(() => notification.remove(), 3000);
                    return;
                }
            } catch (apiError) {
                console.log('API not available, saving comment locally');
            }

            // Fallback: Save comment locally
            // Get the sender name from the first selected recipient
            const senderName = selectedRecipients.length > 0 ? selectedRecipients[0] : 'Unknown';
            
            // If multiple recipients, the first one is the sender, rest are recipients
            const actualRecipients = selectedRecipients.length > 1 ? selectedRecipients.slice(1) : selectedRecipients;
            
            const newCommentData = {
                id: Date.now(),
                content: newComment.trim() || selectedEmojis.join(' '), // Use emojis as content if no text
                sender: senderName,
                recipients: actualRecipients,
                timestamp: new Date().toLocaleString(),
                activityId: replyToActivity?.id,
                type: 'comment' as const,
                liked: false,
                likeCount: 0
            };
            
            setAllComments(prev => [newCommentData, ...prev]);
            
            // Reset form
            setNewComment('');
                    setSelectedRecipients([]);
                    setAttachments([]);
                    setSelectedEmojis([]);
            setIsCommenting(false);
                    setReplyToActivity(null);
            
            // Show success notification (local mode)
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-blue-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Comment Saved Locally!</p>
                        <p class="text-sm">Comment sent to ${selectedRecipients.length} recipient(s). (Local mode - API not available)</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 3000);

        } catch (error) {
            console.error('Error sending comment:', error);
            alert('Failed to send comment. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitEmail = async () => {
        if (!project || !project.id) {
            alert('Project not available');
            return;
        }

        if (!emailData.body.trim() || !emailData.to.trim()) {
            alert('Please enter email content and recipient');
            return;
        }

        setIsSubmitting(true);
        try {
            // Create email data
            // For emails, use the "to" field as sender info
            const emailRecipient = getAvailableRecipients().find(r => r.name === emailData.to || r.email === emailData.to);
            const senderType = emailRecipient?.type || 'client';
            const senderId = emailRecipient?.id || 'unknown';
            
            const emailDataToSend = {
                content: emailData.body,
                recipients: [emailData.to],
                project_id: project.id,
                activity_id: replyToActivity?.id || null,
                type: 'email',
                sender_name: emailData.to,
                sender_type: senderType,
                sender_id: senderId,
                subject: emailData.subject,
                email_to: emailData.to,
                email_cc: emailData.cc,
                email_bcc: emailData.bcc
            };

            // Send to backend
            const response = await axios.post('/api/emails', emailDataToSend, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Add email to local state
                // For emails, use the "to" field as the sender name
                const senderName = emailData.to || 'Unknown';
                
                const newEmailData = {
                    id: response.data.email.id || Date.now(),
                    content: emailData.body,
                    sender: senderName,
                    recipients: [emailData.to],
                    timestamp: new Date().toLocaleString(),
                    activityId: replyToActivity?.id,
                    type: 'email' as const,
                    liked: false,
                    likeCount: 0
                };
                
                setAllComments(prev => [newEmailData, ...prev]);
                
                // Reset form
            setEmailData({ to: '', cc: '', bcc: '', subject: '', body: '' });
            setIsCommenting(false);
            setReplyToActivity(null);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Email Sent!</p>
                            <p class="text-sm">Email sent to ${emailData.to}.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => notification.remove(), 3000);
            } else {
                throw new Error(response.data.message || 'Failed to send email');
            }
        } catch (error) {
            console.error('Error sending email:', error);
            alert('Failed to send email. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (commentTab === 'comment') {
                handleSubmitComment();
            } else {
                handleSubmitEmail();
            }
        }
    };

    const handleChatClick = (activity: Activity) => {
        setReplyToActivity(activity);
        setIsCommenting(true);
        setCommentTab('comment');
        // Pre-fill email data if it's an email activity
        if (activity.type === 'email') {
            setEmailData({
                to: '',
                cc: '',
                bcc: '',
                subject: `Re: ${activity.title}`,
                body: `Reply to ${activity.user} about "${activity.title}"...`
            });
        }
    };

    // Show loading state if project is not available
    if (!project) {
        return (
            <Card className="shadow-sm">
                <CardHeader className="pb-3">
                    <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Activity Log</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">Recent actions and updates</p>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-muted-foreground">Loading project data...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
    <Card className="shadow-sm">
            <CardHeader className="pb-3">
                <CardTitle className="text-foreground dark:text-[rgb(43,127,255)]">Activity Log</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Recent actions and updates</p>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px] pr-4">
          <div className="flex flex-col gap-2">
                        {/* Display all comments first */}
                        {allComments.map((comment) => (
              <div
                key={comment.id}
                className="border border-border bg-card rounded-lg px-4 py-2 flex flex-col gap-1"
              >
                {/* Top row: avatar, user name, timestamp */}
                <div className="flex items-center w-full">
                  <div className="flex items-center gap-2 min-w-[40px]">
                    <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-sm font-bold text-green-700 dark:text-green-300">
                      {getInitials(comment.sender)}
                    </div>
                    <span className="font-medium text-foreground text-sm">{comment.sender}</span>
                    <Badge variant="outline" className="text-xs">
                      {comment.type === 'comment' ? 'Comment' : 'Email'}
                    </Badge>
                  </div>
                  <div className="flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{comment.timestamp}</span>
                </div>
                {/* Comment content */}
                <div className="text-foreground text-sm mt-1 mb-1">
                  {comment.content}
                </div>

                {/* Attachments Display */}
                {comment.attachments && comment.attachments.length > 0 && (
                  <div className="mt-2 mb-2">
                    <div className="flex flex-wrap gap-2">
                      {comment.attachments.map((attachment, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded border">
                          <File className="h-4 w-4 text-blue-500" />
                          <span className="text-sm text-foreground">{attachment.original_name}</span>
                          <a 
                            href={`/storage/${attachment.path}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-700 text-xs"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Emoji Reactions Display */}
                {comment.emoji_reactions && comment.emoji_reactions.trim() && (
                  <div className="mt-2 mb-2">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground">Reactions:</span>
                      <div className="flex gap-1">
                        {comment.emoji_reactions.split(' ').map((emoji, index) => (
                          <span key={index} className="text-lg">{emoji}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {/* Recipients */}
                {comment.recipients.length > 0 && (
                  <div className="text-xs text-muted-foreground mb-1">
                    <span className="font-medium">To:</span> {comment.recipients.join(', ')}
                  </div>
                )}
                {/* Bottom row: icons left, reply right */}
                <div className="flex items-center w-full mt-1">
                  <div className="flex gap-3 text-muted-foreground text-xs">
                    <button 
                      className={`flex items-center gap-1 transition-colors ${
                        comment.liked 
                          ? 'text-pink-500' 
                          : 'hover:text-pink-500'
                      }`}
                      onClick={() => handleLike(comment.id, comment.liked || false)}
                    >
                      <Heart className={`h-4 w-4 ${comment.liked ? 'fill-current' : ''}`} />
                      {comment.likeCount || 0}
                    </button>
                    <button 
                      className="flex items-center gap-1 hover:text-blue-500"
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                    >
                      <MessageCircle className="h-4 w-4" />
                      {comment.replies_count || 0}
                    </button>
                  </div>
                  <div className="flex-1" />
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="px-2 py-1 h-7"
                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                  >
                    Reply
                  </Button>
                  <button className="ml-1 p-1 rounded-full hover:bg-muted">
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </button>
                </div>

                {/* Reply Input */}
                {replyingTo === comment.id && (
                  <div className="mt-3 pl-10 border-l-2 border-blue-200">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Write a reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex-1 h-8 text-sm"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleReply(comment.id);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleReply(comment.id)}
                        disabled={!replyText.trim() || isSubmitting}
                        className="h-8 px-3"
                      >
                        Reply
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyText('');
                        }}
                        className="h-8 px-3"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {/* Replies Display */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-3 pl-10 border-l-2 border-gray-200">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="mb-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="h-6 w-6 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-xs font-bold text-green-700 dark:text-green-300">
                            {getInitials(reply.sender_name)}
                          </div>
                          <span className="font-medium text-foreground text-xs">{reply.sender_name}</span>
                          <span className="text-xs text-muted-foreground">{new Date(reply.created_at).toLocaleString()}</span>
                        </div>
                        <div className="text-foreground text-sm ml-8">
                          {reply.content}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            
            {/* Display original activities */}
                        {activities.map((activity) => (
              <div
                key={activity.id}
                className="border border-border bg-card rounded-lg px-4 py-2 flex flex-col gap-1"
              >
                {/* Top row: avatar, user name, timestamp */}
                <div className="flex items-center w-full">
                  <div className="flex items-center gap-2 min-w-[40px]">
                    <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-bold text-blue-700 dark:text-blue-300">
                      {getInitials(activity.user)}
                    </div>
                    <span className="font-medium text-foreground text-sm">{activity.user}</span>
                  </div>
                  <div className="flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">Just now</span>
                </div>
                {/* Activity title row */}
                <div className="text-foreground text-sm mt-1 mb-1">
                  {activity.title}
                </div>
                {/* Bottom row: icons left, reply right */}
                <div className="flex items-center w-full mt-1">
                  <div className="flex gap-3 text-muted-foreground text-xs">
                    <button className="flex items-center gap-1 hover:text-pink-500">
                      <Heart className="h-4 w-4" />
                      0
                    </button>
                    <button className="flex items-center gap-1 hover:text-blue-500" onClick={() => handleChatClick(activity)}>
                      <MessageCircle className="h-4 w-4" />
                      0
                    </button>
                  </div>
                  <div className="flex-1" />
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="px-2 py-1 h-7"
                    onClick={() => handleChatClick(activity)}
                  >
                    Reply
                  </Button>
                  <button className="ml-1 p-1 rounded-full hover:bg-muted">
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

                {/* New Comment Section - Now at the bottom */}
                <div className="mt-4 border border-border bg-card rounded-lg p-4">
                    {/* Reply to Activity Header */}
                    {replyToActivity && (
                        <div className="mb-3 px-3 py-2 border border-border bg-muted/30 rounded-lg">
                            <div className="flex items-start gap-2">
                                <div className="h-6 w-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300 flex-shrink-0">
                                    {getInitials(replyToActivity.user)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-medium text-foreground text-xs">Replying to {replyToActivity.user}</span>
                                        <span className="text-xs text-muted-foreground">{replyToActivity.timestamp}</span>
                                    </div>
                                    <div className="text-xs text-foreground">
                                        {replyToActivity.title}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setReplyToActivity(null)}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Comment/Email Tabs */}
                    <div className="flex items-center border-b border-border mb-3">
                        <button
                            className={`pb-2 px-3 border-b-2 text-sm font-medium ${commentTab === 'comment' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setCommentTab('comment')}
                        >
                            Comment
                        </button>
                        <button
                            className={`pb-2 px-3 border-b-2 text-sm font-medium ${commentTab === 'email' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                            onClick={() => setCommentTab('email')}
                        >
                            Email
                        </button>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm font-bold text-blue-700 dark:text-blue-300">
                            {selectedRecipients.length > 0 ? getInitials(selectedRecipients[0]) : getInitials('You')}
                        </div>
                        <div className="flex-1">
                            {/* Recipient Selection for Comments */}
                            {commentTab === 'comment' && (
                                <div className="mb-3">
                                    <Label className="text-sm font-medium text-foreground mb-2 block">Comment from (first selected) to others:</Label>
                                    {getAvailableRecipients().length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {getAvailableRecipients().map((recipient) => (
                                                <div
                                                    key={recipient.id}
                                                    className={`flex items-center gap-2 px-3 py-1 rounded-full border cursor-pointer transition-colors ${
                                                        selectedRecipients.includes(recipient.name)
                                                            ? 'bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300'
                                                            : 'bg-muted border-border text-foreground hover:bg-accent'
                                                    }`}
                                                    onClick={() => {
                                                        if (selectedRecipients.includes(recipient.name)) {
                                                            setSelectedRecipients(prev => prev.filter(name => name !== recipient.name));
                                                        } else {
                                                            setSelectedRecipients(prev => [...prev, recipient.name]);
                                                        }
                                                    }}
                                                >
                                                    <div className={`w-2 h-2 rounded-full ${
                                                        recipient.type === 'client' ? 'bg-green-500' : 'bg-blue-500'
                                                    }`} />
                                                    <span className="text-sm font-medium">{recipient.name}</span>
                                                    <span className="text-xs text-muted-foreground capitalize">({recipient.type})</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                                            No recipients available. Please ensure the project has a client and team members assigned to tasks.
                                        </div>
                                    )}
                                    {selectedRecipients.length === 0 && getAvailableRecipients().length > 0 && (
                                        <p className="text-xs text-muted-foreground mt-1">Please select at least one recipient</p>
                                    )}
                                </div>
                            )}
                            
                            {commentTab === 'comment' ? (
                                <Textarea
                                    placeholder={replyToActivity ? `Reply to ${replyToActivity.user}...` : "Add a comment..."}
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    className="min-h-[80px] resize-none border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                />
                            ) : (
                                <div className="space-y-2">
                                    {/* Email Recipient Selection */}
                                    <div>
                                        <Label className="text-sm font-medium text-foreground mb-2 block">Send to:</Label>
                                        {getAvailableRecipients().length > 0 ? (
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {getAvailableRecipients().map((recipient) => (
                                                    <div
                                                        key={recipient.id}
                                                        className={`flex items-center gap-2 px-3 py-1 rounded-full border cursor-pointer transition-colors ${
                                                            emailData.to === recipient.email
                                                                ? 'bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300'
                                                                : 'bg-muted border-border text-foreground hover:bg-accent'
                                                        }`}
                                                        onClick={() => {
                                                            setEmailData({...emailData, to: recipient.email});
                                                        }}
                                                    >
                                                        <div className={`w-2 h-2 rounded-full ${
                                                            recipient.type === 'client' ? 'bg-green-500' : 'bg-blue-500'
                                                        }`} />
                                                        <span className="text-sm">{recipient.name}</span>
                                                        <span className="text-xs text-muted-foreground">({recipient.type})</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-muted-foreground p-3 bg-muted rounded-lg mb-2">
                                                No recipients available. Please ensure the project has a client and team members assigned to tasks.
                                            </div>
                                        )}
                                    <input
                                        className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            placeholder="Or enter email manually"
                                        type="email"
                                        value={emailData.to}
                                        onChange={(e) => setEmailData({...emailData, to: e.target.value})}
                                    />
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            placeholder="CC"
                                            type="email"
                                            value={emailData.cc}
                                            onChange={(e) => setEmailData({...emailData, cc: e.target.value})}
                                        />
                                        <input
                                            className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                            placeholder="BCC"
                                            type="email"
                                            value={emailData.bcc}
                                            onChange={(e) => setEmailData({...emailData, bcc: e.target.value})}
                                        />
                                    </div>
                                    <input
                                        className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                        placeholder="Subject"
                                        type="text"
                                        value={emailData.subject}
                                        onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
                                    />
                                    <Textarea
                                        className="min-h-[80px] resize-none border border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                        placeholder="Email body..."
                                        value={emailData.body}
                                        onChange={(e) => setEmailData({...emailData, body: e.target.value})}
                                        onKeyPress={handleKeyPress}
                                    />
                                </div>
                            )}
                            
                            {/* Attachments Preview */}
                            {attachments.length > 0 && (
                                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div className="text-sm font-medium text-foreground mb-2">Attachments:</div>
                                    <div className="flex flex-wrap gap-2">
                                        {attachments.map((attachment, index) => (
                                            <div key={index} className="flex items-center gap-2 p-2 bg-white dark:bg-gray-700 rounded border">
                                                <File className="h-4 w-4 text-blue-500" />
                                                <span className="text-sm text-foreground">{attachment.original_name}</span>
                                                <button
                                                    onClick={() => removeAttachment(index)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Emoji Preview */}
                            {selectedEmojis.length > 0 && (
                                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div className="text-sm font-medium text-foreground mb-2">Emojis:</div>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedEmojis.map((emoji, index) => (
                                            <div key={index} className="flex items-center gap-2 p-2 bg-white dark:bg-gray-700 rounded border">
                                                <span className="text-lg">{emoji}</span>
                                                <button
                                                    onClick={() => removeEmoji(index)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                handleFileUpload(e.target.files[0]);
                                            }
                                        }}
                                        accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx,.txt"
                                    />
                                    <label htmlFor="file-upload" className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer">
                                        <Paperclip className="h-4 w-4" />
                                    </label>
                                    <input
                                        type="file"
                                        id="image-upload"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                handleFileUpload(e.target.files[0]);
                                            }
                                        }}
                                        accept="image/*"
                                    />
                                    <label htmlFor="image-upload" className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer">
                                        <Image className="h-4 w-4" />
                                    </label>
                                    <button 
                                        className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                    >
                                        <Smile className="h-4 w-4" />
                                    </button>
                                </div>
                                
                                {/* Emoji Picker */}
                                {showEmojiPicker && (
                                    <div className="absolute bottom-16 left-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 z-10">
                                        <div className="grid grid-cols-8 gap-1">
                                            {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'].map((emoji) => (
                                                <button
                                                    key={emoji}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-lg"
                                                    onClick={() => handleEmojiSelect(emoji)}
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                <div className="flex items-center gap-2">
                                    {(replyToActivity || newComment.trim() || emailData.body.trim()) && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setReplyToActivity(null);
                                                setNewComment('');
                                                setEmailData({ to: '', cc: '', bcc: '', subject: '', body: '' });
                                            }}
                                            className="h-8"
                                        >
                                            Cancel
                                        </Button>
                                    )}
                                    <Button
                                        size="sm"
                                        onClick={commentTab === 'comment' ? handleSubmitComment : handleSubmitEmail}
                                        disabled={
                                            isSubmitting || 
                                            (commentTab === 'comment' ? ((!newComment.trim() && selectedEmojis.length === 0) || selectedRecipients.length === 0) : (!emailData.body.trim() || !emailData.to.trim()))
                                        }
                                        className="h-8 bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20"
                                    >
                                        <SendHorizontal className="mr-1 h-3 w-3" />
                                        {isSubmitting ? 'Sending...' : 'Send'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
      </CardContent>
    </Card>
  );
};

const generateBreadcrumbs = (project: Project): BreadcrumbItem[] => {
    return [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Projects',
            href: '/project',
        },
        {
            title: project.title,
            href: `/project/${project.id}`,
        },
    ];
};

// Helper to map status to label
function statusLabel(status?: string) {
    if (!status) return '';
    const s = status.toLowerCase();
    if (s.includes('progress')) return 'In Progress';
    if (s.includes('complete') || s === 'win') return 'Complete';
    if (s === 'to do' || s === 'unqualified' || s === 'unqualified') return 'To Do';
    return status;
}

// Helper to map status to badge color
function statusColorClass(status?: string) {
    if (!status) return '';
    const s = status.toLowerCase();
    if (s === 'open project/lead') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
    if (s === 'active/in progress') return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
    if (s === 'complete') return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    if (s === 'archive') return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    if (s.includes('progress')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
    if (s.includes('complete') || s === 'win') return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    if (s === 'to do' || s === 'unqualified') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
    return 'bg-muted text-foreground';
}

// Group by logic for files
function getGroupedFiles(files: any[], groupBy: string) {
  if (groupBy === 'folder') {
    const groups: { [key: string]: any[] } = {};
    files.forEach(file => {
      if (!groups[file.folder]) groups[file.folder] = [];
      groups[file.folder].push(file);
    });
    return groups;
  }
  if (groupBy === 'tasks') {
    const groups: { [key: string]: any[] } = {};
    files.forEach(file => {
      if (!groups[file.tasks]) groups[file.tasks] = [];
      groups[file.tasks].push(file);
    });
    return groups;
  }
  return { 'All Files': files };
}

type TaskSortColumn = 'title' | 'status' | 'assignee';
interface TaskSortState {
  column: TaskSortColumn;
  direction: 'asc' | 'desc';
}

const STATUS_COLORS: Record<string, string> = {
    'To Do': 'bg-gray-400',
    'In Progress': 'bg-blue-500',
    'Review': 'bg-amber-500',
    'Completed': 'bg-green-500',
    'Archived': 'bg-gray-500',
};



// ClickUp-style Task Filter Modal Content
const TaskFilterModalContent = ({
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
        { value: 'status', label: 'Status' },
        { value: 'assignee', label: 'Assignee' },
        { value: 'startDate', label: 'Start Date' },
        { value: 'dueDate', label: 'Due Date' }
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

// Task Filter Value Input Component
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

    // Get unique values for the selected field
    const getFieldValues = () => {
        const values = new Set<string>();
        tasks.forEach(task => {
            const fieldValue = (task as any)[field];
            if (fieldValue !== undefined && fieldValue !== null && fieldValue !== '') {
                values.add(fieldValue.toString());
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
        setSearchValue('');
        setShowDropdown(false);
    };

    return (
        <div className="relative flex-1">
            <Input
                placeholder="Enter value or search..."
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setSearchValue(e.target.value);
                    setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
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

export default function ProjectDashboard({ projectId }: { projectId?: number }) {
    const [selectedProject, setSelectedProject] = useState<Project | null>(mockProjects[0]);
    const [dynamicProject, setDynamicProject] = useState<Project | null>(null);
    const [dynamicLoading, setDynamicLoading] = useState(false);

    // Add Task Modal State
    const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [isLoadingTeamMembers, setIsLoadingTeamMembers] = useState(false);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'To Do',
        assignee: 'unassigned',
        startDate: '',
        dueDate: '',
        projectId: projectId || 1
    });

    // Task Edit/Delete State
    const [isEditTaskModalOpen, setIsEditTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
    const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<ProjectTask | null>(null);
    const [isDeletingTask, setIsDeletingTask] = useState(false);

    // Task filtering state
    const [taskSearch, setTaskSearch] = useState('');
    const [taskStatusFilter, setTaskStatusFilter] = useState('');
    const [isTaskFilterModalOpen, setIsTaskFilterModalOpen] = useState(false);
    const [taskFilterCriteria, setTaskFilterCriteria] = useState({
        search: '',
        status: '',
        assignee: '',
    });

    // ClickUp-style task filter state
    const [taskActiveFilters, setTaskActiveFilters] = useState<Array<{
        id: string;
        field: string;
        operator: string;
        value: string;
    }>>([]);
    const [isTaskClickUpFilterOpen, setIsTaskClickUpFilterOpen] = useState(false);

    // File upload state
    const [fileUploadModalOpen, setFileUploadModalOpen] = useState(false);
    const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([]);
    const [projectFolders, setProjectFolders] = useState<ProjectFolder[]>([]);
    const [fileSearchTerm, setFileSearchTerm] = useState('');
    const [fileSortBy, setFileSortBy] = useState('date-desc');
    const [fileGroupBy, setFileGroupBy] = useState('none');
    const [collapsedFileGroups, setCollapsedFileGroups] = useState(new Set<string>());
    const [isLoadingFiles, setIsLoadingFiles] = useState(false);
    
    // File action modals state
    const [fileEditModalOpen, setFileEditModalOpen] = useState(false);
    const [filePreviewModalOpen, setFilePreviewModalOpen] = useState(false);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<ProjectFile | null>(null);
    const [fileToDelete, setFileToDelete] = useState<string | null>(null);
    const [isDeletingFile, setIsDeletingFile] = useState(false);
    
    // Folder action modals state
    const [folderEditModalOpen, setFolderEditModalOpen] = useState(false);
    const [folderDeleteConfirmationOpen, setFolderDeleteConfirmationOpen] = useState(false);
    const [selectedFolder, setSelectedFolder] = useState<ProjectFolder | null>(null);
    const [folderToDelete, setFolderToDelete] = useState<number | null>(null);
    const [isDeletingFolder, setIsDeletingFolder] = useState(false);

    const breadcrumbs = selectedProject ? generateBreadcrumbs(selectedProject) : [];

    // Fetch dynamic project data when projectId is provided
    useEffect(() => {
        if (projectId) {
            fetchDynamicProject(projectId);
        }
    }, [projectId]);

    // Fetch team members when modal opens
    useEffect(() => {
        if (isAddTaskModalOpen) {
            fetchTeamMembers();
        }
    }, [isAddTaskModalOpen]);

    // Fetch project files and folders
    const fetchProjectFiles = async (projectId: number) => {
        setIsLoadingFiles(true);
        try {
            const response = await axios.get(`/api/projects/${projectId}/files`);
            if (response.data.success) {
                setProjectFiles(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching project files:', error);
        } finally {
            setIsLoadingFiles(false);
        }
    };

    const fetchProjectFolders = async (projectId: number) => {
        try {
            const response = await axios.get(`/api/projects/${projectId}/files/folders`);
            if (response.data.success) {
                setProjectFolders(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching project folders:', error);
        }
    };

    // Fetch files and folders when project changes
    useEffect(() => {
        if (selectedProject?.id) {
            fetchProjectFiles(selectedProject.id);
            fetchProjectFolders(selectedProject.id);
        }
    }, [selectedProject?.id]);

    const fetchDynamicProject = async (id: number) => {
        setDynamicLoading(true);
        try {
            const response = await axios.get(`/project/details/${id}`);
            if (response.data.success) {
                setDynamicProject(response.data.project);
                setSelectedProject(response.data.project);
                
                // Show success notification
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <div class="py-1"><svg class="h-6 w-6 text-green-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg></div>
                        <div>
                            <p class="font-bold">Dynamic Project Data Loaded!</p>
                            <p class="text-sm">Project data fetched from database successfully.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                console.error('Failed to fetch project:', response.data.message);
                // Fallback to mock data
                setSelectedProject(mockProjects[0]);
            }
        } catch (error) {
            console.error('Error fetching project:', error);
            // Fallback to mock data
            setSelectedProject(mockProjects[0]);
        } finally {
            setDynamicLoading(false);
        }
    };

    const fetchTeamMembers = async () => {
        setIsLoadingTeamMembers(true);
        try {
            // Try different possible endpoints for team members table
            const possibleEndpoints = [
                '/api/team-members',
                '/team-members', 
                '/api/team_members',
                '/team_members',
                '/api/users',
                '/users',
                '/api/assignees',
                '/assignees'
            ];
            let teamMembersData = null;
            
            for (const endpoint of possibleEndpoints) {
                try {
                    const response = await axios.get(endpoint);
                    if (response.data && (response.data.success || Array.isArray(response.data))) {
                        // Try different possible data structures
                        teamMembersData = response.data.teamMembers || 
                                         response.data.team_members || 
                                         response.data.users || 
                                         response.data.assignees ||
                                         response.data.data ||
                                         response.data;
                        break;
                    }
                } catch (endpointError) {
                    // Continue to next endpoint
                    continue;
                }
            }
            
            if (teamMembersData && Array.isArray(teamMembersData)) {
                // Ensure the data has the correct structure
                const formattedTeamMembers = teamMembersData.map((member: any) => ({
                    id: member.id || member.user_id || member.team_member_id,
                    name: member.name || member.full_name || member.first_name + ' ' + member.last_name || member.username,
                    email: member.email || member.email_address
                })).filter(member => member.id && member.name); // Filter out invalid entries
                
                setTeamMembers(formattedTeamMembers);
            } else {
                // Fallback to mock team members
                setTeamMembers([
                    { id: 1, name: 'John Doe', email: 'john@example.com' },
                    { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
                    { id: 3, name: 'Mike Johnson', email: 'mike@example.com' },
                    { id: 4, name: 'Sarah Wilson', email: 'sarah@example.com' }
                ]);
            }
        } catch (error) {
            console.error('Error fetching team members:', error);
            // Fallback to mock team members
            setTeamMembers([
                { id: 1, name: 'John Doe', email: 'john@example.com' },
                { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
                { id: 3, name: 'Mike Johnson', email: 'mike@example.com' },
                { id: 4, name: 'Sarah Wilson', email: 'sarah@example.com' }
            ]);
        } finally {
            setIsLoadingTeamMembers(false);
        }
    };

    // Filter tasks based on search and status
    const filteredTasks = (selectedProject?.tasks && Array.isArray(selectedProject.tasks) ? selectedProject.tasks.filter((task) => {
        const matchesSearch = taskSearch === '' ||
            task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
            (task.assignee && task.assignee.toLowerCase().includes(taskSearch.toLowerCase()));

        const matchesStatus = taskStatusFilter === '' || taskStatusFilter === 'all' ||
            task.status.toLowerCase() === taskStatusFilter.toLowerCase();

        const matchesClickUpFilters = taskActiveFilters.every(filter => {
            const fieldValue = (task as any)[filter.field];
            const filterValue = filter.value.toLowerCase();

            switch (filter.operator) {
                case 'is':
                    return fieldValue?.toString().toLowerCase() === filterValue;
                case 'is not':
                    return fieldValue?.toString().toLowerCase() !== filterValue;
                case 'contains':
                    return fieldValue?.toString().toLowerCase().includes(filterValue);
                case 'does not contain':
                    return !fieldValue?.toString().toLowerCase().includes(filterValue);
                case 'is empty':
                    return !fieldValue || fieldValue === '';
                case 'is not empty':
                    return fieldValue && fieldValue !== '';
                case 'greater than':
                    return fieldValue > filterValue;
                case 'less than':
                    return fieldValue < filterValue;
                default:
                    return true;
            }
        });

        return matchesSearch && matchesStatus && matchesClickUpFilters;
    }) : []) || [];

    // Filter modal handlers
    const handleApplyTaskFilters = () => {
        setTaskSearch(taskFilterCriteria.search);
        setTaskStatusFilter(taskFilterCriteria.status);
        setIsTaskFilterModalOpen(false);
    };

    const handleResetTaskFilters = () => {
        setTaskFilterCriteria({
            search: '',
            status: '',
            assignee: '',
        });
        setTaskSearch('');
        setTaskStatusFilter('');
    };

    // File operation handlers
    const handleFilesUploaded = (newFiles: ProjectFile[]) => {
        setProjectFiles(prev => [...prev, ...newFiles]);
    };

    const handleFolderCreated = (newFolder: ProjectFolder) => {
        setProjectFolders(prev => [...prev, newFolder]);
    };

    const handleFileDelete = async (fileId: string) => {
        if (!selectedProject?.id) return;
        
        try {
            const response = await axios.delete(`/api/projects/${selectedProject.id}/files/${fileId}`);
            if (response.data.success) {
                setProjectFiles(prev => prev.filter(file => file.id !== fileId));
                
                // Show success message
                const notification = document.createElement('div');
                notification.className = 'fixed bottom-4 right-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md z-50';
                notification.innerHTML = `
                    <div class="flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                        </svg>
                        <span class="font-medium">File deleted successfully!</span>
                    </div>
                `;
                document.body.appendChild(notification);
                
                // Remove notification after 3 seconds and refresh page
                setTimeout(() => {
                    notification.remove();
                    window.location.reload();
                }, 3000);
            }
        } catch (error) {
            console.error('Error deleting file:', error);
            alert('Failed to delete file. Please try again.');
        }
    };

    const handleFileDownload = async (fileId: string, fileName: string) => {
        if (!selectedProject?.id) return;
        
        try {
            const response = await axios.get(`/api/projects/${selectedProject.id}/files/${fileId}/download`, {
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading file:', error);
            alert('Failed to download file. Please try again.');
        }
    };

    // File action handlers
    const handleFileView = (file: ProjectFile) => {
        setSelectedFile(file);
        setFilePreviewModalOpen(true);
    };

    const handleFileEdit = (file: ProjectFile) => {
        setSelectedFile(file);
        setFileEditModalOpen(true);
    };

    const handleFileDeleteClick = (fileId: string) => {
        const file = projectFiles.find(f => f.id === fileId);
        setSelectedFile(file || null);
        setFileToDelete(fileId);
        setDeleteConfirmationOpen(true);
    };

    const handleFileDeleteConfirm = async () => {
        if (!fileToDelete || !selectedProject?.id) return;
        
        setIsDeletingFile(true);
        try {
            await handleFileDelete(fileToDelete);
            setDeleteConfirmationOpen(false);
            setFileToDelete(null);
        } catch (error) {
            console.error('Error deleting file:', error);
        } finally {
            setIsDeletingFile(false);
        }
    };

    const handleFileUpdated = (updatedFile: ProjectFile) => {
        setProjectFiles(prev => prev.map(file => 
            file.id === updatedFile.id ? updatedFile : file
        ));
        setFileEditModalOpen(false);
        setSelectedFile(null);
    };

    // Folder action handlers
    const handleFolderEdit = (folder: ProjectFolder) => {
        setSelectedFolder(folder);
        setFolderEditModalOpen(true);
    };

    // Delete folder with all its files
    const deleteFolderWithFiles = async (folderId: number) => {
        if (!selectedProject?.id) {
            alert('No project selected');
            return;
        }

        console.log('Starting delete process for folder with files, folder ID:', folderId);
        
        try {
            // First, get all files in the folder
            const filesInFolder = projectFiles.filter(file => file.folder_id === folderId);
            console.log('Files to delete:', filesInFolder);

            // Delete each file
            for (const file of filesInFolder) {
                console.log('Deleting file:', file.original_name);
                const fileResponse = await fetch(`/api/projects/${selectedProject.id}/files/${file.id}`, {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    },
                });

                if (!fileResponse.ok) {
                    const errorResult = await fileResponse.json();
                    throw new Error(`Failed to delete file ${file.original_name}: ${errorResult.message}`);
                }
            }

            // Now delete the folder
            console.log('All files deleted, now deleting folder...');
            const folderResponse = await fetch(`/api/projects/${selectedProject.id}/files/folders/${folderId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                },
            });

            const result = await folderResponse.json();
            console.log('Folder delete response:', result);

            if (folderResponse.ok && result.success) {
                // Remove folder and files from state
                setProjectFolders(prev => prev.filter(folder => folder.id !== folderId));
                setProjectFiles(prev => prev.filter(file => file.folder_id !== folderId));
                alert(`Successfully deleted folder and ${filesInFolder.length} file(s)!`);
            } else {
                alert(`Error: ${result.message || 'Failed to delete folder'}`);
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert(`Failed to delete folder: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    // Simple delete folder function (for empty folders)
    const deleteFolder = async (folderId: number) => {
        if (!selectedProject?.id) {
            alert('No project selected');
            return;
        }

        console.log('Starting delete process for empty folder ID:', folderId);
        
        try {
            const response = await fetch(`/api/projects/${selectedProject.id}/files/folders/${folderId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            console.log('Delete response status:', response.status);
            const result = await response.json();
            console.log('Delete response:', result);

            if (response.ok && result.success) {
                // Remove folder from state
                setProjectFolders(prev => prev.filter(folder => folder.id !== folderId));
                alert('Folder deleted successfully!');
            } else {
                alert(`Error: ${result.message || 'Failed to delete folder'}`);
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('Failed to delete folder. Please try again.');
        }
    };

    const handleFolderDeleteClick = (folderId: number) => {
        console.log('Delete button clicked for folder ID:', folderId);
        const folder = projectFolders.find(f => f.id === folderId);
        console.log('Found folder:', folder);
        setSelectedFolder(folder || null);
        setFolderToDelete(folderId);
        setFolderDeleteConfirmationOpen(true);
    };

    const handleFolderDeleteConfirm = async () => {
        if (!folderToDelete || !selectedProject?.id) return;
        
        setIsDeletingFolder(true);
        try {
            const response = await fetch(`/api/projects/${selectedProject.id}/files/folders/${folderToDelete}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                },
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setProjectFolders(prev => prev.filter(folder => folder.id !== folderToDelete));
                setFolderDeleteConfirmationOpen(false);
                setFolderToDelete(null);
                setSelectedFolder(null);
            } else {
                throw new Error(result.message || 'Delete failed');
            }
        } catch (error) {
            console.error('Folder delete error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to delete folder';
            
            // Show a more user-friendly error message
            if (errorMessage.includes('contains') && errorMessage.includes('file')) {
                alert(`Cannot delete folder: ${errorMessage}\n\nPlease move or delete all files in the folder first.`);
            } else if (errorMessage.includes('contains') && errorMessage.includes('subfolder')) {
                alert(`Cannot delete folder: ${errorMessage}\n\nPlease delete all subfolders first.`);
            } else {
                alert(`Error: ${errorMessage}`);
            }
        } finally {
            setIsDeletingFolder(false);
        }
    };

    const handleFolderUpdated = (updatedFolder: ProjectFolder) => {
        setProjectFolders(prev => prev.map(folder => 
            folder.id === updatedFolder.id ? updatedFolder : folder
        ));
        setFolderEditModalOpen(false);
        setSelectedFolder(null);
    };

    const [taskSort, setTaskSort] = useState<TaskSortState>({ column: 'title', direction: 'asc' });

    const sortedTasks = [...filteredTasks].sort((a: any, b: any) => {
      const col = taskSort.column;
      let aVal = a[col] || '';
      let bVal = b[col] || '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return taskSort.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return taskSort.direction === 'asc' ? 1 : -1;
      return 0;
    });

    // File helper functions
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (extension: string): string => {
        const iconMap: { [key: string]: string } = {
            'pdf': '📄',
            'doc': '📝',
            'docx': '📝',
            'xls': '📊',
            'xlsx': '📊',
            'ppt': '📽️',
            'pptx': '📽️',
            'jpg': '🖼️',
            'jpeg': '🖼️',
            'png': '🖼️',
            'gif': '🖼️',
            'zip': '📦',
            'rar': '📦',
            'txt': '📄',
            'csv': '📊',
        };
        return iconMap[extension.toLowerCase()] || '📄';
    };

    // Filter and sort files
    const filteredFiles = useMemo(() => {
        let filtered = projectFiles;

        // Search filter
        if (fileSearchTerm) {
            filtered = filtered.filter(file =>
                file.original_name.toLowerCase().includes(fileSearchTerm.toLowerCase()) ||
                file.description?.toLowerCase().includes(fileSearchTerm.toLowerCase())
            );
        }

        // Sort files
        filtered.sort((a, b) => {
            switch (fileSortBy) {
                case 'name-asc':
                    return a.original_name.localeCompare(b.original_name);
                case 'name-desc':
                    return b.original_name.localeCompare(a.original_name);
                case 'date-asc':
                    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                case 'date-desc':
                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                case 'size-asc':
                    return a.file_size - b.file_size;
                case 'size-desc':
                    return b.file_size - a.file_size;
                default:
                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            }
        });

        return filtered;
    }, [projectFiles, fileSearchTerm, fileSortBy]);

    // Group files
    const groupedFiles = useMemo(() => {
        if (fileGroupBy === 'none') {
            return { 'All Files': filteredFiles };
        }

        const groups: { [key: string]: ProjectFile[] } = {};
        
        filteredFiles.forEach(file => {
            let groupKey = '';
            
            switch (fileGroupBy) {
                case 'folder':
                    groupKey = file.folder?.name || 'No Folder';
                    break;
                case 'category':
                    groupKey = file.file_category || 'Other';
                    break;
                case 'type':
                    groupKey = file.file_extension.toUpperCase() || 'Unknown';
                    break;
                default:
                    groupKey = 'All Files';
            }
            
            if (!groups[groupKey]) {
                groups[groupKey] = [];
            }
            groups[groupKey].push(file);
        });

        return groups;
    }, [filteredFiles, fileGroupBy]);

    const toggleFileGroup = (groupName: string) => {
        const newSet = new Set(collapsedFileGroups);
        if (newSet.has(groupName)) {
            newSet.delete(groupName);
        } else {
            newSet.add(groupName);
        }
        setCollapsedFileGroups(newSet);
    };

    const expandAllFileGroups = () => setCollapsedFileGroups(new Set());
    const collapseAllFileGroups = () => setCollapsedFileGroups(new Set(Object.keys(groupedFiles)));

    const handleTaskSort = (column: TaskSortColumn) => {
      setTaskSort(prev => {
        if (prev.column === column) {
          return { column, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
        }
        return { column, direction: 'asc' };
      });
    };

    // Add Task Modal Handlers
    const handleAddTaskClick = () => {
        setNewTask({
            title: '',
            description: '',
            priority: 'Medium',
            status: 'To Do',
            assignee: 'unassigned',
            startDate: '',
            dueDate: '',
            projectId: selectedProject?.id || projectId || 1
        });
        setIsAddTaskModalOpen(true);
    };

    const handleTaskInputChange = (field: string, value: string) => {
        setNewTask(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCreateTask = async () => {
        if (!newTask.title.trim()) {
            alert('Please enter a task title');
            return;
        }

        try {
            // Map frontend status to backend status
            const statusMapping: { [key: string]: string } = {
                'To Do': 'Open Tasks',
                'In Progress': 'Active Tasks',
                'Review': 'Active Tasks',
                'Completed': 'Completed Tasks',
                'Archived': 'Archive Tasks'
            };

            const taskData = {
                title: newTask.title,
                description: newTask.description,
                priority: newTask.priority,
                status: statusMapping[newTask.status] || 'Open Tasks',
                start_date: newTask.startDate || new Date().toISOString().split('T')[0], // Required field
                due_date: newTask.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Required field
                project_id: newTask.projectId,
                team_member_id: newTask.assignee === 'unassigned' ? null : 
                    teamMembers.find(member => member.name === newTask.assignee)?.id || null
            };

            // Create task using the working API endpoint
            const response = await axios.post('/api/tasks', taskData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Add the new task to the current project's tasks
                const createdTask = response.data.data || response.data.task;
                const newTaskData = {
                    id: createdTask.id,
                    title: createdTask.title || newTask.title,
                    description: createdTask.description || newTask.description,
                    priority: createdTask.priority || newTask.priority,
                    status: statusMapping[newTask.status] || 'Open Tasks', // Use backend status for Kanban
                    assignee: newTask.assignee === 'unassigned' ? '' : newTask.assignee,
                    startDate: createdTask.start_date || newTask.startDate,
                    dueDate: createdTask.due_date || newTask.dueDate
                };

                if (selectedProject) {
                    const currentTasks = Array.isArray(selectedProject.tasks) ? selectedProject.tasks : [];
                    const updatedProject = {
                        ...selectedProject,
                        tasks: [...currentTasks, newTaskData]
                    };
                    setSelectedProject(updatedProject);
                }

                // Close modal and reset form
                setIsAddTaskModalOpen(false);
                setNewTask({
                    title: '',
                    description: '',
                    priority: 'Medium',
                    status: 'To Do',
                    assignee: 'unassigned',
                    startDate: '',
                    dueDate: '',
                    projectId: selectedProject?.id || projectId || 1
                });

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
                            <p class="text-sm">Task "${newTask.title}" has been added to the project.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            } else {
                throw new Error(response.data.message || 'Failed to create task');
            }
        } catch (error) {
            console.error('Error creating task:', error);
            
            // Fallback: Create task locally if API fails
            const fallbackTaskData = {
                id: Date.now(), // Generate temporary ID
                title: newTask.title,
                description: newTask.description,
                priority: newTask.priority,
                status: newTask.status,
                assignee: newTask.assignee === 'unassigned' ? '' : newTask.assignee,
                startDate: newTask.startDate,
                dueDate: newTask.dueDate
            };

            if (selectedProject) {
                const currentTasks = Array.isArray(selectedProject.tasks) ? selectedProject.tasks : [];
                const updatedProject = {
                    ...selectedProject,
                    tasks: [...currentTasks, fallbackTaskData]
                };
                setSelectedProject(updatedProject);
            }

            // Close modal and reset form
            setIsAddTaskModalOpen(false);
            setNewTask({
                title: '',
                description: '',
                priority: 'Medium',
                status: 'To Do',
                assignee: 'unassigned',
                startDate: '',
                dueDate: '',
                projectId: selectedProject?.id || projectId || 1
            });

            // Show warning notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded shadow-md z-50';
            notification.innerHTML = `
                <div class="flex items-center">
                    <div class="py-1"><svg class="h-6 w-6 text-yellow-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg></div>
                    <div>
                        <p class="font-bold">Task Created Locally!</p>
                        <p class="text-sm">Task "${newTask.title}" was added locally. Please check your backend API endpoints.</p>
                    </div>
                </div>
            `;
            document.body.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 5000);
        }
    };

    // Task Edit Functions
    const handleEditTask = (task: ProjectTask) => {
        setEditingTask(task);
        setIsEditTaskModalOpen(true);
    };

    const handleUpdateTask = async () => {
        if (!editingTask || !selectedProject) return;

        try {
            // Map frontend status to backend status
            const statusMapping: { [key: string]: string } = {
                'To Do': 'Open Tasks',
                'In Progress': 'Active Tasks',
                'Review': 'Active Tasks',
                'Completed': 'Completed Tasks',
                'Archived': 'Archive Tasks'
            };

            const taskData = {
                title: editingTask.title,
                description: editingTask.description,
                priority: editingTask.priority,
                status: statusMapping[editingTask.status] || 'Open Tasks',
                start_date: editingTask.startDate || new Date().toISOString().split('T')[0],
                due_date: editingTask.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                project_id: selectedProject.id,
                team_member_id: editingTask.assignee === 'unassigned' ? null : 
                    teamMembers.find(member => member.name === editingTask.assignee)?.id || null
            };

            const response = await axios.put(`/api/tasks/${editingTask.id}`, taskData, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Update the task in the project
                const updatedTasks = selectedProject.tasks.map(task => 
                    task.id === editingTask.id ? editingTask : task
                );
                setSelectedProject({
                    ...selectedProject,
                    tasks: updatedTasks
                });

                setIsEditTaskModalOpen(false);
                setEditingTask(null);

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
                            <p class="text-sm">Task "${editingTask.title}" has been updated.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            }
        } catch (error) {
            console.error('Error updating task:', error);
            alert('Failed to update task. Please try again.');
        }
    };

    // Task Delete Functions
    const handleDeleteTask = (task: ProjectTask) => {
        setTaskToDelete(task);
        setIsDeleteTaskModalOpen(true);
    };

    const handleDeleteTaskConfirm = async () => {
        if (!taskToDelete || !selectedProject) return;

        setIsDeletingTask(true);
        try {
            const response = await axios.delete(`/api/tasks/${taskToDelete.id}`, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                }
            });

            if (response.data.success) {
                // Remove the task from the project
                const updatedTasks = selectedProject.tasks.filter(task => task.id !== taskToDelete.id);
                setSelectedProject({
                    ...selectedProject,
                    tasks: updatedTasks
                });

                setIsDeleteTaskModalOpen(false);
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
                            <p class="text-sm">Task "${taskToDelete.title}" has been removed from the project.</p>
                        </div>
                    </div>
                `;
                document.body.appendChild(notification);
                setTimeout(() => {
                    notification.remove();
                }, 3000);
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            alert('Failed to delete task. Please try again.');
        } finally {
            setIsDeletingTask(false);
        }
    };

    // Add state for task view tabs
    const [taskViewTab, setTaskViewTab] = useState('list');

    if (!selectedProject) return null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full min-h-screen flex-1 flex-col gap-4 rounded-xl bg-background p-4 sm:p-6">
                {/* Loading State for Dynamic Data */}
                {dynamicLoading && projectId && (
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-muted-foreground">Loading project data...</p>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-foreground">{selectedProject?.title}</h1>
                        {selectedProject && (
                            <Badge variant="outline" className={statusColorClass(selectedProject.stage)}>
                                {selectedProject.stage}
                            </Badge>
                        )}
                        {dynamicProject && projectId && (
                            <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                                {/* Dynamic Data */}
                            </Badge>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            className="border-border bg-background text-foreground hover:bg-accent"
                            onClick={() => setFileUploadModalOpen(true)}
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload File
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddTaskClick}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Task
                        </Button>
                    </div>
                </div>

                                {/* Client details below header */}
                {selectedProject && (
                  <div className="flex flex-col gap-2 mb-6">
                    <div className="text-lg font-semibold text-foreground">
                      <span className="text-muted-foreground">Client: </span>
                      {selectedProject.client.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <span className="text-muted-foreground">Address: </span>
                      {selectedProject.client.address}
                    </div>
                  </div>
                )}

                {/* Main content tabs */}
                <Tabs defaultValue="details" className="rounded-lg bg-card p-6 shadow-sm">
                    <TabsList className="mb-6">
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="tasks">Tasks</TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                        <TabsTrigger value="files">Files</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="space-y-6">
                        <ProjectDetails project={selectedProject} />
                    </TabsContent>

                    <TabsContent value="tasks" className="space-y-6">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Project Tasks</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Manage and track tasks for this project</p>
                            </div>
                        </div>

                        {/* Task View Tabs */}
                        <Tabs value={taskViewTab} onValueChange={setTaskViewTab} className="w-full">
                            <TabsList className="mb-4 grid w-full grid-cols-2 border border-border bg-card">
                                <TabsTrigger value="list" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                                    <LayoutList className="h-4" />
                                    List
                                </TabsTrigger>
                                <TabsTrigger value="kanban" className="data-[state=active]:bg-accent data-[state=active]:text-accent-foreground">
                                    <LayoutList className="h-4" />
                                    Kanban
                                </TabsTrigger>
                            </TabsList>

                            {/* List View */}
                            <TabsContent value="list">
                                {/* Filter Section */}
                                <div className="rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
                                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                            <div className="relative w-full sm:flex-1 lg:max-w-md">
                                                <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="Search tasks..."
                                                    value={taskSearch}
                                                    onChange={(e) => setTaskSearch(e.target.value)}
                                                    className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                                <Select value={taskStatusFilter} onValueChange={(value) => setTaskStatusFilter(value)}>
                                                    <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                        <SelectValue placeholder="Status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="all">All Statuses</SelectItem>
                                                        <SelectItem value="to do">To Do</SelectItem>
                                                        <SelectItem value="in progress">In Progress</SelectItem>
                                                        <SelectItem value="completed">Completed</SelectItem>
                                                        <SelectItem value="archived">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20">
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Column
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20"
                                                    onClick={() => setIsTaskClickUpFilterOpen(true)}
                                                >
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    Filter
                                                    {taskActiveFilters.length > 0 && (
                                                        <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                                                            {taskActiveFilters.length}
                                                        </Badge>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={handleAddTaskClick}
                                            className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                        >
                                            <Plus className="mr-2 h-5 w-5" /> Add Task
                                        </Button>
                                    </div>
                                </div>

                                {/* List Table */}
                                <div className="rounded-lg border border-border">
                                    <div className="grid grid-cols-4 gap-4 border-b border-border bg-muted p-4 font-medium text-foreground">
                                        <div className="cursor-pointer select-none flex items-center gap-1" onClick={() => handleTaskSort('title')}>
                                          Task
                                          {taskSort.column === 'title' && (taskSort.direction === 'asc' ? '▲' : '▼')}
                                        </div>
                                        <div className="cursor-pointer select-none flex items-center gap-1" onClick={() => handleTaskSort('status')}>
                                          Status
                                          {taskSort.column === 'status' && (taskSort.direction === 'asc' ? '▲' : '▼')}
                                        </div>
                                        <div className="cursor-pointer select-none flex items-center gap-1" onClick={() => handleTaskSort('assignee')}>
                                          Assignee
                                          {taskSort.column === 'assignee' && (taskSort.direction === 'asc' ? '▲' : '▼')}
                                        </div>
                                        <div>Actions</div>
                                    </div>
                                    <div className="divide-y divide-border">
                                        {sortedTasks.map((task) => (
                                            <div key={task.id} className="grid grid-cols-4 gap-4 p-4">
                                                <div className="text-sm font-medium text-foreground">{task.title}</div>
                                                <div>
                                                    <Badge
                                                        variant="outline"
                                              className={`$ {
                                                            task.status === 'Completed'
                                                                ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                                                                : task.status === 'In Progress'
                                                                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                                                                  : 'bg-muted text-foreground'
                                                        }`}
                                                    >
                                                        {task.status}
                                                    </Badge>
                                                </div>
                                                <div className="text-sm text-foreground">{task.assignee || 'Unassigned'}</div>
                                                <div className="flex items-center space-x-2">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 rounded-full p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                        onClick={() => handleEditTask(task)}
                                                        title="Edit Task"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        className="h-8 w-8 rounded-full p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        onClick={() => handleDeleteTask(task)}
                                                        title="Delete Task"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </TabsContent>



                            {/* Kanban View */}
                            <TabsContent value="kanban">
                                {/* Filter Section */}
                                <div className="rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
                                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                            <div className="relative w-full sm:flex-1 lg:max-w-md">
                                                <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="Search tasks..."
                                                    value={taskSearch}
                                                    onChange={(e) => setTaskSearch(e.target.value)}
                                                    className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                                <Select value={taskStatusFilter} onValueChange={(value) => setTaskStatusFilter(value)}>
                                                    <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                        <SelectValue placeholder="Status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="all">All Statuses</SelectItem>
                                                        <SelectItem value="to do">To Do</SelectItem>
                                                        <SelectItem value="in progress">In Progress</SelectItem>
                                                        <SelectItem value="completed">Completed</SelectItem>
                                                        <SelectItem value="archived">Archived</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Button variant="outline" className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20">
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Column
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20"
                                                    onClick={() => setIsTaskClickUpFilterOpen(true)}
                                                >
                                                    <Filter className="mr-2 h-4 w-4" />
                                                    Filter
                                                    {taskActiveFilters.length > 0 && (
                                                        <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                                                            {taskActiveFilters.length}
                                                        </Badge>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={handleAddTaskClick}
                                            className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                        >
                                            <Plus className="mr-2 h-5 w-5" /> Add Task
                                        </Button>
                                    </div>
                                </div>

                                {/* Kanban Board */}
                                <KanbanBoard 
                                    tasks={selectedProject.tasks && Array.isArray(selectedProject.tasks) ? selectedProject.tasks : []} 
                                    onTaskUpdate={(updatedTask) => {
                                        // Update the task in the selectedProject state
                                        if (selectedProject) {
                                            const currentTasks = Array.isArray(selectedProject.tasks) ? selectedProject.tasks : [];
                                            const updatedTasks = currentTasks.map(task =>
                                                task.id === updatedTask.id ? updatedTask : task
                                            );
                                            setSelectedProject({
                                                ...selectedProject,
                                                tasks: updatedTasks
                                            });
                                        }
                                    }}
                                />
                            </TabsContent>
                        </Tabs>
                    </TabsContent>

                    <TabsContent value="activity" className="space-y-6">
                        {selectedProject && <ActivityLog activities={mockActivities} project={selectedProject} />}
                    </TabsContent>

                    <TabsContent value="files" className="space-y-6">
                        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                            <div>
                                <h2 className="text-lg font-medium text-foreground dark:text-[rgb(43,127,255)]">Project Files</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Access and manage all project documents</p>
                            </div>
                        </div>

                        {/* Enhanced Filter Section */}
                        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:flex-1 lg:gap-6">
                                    <div className="relative w-full sm:flex-1 lg:max-w-md">
                                        <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            placeholder="Search files..."
                                            value={fileSearchTerm}
                                            onChange={(e) => setFileSearchTerm(e.target.value)}
                                            className="h-11 border-border bg-card pl-12 text-base placeholder:text-muted-foreground focus:border-blue-500 focus:ring-blue-500/20"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
                                        <Select value={fileSortBy} onValueChange={setFileSortBy}>
                                            <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                <SelectValue placeholder="Sort by" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="date-desc">Date (Newest)</SelectItem>
                                                <SelectItem value="date-asc">Date (Oldest)</SelectItem>
                                                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                                                <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                                                <SelectItem value="size-asc">Size (Smallest)</SelectItem>
                                                <SelectItem value="size-desc">Size (Largest)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select value={fileGroupBy} onValueChange={setFileGroupBy}>
                                            <SelectTrigger className="h-11 w-full border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20 sm:w-[160px]">
                                                <SelectValue placeholder="Group by" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">No Grouping</SelectItem>
                                                <SelectItem value="folder">Folder</SelectItem>
                                                <SelectItem value="category">Category</SelectItem>
                                                <SelectItem value="type">File Type</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {fileGroupBy !== 'none' && (
                                            <>
                                                <Button variant="outline" size="sm" onClick={expandAllFileGroups} className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20">Expand All</Button>
                                                <Button variant="outline" size="sm" onClick={collapseAllFileGroups} className="h-11 border-border bg-card text-base focus:border-blue-500 focus:ring-blue-500/20">Collapse All</Button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    onClick={() => setFileUploadModalOpen(true)}
                                    className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 sm:w-auto lg:ml-6"
                                >
                                    <Upload className="mr-2 h-5 w-5" /> Upload File
                                </Button>
                            </div>
                        </div>

                        {/* Folders Section */}
                        {projectFolders.length > 0 && (
                            <div className="rounded-lg border border-border bg-card">
                                <div className="border-b border-border bg-muted p-4">
                                    <h3 className="text-lg font-semibold text-foreground">Folders</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                                    {projectFolders.map((folder) => {
                                        const fileCount = projectFiles.filter(file => file.folder_id === folder.id).length;
                                        return (
                                            <div key={folder.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-blue-100 rounded-lg">
                                                        <File className="h-5 w-5 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-medium text-foreground">{folder.name}</h4>
                                                        {folder.description && (
                                                            <p className="text-sm text-muted-foreground truncate">{folder.description}</p>
                                                        )}
                                                        <p className="text-xs text-muted-foreground">
                                                            {fileCount} {fileCount === 1 ? 'file' : 'files'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 rounded-full p-0"
                                                        onClick={() => handleFolderEdit(folder)}
                                                        title="Edit Folder"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <button
                                                        className="h-8 w-8 rounded-full p-0 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 border border-red-200 hover:border-red-300"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            console.log('DELETE BUTTON CLICKED!', folder.name, folder.id, fileCount);
                                                            
                                                            if (fileCount > 0) {
                                                                const deleteFiles = window.confirm(
                                                                    `Folder "${folder.name}" contains ${fileCount} file(s).\n\n` +
                                                                    `Do you want to delete all files in this folder and then delete the folder?\n\n` +
                                                                    `This action cannot be undone!`
                                                                );
                                                                
                                                                if (deleteFiles) {
                                                                    deleteFolderWithFiles(folder.id);
                                                                }
                                                                return;
                                                            }
                                                            
                                                            // Simple confirmation for empty folder
                                                            const confirmDelete = window.confirm(`Are you sure you want to delete the folder "${folder.name}"?`);
                                                            if (confirmDelete) {
                                                                console.log('User confirmed delete for folder:', folder.id);
                                                                deleteFolder(folder.id);
                                                            }
                                                        }}
                                                        title="Delete Folder"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Files List */}
                        {isLoadingFiles ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                    <p className="text-muted-foreground">Loading files...</p>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-border overflow-x-auto">
                                {Object.entries(groupedFiles).map(([groupName, files]) => (
                                    <div key={groupName} className="mb-2">
                                        {fileGroupBy !== 'none' && (
                                            <div
                                                className="flex items-center justify-between cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                                                onClick={() => toggleFileGroup(groupName)}
                                            >
                                                <div className="flex items-center gap-2">
                                                    {collapsedFileGroups.has(groupName) ? (
                                                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                    ) : (
                                                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                    )}
                                                    <h3 className="text-lg font-semibold text-foreground">{groupName}</h3>
                                                </div>
                                                <Badge variant="secondary" className="text-sm">{files.length} {files.length === 1 ? 'file' : 'files'}</Badge>
                                            </div>
                                        )}
                                        {!collapsedFileGroups.has(groupName) && (
                                            <>
                                                <div className="grid grid-cols-6 gap-4 border-b border-border bg-muted p-4 font-medium text-foreground text-sm">
                                                    <div>Name</div>
                                                    <div>Size</div>
                                                    <div>Date</div>
                                                    <div>Folder</div>
                                                    <div>Category</div>
                                                    <div>Actions</div>
                                                </div>
                                                <div className="divide-y divide-border">
                                                    {files.map((file) => (
                                                        <div key={file.id} className="grid grid-cols-6 gap-4 p-4 items-center hover:bg-muted/30 transition-colors">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-lg">{getFileIcon(file.file_extension)}</span>
                                                                <div>
                                                                    <div className="text-sm font-medium text-foreground truncate" title={file.original_name}>
                                                                        {file.original_name}
                                                                    </div>
                                                                    {file.description && (
                                                                        <div className="text-xs text-muted-foreground truncate" title={file.description}>
                                                                            {file.description}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {formatFileSize(file.file_size)}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {format(new Date(file.created_at), 'MMM dd, yyyy')}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {file.folder?.name || 'No Folder'}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {file.file_category}
                                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 rounded-full p-0"
                                                    onClick={() => handleFileView(file)}
                                                    title="View"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 rounded-full p-0"
                                                    onClick={() => handleFileDownload(file.id, file.original_name)}
                                                    title="Download"
                                                >
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 rounded-full p-0"
                                                    onClick={() => handleFileEdit(file)}
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 rounded-full p-0 text-red-500 hover:text-red-700"
                                                    onClick={() => handleFileDeleteClick(file.id)}
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                                
                                {Object.keys(groupedFiles).length === 0 && (
                                    <div className="text-center py-12">
                                        <File className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-foreground mb-2">No files found</h3>
                                        <p className="text-muted-foreground mb-4">
                                            {fileSearchTerm ? 'No files match your search criteria.' : 'Upload your first file to get started.'}
                                        </p>
                                        {!fileSearchTerm && (
                                            <Button
                                                onClick={() => setFileUploadModalOpen(true)}
                                                className="bg-blue-600 text-white hover:bg-blue-700"
                                            >
                                                <Upload className="mr-2 h-4 w-4" /> Upload File
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Task Filter Modal */}
            <Dialog open={isTaskFilterModalOpen} onOpenChange={setIsTaskFilterModalOpen}>
                <DialogContent className="bg-card border-border">
                    <DialogHeader>
                        <DialogTitle>Filter Tasks</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="task-search">Search</Label>
                            <Input
                                id="task-search"
                                placeholder="Search by task title or assignee..."
                                value={taskFilterCriteria.search}
                                onChange={(e) => setTaskFilterCriteria({ ...taskFilterCriteria, search: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label htmlFor="task-status">Status</Label>
                            <Select value={taskFilterCriteria.status} onValueChange={(value) => setTaskFilterCriteria({ ...taskFilterCriteria, status: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="to do">To Do</SelectItem>
                                    <SelectItem value="in progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="task-assignee">Assignee</Label>
                            <Input
                                id="task-assignee"
                                placeholder="Filter by assignee..."
                                value={taskFilterCriteria.assignee}
                                onChange={(e) => setTaskFilterCriteria({ ...taskFilterCriteria, assignee: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex flex-col justify-end gap-2 sm:flex-row sm:space-x-2">
                        <Button variant="outline" onClick={handleResetTaskFilters} className="w-full border-border bg-background text-foreground hover:bg-accent sm:w-auto">
                            Reset Filters
                        </Button>
                        <Button onClick={handleApplyTaskFilters} className="w-full bg-blue-600 text-white hover:bg-blue-700 sm:w-auto">
                            Apply Filters
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* File Upload Modal */}
            <FileUploadModal
                isOpen={fileUploadModalOpen}
                onClose={() => setFileUploadModalOpen(false)}
                projectId={selectedProject?.id || 0}
                onFilesUploaded={handleFilesUploaded}
                folders={projectFolders}
                tasks={selectedProject?.tasks || []}
                onFolderCreated={(folder: any) => handleFolderCreated(folder)}
            />

            {/* File Edit Modal */}
            <FileEditModal
                isOpen={fileEditModalOpen}
                onClose={() => {
                    setFileEditModalOpen(false);
                    setSelectedFile(null);
                }}
                file={selectedFile}
                folders={projectFolders.map(folder => ({ id: folder.id, name: folder.name }))}
                onFileUpdated={handleFileUpdated}
            />

            {/* File Preview Modal */}
            <FilePreviewModal
                isOpen={filePreviewModalOpen}
                onClose={() => {
                    setFilePreviewModalOpen(false);
                    setSelectedFile(null);
                }}
                file={selectedFile}
                onEdit={handleFileEdit}
                onDelete={handleFileDeleteClick}
                onDownload={handleFileDownload}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteConfirmationOpen}
                onClose={() => {
                    setDeleteConfirmationOpen(false);
                    setFileToDelete(null);
                }}
                onConfirm={handleFileDeleteConfirm}
                title="Delete File"
                message="Are you sure you want to delete this file?"
                itemName={selectedFile?.original_name || ''}
                isLoading={isDeletingFile}
            />

            {/* Folder Edit Modal */}
            <FolderEditModal
                isOpen={folderEditModalOpen}
                onClose={() => {
                    setFolderEditModalOpen(false);
                    setSelectedFolder(null);
                }}
                folder={selectedFolder}
                onFolderUpdated={handleFolderUpdated}
            />

            {/* Folder Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={folderDeleteConfirmationOpen}
                onClose={() => {
                    setFolderDeleteConfirmationOpen(false);
                    setFolderToDelete(null);
                }}
                onConfirm={handleFolderDeleteConfirm}
                title="Delete Folder"
                message="Are you sure you want to delete this folder?"
                itemName={selectedFolder?.name || ''}
                isLoading={isDeletingFolder}
            />


            {/* Task ClickUp Filter Modal */}
            <Dialog open={isTaskClickUpFilterOpen} onOpenChange={setIsTaskClickUpFilterOpen}>
                <DialogContent className="bg-card border-border max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Filter Tasks</DialogTitle>
                    </DialogHeader>
                    <TaskFilterModalContent
                        tasks={selectedProject?.tasks && Array.isArray(selectedProject.tasks) ? selectedProject.tasks : []}
                        activeFilters={taskActiveFilters}
                        setActiveFilters={setTaskActiveFilters}
                        onClose={() => setIsTaskClickUpFilterOpen(false)}
                    />
                </DialogContent>
            </Dialog>

            {/* Add Task Modal */}
            <Dialog open={isAddTaskModalOpen} onOpenChange={setIsAddTaskModalOpen}>
                <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New Task</DialogTitle>
                        <p className="text-sm text-muted-foreground">
                            Add a new task to {selectedProject?.title || 'this project'}
                        </p>
                    </DialogHeader>
                    <div className="space-y-4">
                        {/* Task Title */}
                        <div>
                            <Label htmlFor="task-title">Task Title *</Label>
                            <Input
                                id="task-title"
                                placeholder="Enter task title..."
                                value={newTask.title}
                                onChange={(e) => handleTaskInputChange('title', e.target.value)}
                                className="mt-1"
                            />
                        </div>

                        {/* Task Description */}
                        <div>
                            <Label htmlFor="task-description">Description</Label>
                            <Textarea
                                id="task-description"
                                placeholder="Enter task description..."
                                value={newTask.description}
                                onChange={(e) => handleTaskInputChange('description', e.target.value)}
                                rows={3}
                                className="mt-1"
                            />
                        </div>

                        {/* Priority and Status */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="task-priority">Priority</Label>
                                <Select value={newTask.priority} onValueChange={(value) => handleTaskInputChange('priority', value)}>
                                    <SelectTrigger className="mt-1">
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
                                <Label htmlFor="task-status">Status</Label>
                                <Select value={newTask.status} onValueChange={(value) => handleTaskInputChange('status', value)}>
                                    <SelectTrigger className="mt-1">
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
                        </div>

                        {/* Assignee */}
                        <div>
                            <Label htmlFor="task-assignee">Assignee</Label>
                            <Select value={newTask.assignee} onValueChange={(value) => handleTaskInputChange('assignee', value)}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder={isLoadingTeamMembers ? "Loading team members..." : "Select assignee..."} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {teamMembers.map((member) => (
                                        <SelectItem key={member.id} value={member.name}>
                                            {member.name} ({member.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Start Date and Due Date */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="task-start-date">Start Date</Label>
                                <Input
                                    id="task-start-date"
                                    type="date"
                                    value={newTask.startDate}
                                    onChange={(e) => handleTaskInputChange('startDate', e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="task-due-date">Due Date</Label>
                                <Input
                                    id="task-due-date"
                                    type="date"
                                    value={newTask.dueDate}
                                    onChange={(e) => handleTaskInputChange('dueDate', e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddTaskModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateTask} disabled={!newTask.title.trim()}>
                            Create Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Task Modal */}
            <Dialog open={isEditTaskModalOpen} onOpenChange={setIsEditTaskModalOpen}>
                <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Task</DialogTitle>
                        <p className="text-sm text-muted-foreground">
                            Update task details for {editingTask?.title}
                        </p>
                    </DialogHeader>
                    {editingTask && (
                        <div className="space-y-4">
                            {/* Task Title */}
                            <div>
                                <Label htmlFor="edit-task-title">Task Title *</Label>
                                <Input
                                    id="edit-task-title"
                                    placeholder="Enter task title..."
                                    value={editingTask.title}
                                    onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                                    className="mt-1"
                                />
                            </div>

                            {/* Task Description */}
                            <div>
                                <Label htmlFor="edit-task-description">Description</Label>
                                <Textarea
                                    id="edit-task-description"
                                    placeholder="Enter task description..."
                                    value={editingTask.description || ''}
                                    onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                                    rows={3}
                                    className="mt-1"
                                />
                            </div>

                            {/* Priority and Status */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-task-priority">Priority</Label>
                                    <Select value={editingTask.priority || 'Medium'} onValueChange={(value) => setEditingTask({...editingTask, priority: value})}>
                                        <SelectTrigger className="mt-1">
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
                                    <Label htmlFor="edit-task-status">Status</Label>
                                    <Select value={editingTask.status} onValueChange={(value) => setEditingTask({...editingTask, status: value})}>
                                        <SelectTrigger className="mt-1">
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
                            </div>

                            {/* Assignee */}
                            <div>
                                <Label htmlFor="edit-task-assignee">Assignee</Label>
                                <Select value={editingTask.assignee || 'unassigned'} onValueChange={(value) => setEditingTask({...editingTask, assignee: value})}>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder={isLoadingTeamMembers ? "Loading team members..." : "Select assignee..."} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                        {teamMembers.map((member) => (
                                            <SelectItem key={member.id} value={member.name}>
                                                {member.name} ({member.email})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Start Date and Due Date */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-task-start-date">Start Date</Label>
                                    <Input
                                        id="edit-task-start-date"
                                        type="date"
                                        value={editingTask.startDate || ''}
                                        onChange={(e) => setEditingTask({...editingTask, startDate: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="edit-task-due-date">Due Date</Label>
                                    <Input
                                        id="edit-task-due-date"
                                        type="date"
                                        value={editingTask.dueDate || ''}
                                        onChange={(e) => setEditingTask({...editingTask, dueDate: e.target.value})}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                        {/* Time Tracking Fields */}
                        <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                            <h3 className="text-lg font-medium">Time Tracking</h3>
                            
                            {/* Dropdown Selection */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-task-hours">Hours</Label>
                                    <Select
                                        value={(editingTask.hours_spent || 0).toString()}
                                        onValueChange={(value) => setEditingTask({...editingTask, hours_spent: parseInt(value) || 0})}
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
                                </div>
                                <div>
                                    <Label htmlFor="edit-task-minutes">Minutes</Label>
                                    <Select
                                        value={(editingTask.minutes_spent || 0).toString()}
                                        onValueChange={(value) => setEditingTask({...editingTask, minutes_spent: parseInt(value) || 0})}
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
                                </div>
                            </div>
                            
                            {/* Manual Input Option */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="edit-task-hours-manual">Manual Hours</Label>
                                    <Input
                                        id="edit-task-hours-manual"
                                        type="number"
                                        min="0"
                                        max="999"
                                        value={editingTask.hours_spent || 0}
                                        onChange={(e) => setEditingTask({...editingTask, hours_spent: parseInt(e.target.value) || 0})}
                                        placeholder="0"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="edit-task-minutes-manual">Manual Minutes</Label>
                                    <Input
                                        id="edit-task-minutes-manual"
                                        type="number"
                                        min="0"
                                        max="59"
                                        value={editingTask.minutes_spent || 0}
                                        onChange={(e) => setEditingTask({...editingTask, minutes_spent: parseInt(e.target.value) || 0})}
                                        placeholder="0"
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <Label htmlFor="edit-task-time-notes">Time Notes (Optional)</Label>
                                <Textarea
                                    id="edit-task-time-notes"
                                    value={editingTask.time_notes || ''}
                                    onChange={(e) => setEditingTask({...editingTask, time_notes: e.target.value})}
                                    placeholder="What did you work on?"
                                    rows={2}
                                    className="mt-1"
                                />
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <p className="text-sm font-medium text-blue-800">
                                    Total Time: {editingTask.hours_spent || 0}h {editingTask.minutes_spent || 0}m
                                </p>
                            </div>
                        </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditTaskModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateTask} disabled={!editingTask?.title?.trim()}>
                            Update Task
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Task Modal */}
            <Dialog open={isDeleteTaskModalOpen} onOpenChange={setIsDeleteTaskModalOpen}>
                <DialogContent className="bg-card border-border max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Task</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the task "{taskToDelete?.title}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteTaskModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive" 
                            onClick={handleDeleteTaskConfirm}
                            disabled={isDeletingTask}
                        >
                            {isDeletingTask ? 'Deleting...' : 'Delete Task'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
// Helper to normalize status to allowed values
function normalizeStatus(status: string): "To Do" | "In Progress" | "Review" | "Completed" {
  const s = status.toLowerCase();
  if (s.includes('progress')) return "In Progress";
  if (s.includes('review')) return "Review";
  if (s.includes('complete')) return "Completed";
  return "To Do";
}

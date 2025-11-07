import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Project {
  id: number;
  name: string;
  member_id?: number;
  member_name?: string;
  member_email?: string;
}

interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface TaskCreateFormProps {
  onSubmit: (taskData: any) => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function TaskCreateForm({ onSubmit, onCancel, loading = false }: TaskCreateFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    due_date: '',
    priority: 'Medium',
    status: 'Open Tasks',
    project_id: '',
    member_id: '',
    assignees: [],
    dependencies: [],
    subtasks: [],
    custom_fields: {},
    tags: [],
    // Time tracking fields
    hours_spent: 0,
    minutes_spent: 0,
    time_notes: '',
  });

  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setError(null);
      console.log('Fetching projects from API...');
      
      const projectsResponse = await fetch('/api/task-data/projects');
      console.log('Projects response status:', projectsResponse.status);
      
      if (!projectsResponse.ok) {
        throw new Error(`HTTP error! status: ${projectsResponse.status}`);
      }
      
      const projectsData = await projectsResponse.json();
      console.log('Projects API response:', projectsData);

      if (projectsData.success) {
        setProjects(projectsData.data);
        console.log('Projects loaded successfully:', projectsData.data);
      } else {
        throw new Error(projectsData.message || 'Failed to fetch projects');
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch projects');
    } finally {
      setLoadingData(false);
    }
  };

  const fetchMembersByProject = async (projectId: string) => {
    if (!projectId) {
      setMembers([]);
      setSelectedProject(null);
      return;
    }

    setLoadingMembers(true);
    try {
      const response = await fetch(`/api/task-data/members-by-project?project_id=${projectId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      if (data.success) {
        setMembers(data.data);
        console.log('Members loaded for project:', data.data);
        
        // Set the selected project for reference
        const project = projects.find(p => p.id.toString() === projectId);
        setSelectedProject(project || null);
        
        // Auto-select the project's assigned member if available
        if (data.project_member && !formData.member_id) {
          setFormData(prev => ({
            ...prev,
            member_id: data.project_member.id
          }));
        }
      } else {
        setMembers([]);
        console.warn('No members found for project:', data.message);
      }
    } catch (error) {
      console.error('Error fetching members for project:', error);
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title || !formData.project_id || !formData.start_date || !formData.due_date) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      // Prepare task data for API
      const taskData = {
        title: formData.title,
        description: formData.description,
        start_date: formData.start_date,
        due_date: formData.due_date,
        priority: formData.priority,
        status: formData.status,
        project_id: parseInt(formData.project_id),
        member_id: formData.member_id ? parseInt(formData.member_id) : null,
        assignees: formData.member_id ? [parseInt(formData.member_id)] : [], // Convert member_id to assignees array
        team_member_id: formData.member_id ? parseInt(formData.member_id) : null, // Also set team_member_id for backward compatibility
        dependencies: formData.dependencies,
        subtasks: formData.subtasks,
        custom_fields: formData.custom_fields,
        tags: formData.tags,
        // Time tracking fields
        hours_spent: formData.hours_spent,
        minutes_spent: formData.minutes_spent,
        time_notes: formData.time_notes,
      };

      console.log('Submitting task data:', taskData);

      // Send task data to API
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();

      if (result.success) {
        console.log('Task created successfully:', result.data);
        // Call the onSubmit callback with the created task
        onSubmit(result.data);
      } else {
        console.error('Failed to create task:', result.message);
        if (result.errors) {
          console.error('Validation errors:', result.errors);
          alert('Please check the form data and try again');
        } else {
          alert(result.message || 'Failed to create task');
        }
      }
    } catch (error) {
      console.error('Error creating task:', error);
      alert('An error occurred while creating the task. Please try again.');
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // If project is changed, fetch members for that project
    if (field === 'project_id') {
      fetchMembersByProject(value);
      // Clear member selection when project changes
      setFormData(prev => ({
        ...prev,
        [field]: value,
        member_id: ''
      }));
    }
  };

  if (loadingData) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading projects...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-red-500 mb-4">Error: {error}</p>
            <Button onClick={fetchFormData} variant="outline">
              Retry Loading Projects
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="pb-2">
        <CardTitle>Create New Task</CardTitle>
        <CardDescription>
          Fill in the details below to create a new task
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter task title"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter task description"
              rows={2}
            />
          </div>

          {/* Project Selection */}
          <div className="space-y-2">
            <Label htmlFor="project">Project *</Label>
            <Select
              value={formData.project_id}
              onValueChange={(value) => handleInputChange('project_id', value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.length === 0 ? (
                  <SelectItem value="" disabled>No projects available</SelectItem>
                ) : (
                  projects.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {projects.length === 0 && (
              <p className="text-sm text-red-500">
                No projects found. Please create some projects first.
              </p>
            )}
            {projects.length > 0 && (
              <p className="text-sm text-gray-500">
                {projects.length} project(s) available
              </p>
            )}
          </div>

          {/* Member Assignment */}
          <div className="space-y-2">
            <Label htmlFor="member">Assign to Member</Label>
            <Select
              value={formData.member_id}
              onValueChange={(value) => handleInputChange('member_id', value)}
              disabled={!formData.project_id || loadingMembers}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  !formData.project_id 
                    ? "Select a project first" 
                    : loadingMembers 
                      ? "Loading member..." 
                      : members.length > 0 
                        ? "Select member" 
                        : "No member assigned to this project"
                } />
              </SelectTrigger>
              <SelectContent>
                {members.length === 0 ? (
                  <SelectItem value="" disabled>No member assigned to this project</SelectItem>
                ) : (
                  members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name} ({member.email})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {!formData.project_id && (
              <p className="text-sm text-gray-500">Please select a project first to see the assigned member</p>
            )}
            {formData.project_id && selectedProject?.member_name && (
              <p className="text-sm text-blue-600">
                Project assigned to: <strong>{selectedProject.member_name}</strong>
                {selectedProject.member_email && ` (${selectedProject.member_email})`}
              </p>
            )}
            {formData.project_id && members.length === 0 && !loadingMembers && (
              <p className="text-sm text-red-500">No member is assigned to this project</p>
            )}
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => handleInputChange('priority', value)}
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

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleInputChange('status', value)}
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
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label>Start Date *</Label>
            <Input
              type="date"
              value={formData.start_date}
              onChange={(e) => handleInputChange('start_date', e.target.value)}
              required
            />
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label>Due Date *</Label>
            <Input
              type="date"
              value={formData.due_date}
              onChange={(e) => handleInputChange('due_date', e.target.value)}
              required
            />
          </div>

          {/* Time Tracking Fields */}
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg border">
            <h3 className="text-lg font-medium text-foreground">Time Tracking</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hours_spent" className="text-foreground">Hours</Label>
                <Input
                  id="hours_spent"
                  type="number"
                  min="0"
                  max="999"
                  value={formData.hours_spent}
                  onChange={(e) => handleInputChange('hours_spent', parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="bg-background text-foreground border-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minutes_spent" className="text-foreground">Minutes</Label>
                <Input
                  id="minutes_spent"
                  type="number"
                  min="0"
                  max="59"
                  value={formData.minutes_spent}
                  onChange={(e) => handleInputChange('minutes_spent', parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="bg-background text-foreground border-input"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="time_notes" className="text-foreground">Time Notes (Optional)</Label>
              <Textarea
                id="time_notes"
                value={formData.time_notes}
                onChange={(e) => handleInputChange('time_notes', e.target.value)}
                placeholder="What did you work on?"
                rows={2}
                className="bg-background text-foreground border-input"
              />
            </div>
            <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
              <p className="text-sm font-medium text-primary">
                Total Time: {formData.hours_spent}h {formData.minutes_spent}m
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.title || !formData.project_id || !formData.start_date || !formData.due_date}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

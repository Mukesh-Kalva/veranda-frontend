import apiClient, { ApiResponse } from './client';

/**
 * Project Interface
 */
export interface Project {
  id: number;
  dbId?: number;
  title: string;
  name?: string;
  client: string;
  customerName?: string;
  type?: string;
  projectType?: string;
  dueDate?: string;
  due_date?: string;
  startDate?: string;
  start_date?: string;
  progress?: number;
  status?: string;
  stage?: string;
  teamSize?: number;
  team_size?: number;
  budget?: string;
  assignee?: string;
  assignTo?: string;
  tasks?: number;
  completedTasks?: number;
  completed_tasks?: number;
  priority?: string;
  description?: string;
  address?: string;
  lastModified?: string;
  image?: string;
  customFields?: any;
  custom_fields?: any;
  clientCustomFields?: any;
  client_custom_fields?: any;
  documentationFields?: any;
  documentation_fields?: any;
  fileUploads?: any;
  file_uploads?: any;
  member?: any;
  dimensions?: any;
  created_at?: string;
  updated_at?: string;
}

/**
 * Project API Service
 */
class ProjectService {
  /**
   * Get all projects
   */
  async getProjects(): Promise<Project[]> {
    const response = await apiClient.get<ApiResponse<{ projects: Project[] }>>('/projects');
    return response.data.data?.projects || [];
  }

  /**
   * Get project by ID
   */
  async getProject(id: number | string): Promise<Project> {
    const response = await apiClient.get<ApiResponse<{ project: Project }>>(`/projects/${id}`);
    return response.data.data!.project;
  }

  /**
   * Create new project
   */
  async createProject(projectData: Partial<Project>): Promise<Project> {
    const response = await apiClient.post<ApiResponse<{ project: Project }>>('/projects', projectData);
    return response.data.data!.project;
  }

  /**
   * Update project
   */
  async updateProject(id: number | string, projectData: Partial<Project>): Promise<Project> {
    const response = await apiClient.put<ApiResponse<{ project: Project }>>(`/projects/${id}`, projectData);
    return response.data.data!.project;
  }

  /**
   * Delete project
   */
  async deleteProject(id: number | string): Promise<void> {
    await apiClient.delete(`/projects/${id}`);
  }

  /**
   * Get project counts
   */
  async getProjectCounts(): Promise<any> {
    const response = await apiClient.get('/project/counts');
    return response.data;
  }

  /**
   * Get all clients
   */
  async getClients(): Promise<any[]> {
    const response = await apiClient.get('/clients');
    return response.data.data || response.data;
  }
}

// Export singleton instance
export const projectService = new ProjectService();
export default projectService;

import apiClient, { ApiResponse } from './client';

/**
 * Task Interface
 */
export interface Task {
  id: number;
  title: string;
  description?: string;
  start_date: string;
  due_date: string;
  priority: string;
  status: string;
  progress?: number;
  project?: string;
  assignees?: string[];
  tags?: string[];
  custom_fields?: any;
  dependencies?: number[];
  created_at?: string;
  updated_at?: string;
}

/**
 * Task API Service
 */
class TaskService {
  /**
   * Get all tasks
   */
  async getTasks(filters?: any): Promise<Task[]> {
    const response = await apiClient.get<ApiResponse<{ tasks: Task[] }>>('/tasks', { params: filters });
    if (response.data.data?.tasks) {
      return response.data.data.tasks;
    }
    return Array.isArray(response.data.data) ? response.data.data : [];
  }

  /**
   * Get task by ID
   */
  async getTask(id: number | string): Promise<Task> {
    const response = await apiClient.get<ApiResponse<{ task: Task }>>(`/tasks/${id}`);
    return response.data.data!.task;
  }

  /**
   * Create new task
   */
  async createTask(taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.post<ApiResponse<{ task: Task }>>('/tasks', taskData);
    return response.data.data!.task;
  }

  /**
   * Update task
   */
  async updateTask(id: number | string, taskData: Partial<Task>): Promise<Task> {
    const response = await apiClient.put<ApiResponse<{ task: Task }>>(`/tasks/${id}`, taskData);
    return response.data.data!.task;
  }

  /**
   * Delete task
   */
  async deleteTask(id: number | string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  }

  /**
   * Get task statistics
   */
  async getStatistics(): Promise<any> {
    const response = await apiClient.get('/tasks/statistics');
    return response.data.data || response.data;
  }

  /**
   * Start timer for task
   */
  async startTimer(taskId: number | string): Promise<any> {
    const response = await apiClient.post(`/tasks/${taskId}/timer/start`);
    return response.data;
  }

  /**
   * Stop timer for task
   */
  async stopTimer(taskId: number | string): Promise<any> {
    const response = await apiClient.post(`/tasks/${taskId}/timer/stop`);
    return response.data;
  }

  /**
   * Add time entry
   */
  async addTimeEntry(taskId: number | string, entryData: any): Promise<any> {
    const response = await apiClient.post(`/tasks/${taskId}/time-entries`, entryData);
    return response.data;
  }
}

// Export singleton instance
export const taskService = new TaskService();
export default taskService;

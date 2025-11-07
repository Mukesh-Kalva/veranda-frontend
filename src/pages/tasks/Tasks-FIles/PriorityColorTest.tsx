import React from 'react';
import ResponsiveGanttChart from './ResponsiveGanttChart';
import { Task } from '../types';

// Test data with different priorities to verify colors
const testTasksWithPriorities: Task[] = [
  {
    id: 2001,
    title: 'High Priority Task',
    description: 'This task should show BLUE color',
    dueDate: '2025-02-15',
    startDate: '2025-02-01',
    priority: 'High',
    status: 'Active Tasks',
    project: 'Priority Test',
    assignees: ['Test User'],
    dependencies: [],
    progress: 50,
    subtasks: [],
    customFields: {},
    tags: ['high:blue', 'test:purple'],
    comments: []
  },
  {
    id: 2002,
    title: 'Urgent Priority Task',
    description: 'This task should show RED color',
    dueDate: '2025-02-10',
    startDate: '2025-02-01',
    priority: 'Urgent',
    status: 'Active Tasks',
    project: 'Priority Test',
    assignees: ['Test User'],
    dependencies: [],
    progress: 30,
    subtasks: [],
    customFields: {},
    tags: ['urgent:red', 'test:purple'],
    comments: []
  },
  {
    id: 2003,
    title: 'Medium Priority Task',
    description: 'This task should show ORANGE color',
    dueDate: '2025-02-20',
    startDate: '2025-02-05',
    priority: 'Medium',
    status: 'Open Tasks',
    project: 'Priority Test',
    assignees: ['Test User'],
    dependencies: [],
    progress: 10,
    subtasks: [],
    customFields: {},
    tags: ['medium:orange', 'test:purple'],
    comments: []
  },
  {
    id: 2004,
    title: 'Low Priority Task',
    description: 'This task should show GREEN color',
    dueDate: '2025-02-25',
    startDate: '2025-02-10',
    priority: 'Low',
    status: 'Open Tasks',
    project: 'Priority Test',
    assignees: ['Test User'],
    dependencies: [],
    progress: 0,
    subtasks: [],
    customFields: {},
    tags: ['low:green', 'test:purple'],
    comments: []
  }
];

export default function PriorityColorTest() {
  return (
    <div className="space-y-6">
      <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
          🎨 Priority Color Test
        </h3>
        <div className="text-sm text-green-700 dark:text-green-300 space-y-2">
          <p><strong>Expected Colors:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li><span className="text-blue-600 font-medium">🔵 High Priority Task</span> - Should be BLUE</li>
            <li><span className="text-red-600 font-medium">🔴 Urgent Priority Task</span> - Should be RED</li>
            <li><span className="text-orange-600 font-medium">🟠 Medium Priority Task</span> - Should be ORANGE</li>
            <li><span className="text-green-600 font-medium">🟢 Low Priority Task</span> - Should be GREEN</li>
          </ul>
          <p className="text-xs text-green-600 dark:text-green-400 mt-2">
            💡 Click on tasks to see detailed information and priority badges
          </p>
        </div>
      </div>
      
      <ResponsiveGanttChart 
        tasks={testTasksWithPriorities}
        dynamicTasks={testTasksWithPriorities}
      />
    </div>
  );
}

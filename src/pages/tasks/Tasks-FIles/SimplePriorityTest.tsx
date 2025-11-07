import React, { useState } from 'react';
import ResponsiveGanttChart from './ResponsiveGanttChart';
import { Task } from '../types';

// Simple test with only High priority tasks
const highPriorityTestTasks: Task[] = [
  {
    id: 3001,
    title: 'High Priority Task 1',
    description: 'This should be BLUE',
    dueDate: '2025-02-15',
    startDate: '2025-02-01',
    priority: 'High',
    status: 'Active Tasks',
    project: 'Test Project',
    assignees: ['Test User'],
    dependencies: [],
    progress: 50,
    subtasks: [],
    customFields: {},
    tags: ['test:blue'],
    comments: []
  },
  {
    id: 3002,
    title: 'High Priority Task 2',
    description: 'This should also be BLUE',
    dueDate: '2025-02-20',
    startDate: '2025-02-05',
    priority: 'High',
    status: 'Open Tasks',
    project: 'Test Project',
    assignees: ['Test User'],
    dependencies: [],
    progress: 25,
    subtasks: [],
    customFields: {},
    tags: ['test:blue'],
    comments: []
  },
  {
    id: 3003,
    title: 'Medium Priority Task',
    description: 'This should be ORANGE',
    dueDate: '2025-02-25',
    startDate: '2025-02-10',
    priority: 'Medium',
    status: 'Open Tasks',
    project: 'Test Project',
    assignees: ['Test User'],
    dependencies: [],
    progress: 10,
    subtasks: [],
    customFields: {},
    tags: ['test:orange'],
    comments: []
  }
];

export default function SimplePriorityTest() {
  const [tasks, setTasks] = useState<Task[]>(highPriorityTestTasks);

  return (
    <div className="space-y-6">
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">
          🔴 Priority Color Debug Test
        </h3>
        <div className="text-sm text-red-700 dark:text-red-300 space-y-2">
          <p><strong>Expected Results:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li><span className="text-blue-600 font-bold">🔵 High Priority Task 1 & 2</span> - Should be BLUE (#3b82f6)</li>
            <li><span className="text-orange-600 font-bold">🟠 Medium Priority Task</span> - Should be ORANGE (#f59e0b)</li>
          </ul>
          <p className="text-xs text-red-600 dark:text-red-400 mt-2">
            💡 Check browser console for debug logs showing priority detection
          </p>
          <p className="text-xs text-red-600 dark:text-red-400">
            🔍 If colors don't show, the Gantt library might be overriding our styles
          </p>
        </div>
      </div>
      
      <ResponsiveGanttChart 
        tasks={tasks}
        dynamicTasks={tasks}
      />
      
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
          🐛 Debug Information
        </h4>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          <p>• Check browser console for "Priority check:" and "High priority detected" logs</p>
          <p>• Look for "Task color for [task name]: [color] Priority: [priority]" logs</p>
          <p>• If you see the logs but no colors, the Gantt library is overriding our styles</p>
          <p>• Try clicking on tasks to see if the task details panel shows correct priority colors</p>
        </div>
      </div>
    </div>
  );
}

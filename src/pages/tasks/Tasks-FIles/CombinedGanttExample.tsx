import React, { useState, useEffect } from 'react';
import ResponsiveGanttChart from './ResponsiveGanttChart';
import { Task } from '../types';

// Example dynamic data that would come from your database
const exampleDynamicTasks: Task[] = [
  {
    id: 1001,
    title: 'Database Migration',
    description: 'Migrate legacy database to new schema',
    dueDate: '2025-02-20',
    startDate: '2025-02-01',
    priority: 'High',
    status: 'Active Tasks',
    project: 'Database Upgrade',
    assignees: ['Database Team'],
    dependencies: [],
    progress: 30,
    subtasks: [],
    customFields: {},
    tags: ['database:blue', 'migration:purple'],
    comments: []
  },
  {
    id: 1002,
    title: 'API Development',
    description: 'Develop REST API endpoints',
    dueDate: '2025-03-15',
    startDate: '2025-02-15',
    priority: 'High',
    status: 'Open Tasks',
    project: 'API Development',
    assignees: ['Backend Team'],
    dependencies: [
      {
        id: 1,
        type: 'Blocking',
        title: 'Database Migration',
        fromTaskId: 1001,
        toTaskId: 1002,
        critical: true,
      },
    ],
    progress: 0,
    subtasks: [],
    customFields: {},
    tags: ['api:green', 'backend:blue'],
    comments: []
  },
  {
    id: 1003,
    title: 'Frontend Integration',
    description: 'Integrate frontend with new API',
    dueDate: '2025-04-01',
    startDate: '2025-03-20',
    priority: 'Medium',
    status: 'Open Tasks',
    project: 'API Development',
    assignees: ['Frontend Team'],
    dependencies: [
      {
        id: 2,
        type: 'Blocking',
        title: 'API Development',
        fromTaskId: 1002,
        toTaskId: 1003,
        critical: false,
      },
    ],
    progress: 0,
    subtasks: [],
    customFields: {},
    tags: ['frontend:orange', 'integration:purple'],
    comments: []
  },
  {
    id: 1004,
    title: 'User Authentication',
    description: 'Implement user login and authentication system',
    dueDate: '2025-02-28',
    startDate: '2025-02-10',
    priority: 'High',
    status: 'Active Tasks',
    project: 'Security Implementation',
    assignees: ['Security Team'],
    dependencies: [
      {
        id: 3,
        type: 'Blocking',
        title: 'Database Migration',
        fromTaskId: 1001,
        toTaskId: 1004,
        critical: true,
      },
    ],
    progress: 60,
    subtasks: [],
    customFields: {},
    tags: ['security:red', 'auth:blue'],
    comments: []
  },
  {
    id: 1005,
    title: 'Testing & QA',
    description: 'Comprehensive testing of all components',
    dueDate: '2025-04-15',
    startDate: '2025-04-01',
    priority: 'Medium',
    status: 'Open Tasks',
    project: 'Quality Assurance',
    assignees: ['QA Team'],
    dependencies: [
      {
        id: 4,
        type: 'Blocking',
        title: 'Frontend Integration',
        fromTaskId: 1003,
        toTaskId: 1005,
        critical: true,
      },
      {
        id: 5,
        type: 'Blocking',
        title: 'User Authentication',
        fromTaskId: 1004,
        toTaskId: 1005,
        critical: true,
      },
    ],
    progress: 0,
    subtasks: [],
    customFields: {},
    tags: ['testing:green', 'qa:yellow'],
    comments: []
  }
];

interface CombinedGanttExampleProps {
  dynamicTasks?: Task[];
}

export default function CombinedGanttExample({ dynamicTasks }: CombinedGanttExampleProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  // Simulate loading dynamic data from database
  useEffect(() => {
    const loadDynamicData = async () => {
      setLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Use provided dynamic tasks or example data
      const dynamicData = dynamicTasks || exampleDynamicTasks;
      setTasks(dynamicData);
      setLoading(false);
    };

    loadDynamicData();
  }, [dynamicTasks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dynamic data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
          🎯 Combined Gantt Chart with Arrow Dependencies
        </h3>
        <div className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
          <p>
            <strong>📋 Static Data:</strong> Hardcoded tasks with pre-defined dependencies and arrows
          </p>
          <p>
            <strong>🗄️ Dynamic Data:</strong> Database tasks with customizable dependencies and arrows
          </p>
          <p>
            <strong>🔗 How to Connect Tasks with Arrows:</strong>
          </p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Click on any task in the Gantt chart to select it</li>
            <li>Click the "Dependencies" button in the task details panel</li>
            <li>Add new dependencies by selecting tasks from the dropdown</li>
            <li>Remove dependencies using the trash icon</li>
            <li>Arrows will automatically appear between connected tasks</li>
          </ul>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
            💡 Use the "Data Source" dropdown to switch between static, dynamic, or combined view
          </p>
        </div>
      </div>
      
      <ResponsiveGanttChart 
        tasks={tasks}
        dynamicTasks={tasks}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import ResponsiveGanttChart from './ResponsiveGanttChart';
import { Task } from '../types';

// Simple test with only High priority tasks to verify colors
const debugTestTasks: Task[] = [
  {
    id: 4001,
    title: 'HIGH PRIORITY TEST 1',
    description: 'This should be BLUE - High Priority',
    dueDate: '2025-02-15',
    startDate: '2025-02-01',
    priority: 'High',
    status: 'Active Tasks',
    project: 'Color Debug Test',
    assignees: ['Debug User'],
    dependencies: [],
    progress: 50,
    subtasks: [],
    customFields: {},
    tags: ['debug:blue'],
    comments: []
  },
  {
    id: 4002,
    title: 'HIGH PRIORITY TEST 2',
    description: 'This should also be BLUE - High Priority',
    dueDate: '2025-02-20',
    startDate: '2025-02-05',
    priority: 'High',
    status: 'Open Tasks',
    project: 'Color Debug Test',
    assignees: ['Debug User'],
    dependencies: [],
    progress: 25,
    subtasks: [],
    customFields: {},
    tags: ['debug:blue'],
    comments: []
  },
  {
    id: 4003,
    title: 'MEDIUM PRIORITY TEST',
    description: 'This should be ORANGE - Medium Priority',
    dueDate: '2025-02-25',
    startDate: '2025-02-10',
    priority: 'Medium',
    status: 'Open Tasks',
    project: 'Color Debug Test',
    assignees: ['Debug User'],
    dependencies: [],
    progress: 10,
    subtasks: [],
    customFields: {},
    tags: ['debug:orange'],
    comments: []
  }
];

export default function ColorDebugTest() {
  const [tasks, setTasks] = useState<Task[]>(debugTestTasks);
  const [debugInfo, setDebugInfo] = useState<string[]>([]);

  useEffect(() => {
    // Monitor for color application
    const checkColors = () => {
      const ganttContainer = document.querySelector('.gantt-container');
      if (ganttContainer) {
        const rects = ganttContainer.querySelectorAll('svg rect');
        const colorInfo: string[] = [];
        
        rects.forEach((rect: any, index) => {
          const fill = rect.getAttribute('fill') || rect.style.fill;
          colorInfo.push(`Rect ${index}: fill="${fill}"`);
        });
        
        setDebugInfo(colorInfo);
      }
    };

    const interval = setInterval(checkColors, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
          🔧 Color Debug Test - DOM Manipulation Approach
        </h3>
        <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-2">
          <p><strong>This test uses DOM manipulation to force colors:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>High Priority tasks should be <span className="text-blue-600 font-bold">BLUE (#3b82f6)</span></li>
            <li>Medium Priority tasks should be <span className="text-orange-600 font-bold">ORANGE (#f59e0b)</span></li>
            <li>Check console for "Applied color to task" logs</li>
            <li>Check console for "Found X rect elements to color" logs</li>
          </ul>
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
            💡 This approach directly manipulates SVG elements after Gantt renders
          </p>
        </div>
      </div>
      
      <ResponsiveGanttChart 
        tasks={tasks}
        dynamicTasks={tasks}
      />
      
      <div className="bg-gray-50 dark:bg-gray-950/20 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
          🔍 Debug Information
        </h4>
        <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
          <p><strong>SVG Rect Elements Found:</strong></p>
          <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs font-mono max-h-32 overflow-y-auto">
            {debugInfo.length > 0 ? (
              debugInfo.map((info, index) => (
                <div key={index}>{info}</div>
              ))
            ) : (
              <div>No rect elements found yet...</div>
            )}
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
            This shows the actual fill colors applied to SVG rect elements
          </p>
        </div>
      </div>
    </div>
  );
}

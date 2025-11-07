# Combined Gantt Chart - Static & Dynamic Data

This Gantt chart component now supports both static data and dynamic data from your database, with the ability to view them separately or combined.

## Features

### Data Source Options
- **Static Data Only**: Shows only the hardcoded mock data
- **Dynamic Data Only**: Shows only data from your database
- **Combined**: Shows both static and dynamic data together

### Visual Indicators
- 📋 **Static Data**: Tasks from hardcoded mock data
- 🗄️ **Dynamic Data**: Tasks from database
- Color-coded tooltips show data source
- Legend appears when viewing combined data

## Usage

### Basic Usage
```tsx
import ResponsiveGanttChart from './ResponsiveGanttChart';

// With dynamic data from database
<ResponsiveGanttChart 
  tasks={dynamicTasksFromDB}
  dynamicTasks={dynamicTasksFromDB}
/>
```

### Combined Data Example
```tsx
import ResponsiveGanttChart from './ResponsiveGanttChart';
import { Task } from '../types';

const MyComponent = () => {
  const [dynamicTasks, setDynamicTasks] = useState<Task[]>([]);

  useEffect(() => {
    // Load tasks from your database
    fetchTasksFromDatabase().then(setDynamicTasks);
  }, []);

  return (
    <ResponsiveGanttChart 
      tasks={dynamicTasks}
      dynamicTasks={dynamicTasks}
    />
  );
};
```

## Data Structure

The component expects tasks in this format:

```typescript
interface Task {
  id: number;
  title: string;
  description: string;
  startDate: string; // YYYY-MM-DD format
  dueDate: string;   // YYYY-MM-DD format
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open Tasks' | 'Active Tasks' | 'Archive Tasks' | 'Completed Tasks';
  project: string;
  assignees: string[];
  dependencies: Dependency[];
  progress: number; // 0-100
  subtasks: Subtask[];
  customFields: Record<string, any>;
  tags: string[];
  comments: Comment[];
}
```

## Controls

### Data Source Selector
- **Static Data**: View only hardcoded tasks
- **Dynamic Data**: View only database tasks  
- **Combined**: View both (default)

### Project Filter
- Filter tasks by project
- Shows all projects when "All Projects" is selected

### View Modes
- Day, Week, Month views
- Navigation controls (Previous, Today, Next)
- Expand/Collapse all projects

## Database Integration

To integrate with your database, replace the mock data loading with your actual API calls:

```tsx
// Example database integration
const loadTasksFromDatabase = async () => {
  try {
    const response = await fetch('/api/tasks');
    const tasks = await response.json();
    return tasks;
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return [];
  }
};
```

## Styling

The component includes:
- Dark mode support
- Responsive design
- Custom color schemes for different task statuses
- Hover effects and animations
- Professional tooltips with data source indicators

## Troubleshooting

### Common Issues

1. **Tasks not showing**: Check that your data matches the Task interface
2. **Date format errors**: Ensure dates are in YYYY-MM-DD format
3. **Dependencies not working**: Verify task IDs exist and are properly linked
4. **Styling issues**: Check that CSS variables are properly defined

### Debug Mode

Add this to see what data is being processed:

```tsx
console.log('Static tasks:', mockTasks);
console.log('Dynamic tasks:', dynamicTasks);
console.log('Combined tasks:', tasks);
```

## Performance

- Static tasks are offset with IDs > 10000 to avoid conflicts
- Dynamic tasks use their original IDs
- Duplicate detection prevents same task appearing twice
- Efficient rendering with React.memo optimizations

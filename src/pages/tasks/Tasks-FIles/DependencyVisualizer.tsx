import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Clock } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface Task {
    id: number;
    title: string;
    status: string;
    dueDate: string;
    startDate: string;
}

interface Dependency {
    id: number;
    type: string;
    title: string;
    fromTaskId: number;
    toTaskId: number;
    critical?: boolean;
}

interface DependencyVisualizerProps {
    tasks: Task[];
    dependencies: Dependency[];
    onTaskClick?: (taskId: number) => void;
}

export function DependencyVisualizer({ tasks, dependencies, onTaskClick }: DependencyVisualizerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Helper function to get task by ID
    const getTaskById = (id: number) => tasks.find((task) => task.id === id);

    // Draw the dependency graph
    useEffect(() => {
        if (!canvasRef.current || !containerRef.current || tasks.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size to match container
        canvas.width = containerRef.current.offsetWidth;
        canvas.height = Math.max(500, tasks.length * 70); // Minimum height or based on tasks

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw connections between tasks
        dependencies.forEach((dep) => {
            const fromTask = document.getElementById(`task-${dep.fromTaskId}`);
            const toTask = document.getElementById(`task-${dep.toTaskId}`);

            if (fromTask && toTask) {
                const fromRect = fromTask.getBoundingClientRect();
                const toRect = toTask.getBoundingClientRect();

                const containerRect = containerRef.current!.getBoundingClientRect();

                // Calculate positions relative to canvas
                const fromX = fromRect.right - containerRect.left;
                const fromY = fromRect.top + fromRect.height / 2 - containerRect.top;
                const toX = toRect.left - containerRect.left;
                const toY = toRect.top + toRect.height / 2 - containerRect.top;

                // Draw arrow
                ctx.beginPath();
                ctx.moveTo(fromX, fromY);

                // Create a curved line
                const controlX = (fromX + toX) / 2;
                ctx.bezierCurveTo(controlX, fromY, controlX, toY, toX, toY);

                // Set style based on dependency type and critical path
                if (dep.critical) {
                    ctx.strokeStyle = '#ef4444'; // Red for critical path
                    ctx.lineWidth = 2;
                } else {
                    ctx.strokeStyle = '#6b7280'; // Gray for normal dependencies
                    ctx.lineWidth = 1.5;
                }

                ctx.stroke();

                // Draw arrowhead
                const arrowSize = 6;
                const angle = Math.atan2(toY - fromY, toX - fromX);
                ctx.beginPath();
                ctx.moveTo(toX, toY);
                ctx.lineTo(toX - arrowSize * Math.cos(angle - Math.PI / 6), toY - arrowSize * Math.sin(angle - Math.PI / 6));
                ctx.lineTo(toX - arrowSize * Math.cos(angle + Math.PI / 6), toY - arrowSize * Math.sin(angle + Math.PI / 6));
                ctx.closePath();
                ctx.fillStyle = ctx.strokeStyle;
                ctx.fill();

                // Draw dependency type label
                ctx.font = '10px sans-serif';
                ctx.fillStyle = '#6b7280';
                ctx.fillText(dep.type, controlX, (fromY + toY) / 2 - 5);
            }
        });
    }, [tasks, dependencies]);

    // Helper to get status color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed Tasks':
                return 'bg-green-100 border-green-200 text-green-700';
            case 'Active Tasks':
                return 'bg-blue-100 border-blue-200 text-blue-700';
            case 'Archive Tasks':
                return 'bg-amber-100 border-amber-200 text-amber-700';
            default:
                return 'bg-gray-100 border-gray-200 text-gray-700';
        }
    };

    // Calculate if a task is potentially delayed based on dependencies
    const isTaskPotentiallyDelayed = (taskId: number) => {
        const incomingDependencies = dependencies.filter((dep) => dep.toTaskId === taskId);

        return incomingDependencies.some((dep) => {
            const fromTask = getTaskById(dep.fromTaskId);
            return fromTask && fromTask.status !== 'Completed Tasks';
        });
    };

    return (
        <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Task Dependencies</CardTitle>
            </CardHeader>
            <CardContent>
                <div ref={containerRef} className="relative min-h-[500px]">
                    {/* Canvas for drawing dependency arrows */}
                    <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />

                    {/* Task boxes */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {tasks.map((task) => (
                            <div
                                id={`task-${task.id}`}
                                key={task.id}
                                className={`relative rounded-md border p-3 ${getStatusColor(task.status)} cursor-pointer transition-shadow hover:shadow-md`}
                                onClick={() => onTaskClick && onTaskClick(task.id)}
                            >
                                <h4 className="font-medium">{task.title}</h4>
                                <div className="mt-1 flex items-center text-xs">
                                    <Clock className="mr-1 h-3 w-3" />
                                    <span>
                                        {task.startDate} - {task.dueDate}
                                    </span>
                                </div>
                                <div className="mt-1 text-xs font-medium">Status: {task.status}</div>

                                {/* Warning indicator for blocked tasks */}
                                {isTaskPotentiallyDelayed(task.id) && (
                                    <div className="absolute top-2 right-2 text-amber-500">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Legend */}
                    <div className="mt-6 border-t pt-4 text-sm text-gray-500">
                        <div className="mb-2 flex items-center">
                            <div className="mr-2 h-1 w-4 bg-gray-500"></div>
                            <span>Standard Dependency</span>
                        </div>
                        <div className="mb-2 flex items-center">
                            <div className="mr-2 h-1 w-4 bg-red-500"></div>
                            <span>Critical Path</span>
                        </div>
                        <div className="flex items-center">
                            <AlertTriangle className="mr-2 h-4 w-4 text-amber-500" />
                            <span>Potentially Delayed</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

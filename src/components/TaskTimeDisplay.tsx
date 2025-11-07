import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Timer } from 'lucide-react';

interface TaskTimeDisplayProps {
  hours_spent?: number;
  minutes_spent?: number;
  time_notes?: string;
}

export function TaskTimeDisplay({ 
  hours_spent = 0, 
  minutes_spent = 0, 
  time_notes 
}: TaskTimeDisplayProps) {
  const formatTime = (hours: number, minutes: number) => {
    if (hours > 0) {
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    return `${minutes}m`;
  };

  const totalMinutes = (hours_spent * 60) + minutes_spent;
  const displayHours = Math.floor(totalMinutes / 60);
  const displayMinutes = totalMinutes % 60;

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Timer className="h-5 w-5" />
          Time Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Time Display */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-medium">Total Time Spent:</span>
          </div>
          <span className="text-lg font-bold text-blue-600">
            {formatTime(displayHours, displayMinutes)}
          </span>
        </div>

        {/* Time Notes */}
        {time_notes && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Time Notes:</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {time_notes}
            </p>
          </div>
        )}

        {/* Time Breakdown */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-2 bg-gray-50 rounded">
            <span className="font-medium">Hours:</span> {hours_spent}
          </div>
          <div className="p-2 bg-gray-50 rounded">
            <span className="font-medium">Minutes:</span> {minutes_spent}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default TaskTimeDisplay;

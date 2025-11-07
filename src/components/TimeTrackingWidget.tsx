import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Plus, Timer } from 'lucide-react';
import SimpleTimeEntryForm from './SimpleTimeEntryForm';

interface TimeTrackingWidgetProps {
  taskId: number;
  currentTime?: {
    hours_spent: number;
    minutes_spent: number;
    time_notes?: string;
  };
  onTimeUpdate?: (timeData: any) => void;
}

export function TimeTrackingWidget({ taskId, currentTime, onTimeUpdate }: TimeTrackingWidgetProps) {
  const [showTimeForm, setShowTimeForm] = useState(false);
  const [timeData, setTimeData] = useState(currentTime || { hours_spent: 0, minutes_spent: 0, time_notes: '' });

  const formatTime = (hours: number, minutes: number) => {
    if (hours > 0) {
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    return `${minutes}m`;
  };

  const handleTimeAdded = (newTimeData: any) => {
    // Update local state with new time data
    setTimeData(prev => ({
      hours_spent: (prev.hours_spent || 0) + (newTimeData.time_entry?.hours || 0),
      minutes_spent: (prev.minutes_spent || 0) + (newTimeData.time_entry?.minutes || 0),
      time_notes: newTimeData.time_entry?.description || prev.time_notes
    }));
    
    // Call parent callback if provided
    if (onTimeUpdate) {
      onTimeUpdate(newTimeData);
    }
  };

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
            {formatTime(timeData.hours_spent || 0, timeData.minutes_spent || 0)}
          </span>
        </div>

        {/* Time Notes */}
        {timeData.time_notes && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Recent Notes:</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {timeData.time_notes}
            </p>
          </div>
        )}

        {/* Add Time Button */}
        <Button 
          onClick={() => setShowTimeForm(true)}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Time Entry
        </Button>

        {/* Time Entry Form Modal */}
        <SimpleTimeEntryForm
          taskId={taskId}
          isOpen={showTimeForm}
          onClose={() => setShowTimeForm(false)}
          onTimeAdded={handleTimeAdded}
        />
      </CardContent>
    </Card>
  );
}

export default TimeTrackingWidget;

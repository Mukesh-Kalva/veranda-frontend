import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface TimeTrackingDropdownProps {
  hours: number;
  minutes: number;
  onHoursChange: (hours: number) => void;
  onMinutesChange: (minutes: number) => void;
  disabled?: boolean;
}

export function TimeTrackingDropdown({ 
  hours, 
  minutes, 
  onHoursChange, 
  onMinutesChange, 
  disabled = false 
}: TimeTrackingDropdownProps) {
  // Generate hours options (0-24)
  const hoursOptions = Array.from({ length: 25 }, (_, i) => i);
  
  // Generate minutes options (0-59, in 5-minute increments)
  const minutesOptions = Array.from({ length: 12 }, (_, i) => i * 5);

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <Label htmlFor="hours-select">Hours</Label>
        <Select 
          value={hours.toString()} 
          onValueChange={(value) => onHoursChange(parseInt(value))}
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select hours" />
          </SelectTrigger>
          <SelectContent>
            {hoursOptions.map((hour) => (
              <SelectItem key={hour} value={hour.toString()}>
                {hour}h
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label htmlFor="minutes-select">Minutes</Label>
        <Select 
          value={minutes.toString()} 
          onValueChange={(value) => onMinutesChange(parseInt(value))}
          disabled={disabled}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select minutes" />
          </SelectTrigger>
          <SelectContent>
            {minutesOptions.map((minute) => (
              <SelectItem key={minute} value={minute.toString()}>
                {minute}m
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default TimeTrackingDropdown;

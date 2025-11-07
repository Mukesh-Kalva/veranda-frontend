import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Clock, Plus } from 'lucide-react';

interface SimpleTimeEntryFormProps {
  taskId: number;
  onTimeAdded?: (timeData: any) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export function SimpleTimeEntryForm({ taskId, onTimeAdded, isOpen = false, onClose }: SimpleTimeEntryFormProps) {
  const [formData, setFormData] = useState({
    hours: 0,
    minutes: 0,
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.hours === 0 && formData.minutes === 0) {
      setError('Please enter at least some time');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${taskId}/time-entries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          hours: formData.hours,
          minutes: formData.minutes,
          description: formData.description,
          date: formData.date,
          time: new Date().toTimeString().split(' ')[0].substring(0, 5)
        })
      });

      const result = await response.json();

      if (result.success) {
        // Reset form
        setFormData({
          hours: 0,
          minutes: 0,
          description: '',
          date: new Date().toISOString().split('T')[0]
        });
        
        // Call callback if provided
        if (onTimeAdded) {
          onTimeAdded(result.data);
        }
        
        // Close modal if onClose is provided
        if (onClose) {
          onClose();
        }
        
        // Show success message
        alert(`✅ Added ${formData.hours}h ${formData.minutes}m to task!`);
      } else {
        setError(result.message || 'Failed to add time entry');
      }
    } catch (err) {
      console.error('Error adding time entry:', err);
      setError('Failed to add time entry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const totalMinutes = (formData.hours * 60) + formData.minutes;
  const displayHours = Math.floor(totalMinutes / 60);
  const displayMinutes = totalMinutes % 60;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Add Time to Task
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="hours">Hours</Label>
              <Input
                id="hours"
                type="number"
                min="0"
                max="24"
                value={formData.hours}
                onChange={(e) => handleInputChange('hours', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
            <div>
              <Label htmlFor="minutes">Minutes</Label>
              <Input
                id="minutes"
                type="number"
                min="0"
                max="59"
                value={formData.minutes}
                onChange={(e) => handleInputChange('minutes', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="What did you work on?"
              rows={2}
            />
          </div>
          
          <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <span className="text-sm font-medium">Total Time:</span>
            <span className="text-lg font-bold text-blue-600">
              {displayHours}h {displayMinutes}m
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button 
              type="button"
              variant="outline" 
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={loading || (formData.hours === 0 && formData.minutes === 0)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Adding...' : 'Add Time'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default SimpleTimeEntryForm;

import React, { useState } from 'react';
import TaskList from './TaskList';
import TaskCreateForm from './TaskCreateForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function TaskManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateTask = async (taskData: any) => {
    setLoading(true);
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();

      if (result.success) {
        // Success - close form and refresh list
        setShowCreateForm(false);
        // You might want to refresh the task list here
        window.location.reload(); // Simple refresh for now
      } else {
        alert('Error creating task: ' + result.message);
      }
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Error creating task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
  };

  if (showCreateForm) {
    return (
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={handleCancelCreate}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tasks
          </Button>
        </div>
        <TaskCreateForm
          onSubmit={handleCreateTask}
          onCancel={handleCancelCreate}
          loading={loading}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <TaskList onCreateTask={() => setShowCreateForm(true)} />
    </div>
  );
}

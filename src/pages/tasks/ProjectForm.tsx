import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import React, { useState } from 'react';
import { Project } from './types';

interface ProjectFormProps {
    open: boolean;
    onClose: () => void;
    onSave: (project: Project) => void;
    editProject?: Project;
}

export const ProjectForm = ({ open, onClose, onSave, editProject }: ProjectFormProps) => {
    const [name, setName] = useState(editProject?.name || '');
    const [status, setStatus] = useState<Project['status']>(editProject?.status || 'In Progress');
    const [startDate, setStartDate] = useState<Date | undefined>(editProject?.startDate ? new Date(editProject.startDate) : new Date());
    const [dueDate, setDueDate] = useState<Date | undefined>(editProject?.dueDate ? new Date(editProject.dueDate) : undefined);
    const [progress, setProgress] = useState<number>(editProject?.progress || 0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [startDateOpen, setStartDateOpen] = useState(false);
    const [dueDateOpen, setDueDateOpen] = useState(false);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!name.trim()) {
            newErrors.name = 'Project name is required';
        }

        if (!startDate) {
            newErrors.startDate = 'Start date is required';
        }

        if (!dueDate) {
            newErrors.dueDate = 'Due date is required';
        } else if (startDate && dueDate && dueDate < startDate) {
            newErrors.dueDate = 'Due date cannot be before start date';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const newProject: Project = {
            id: editProject?.id || Math.floor(Math.random() * 10000),
            name,
            status,
            startDate: startDate ? format(startDate, 'yyyy-MM-dd') : '',
            dueDate: dueDate ? format(dueDate, 'yyyy-MM-dd') : '',
            progress,
        };

        onSave(newProject);
        onClose();
    };

    const resetForm = () => {
        setName(editProject?.name || '');
        setStatus(editProject?.status || 'In Progress');
        setStartDate(editProject?.startDate ? new Date(editProject.startDate) : new Date());
        setDueDate(editProject?.dueDate ? new Date(editProject.dueDate) : undefined);
        setProgress(editProject?.progress || 0);
        setErrors({});
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    resetForm();
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>{editProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Project Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter project name"
                            className={errors.name ? 'border-red-500' : ''}
                        />
                        {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={status} onValueChange={(value) => setStatus(value as Project['status'])}>
                            <SelectTrigger id="status">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="In Progress">In Progress</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                                <SelectItem value="Pending">Pending</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">Start Date</Label>
                            <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        id="startDate"
                                        variant="outline"
                                        className={`w-full justify-start text-left font-normal ${errors.startDate ? 'border-red-500' : ''}`}
                                        onClick={() => setStartDateOpen(true)}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {startDate ? format(startDate, 'PPP') : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={startDate}
                                        onSelect={(date) => {
                                            setStartDate(date);
                                            setStartDateOpen(false);
                                        }}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            {errors.startDate && <p className="text-sm text-red-500">{errors.startDate}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dueDate">Due Date</Label>
                            <Popover open={dueDateOpen} onOpenChange={setDueDateOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        id="dueDate"
                                        variant="outline"
                                        className={`w-full justify-start text-left font-normal ${errors.dueDate ? 'border-red-500' : ''}`}
                                        onClick={() => setDueDateOpen(true)}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {dueDate ? format(dueDate, 'PPP') : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={dueDate}
                                        onSelect={(date) => {
                                            setDueDate(date);
                                            setDueDateOpen(false);
                                        }}
                                        initialFocus
                                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                    />
                                </PopoverContent>
                            </Popover>
                            {errors.dueDate && <p className="text-sm text-red-500">{errors.dueDate}</p>}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="progress">Progress ({progress}%)</Label>
                        <Input
                            id="progress"
                            type="range"
                            min="0"
                            max="100"
                            value={progress}
                            onChange={(e) => setProgress(parseInt(e.target.value))}
                            className="w-full"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit">Save Project</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

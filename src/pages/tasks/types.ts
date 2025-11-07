export type User = {
    id: string;
    name: string;
    email: string;
    avatar?: string;
};

export interface Project {
    id: number;
    title?: string;
    name?: string;
    member_id?: number;
    team_member_id?: number | string;
    member_name?: string;
    member_email?: string;
}

export interface Task {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    startDate: string;
    priority: 'Low' | 'Medium' | 'High' | 'Urgent';
    status: 'Open Tasks' | 'Active Tasks' | 'Completed Tasks' | 'Archive Tasks';
    project: string;
    project_id?: number;
    project_data?: { title?: string; name?: string } | null;
    project_title?: string;
    project_name?: string;
    project_info?: { title: string; name: string };
    project_display?: { title: string; name: string };
    project_details?: { title: string; name: string };
    project_display_name?: string;
    project_display_title?: string;
    project_display_info?: { title: string; name: string };
    member?: string | { id: number; name: string; email?: string };
    member_id?: number;
    team_member?: string | { id: number; name: string; email?: string };
    team_member_id?: number | string;
    assignees: string[];
    assignee_ids?: number[];
    dependencies: Array<{ id: number; type: string; title: string; fromTaskId?: number; toTaskId?: number; critical?: boolean }>;
    subtasks: Array<{
        id: number;
        title: string;
        completed: boolean;
        signedOff?: boolean;
        signedOffBy?: string;
        signedOffDate?: string;
        category?: string;
    }>;
    customFields: Record<string, string>;
    tags: string[];
    comments: Array<{
        id: number;
        user: string;
        text: string;
        timestamp: string;
        mentions?: string[];
        attachments: string[];
    }>;
    progress?: number;
    // Time fields for task duration
    estimated_hours?: number;
    estimated_minutes?: number;
    actual_hours?: number;
    actual_minutes?: number;
    // Time tracking fields
    hours_spent?: number;
    minutes_spent?: number;
    time_notes?: string;
    // Additional fields for complete functionality
    files?: Array<{
        id: string;
        name: string;
        size: number;
        type: string;
        url: string;
        uploadedBy: string;
        uploadedAt: string;
    }>;
    emailRecipients?: string[];
    email_recipients?: string[]; // Database field name
    activityLog?: Array<{
        id: number;
        action: string;
        description: string;
        timestamp: string;
        user: string;
    }>;
    activity_log?: Array<{
        id: number;
        action: string;
        description: string;
        timestamp: string;
        user: string;
    }>; // Database field name
    // Additional database fields
    budget?: number;
    cost?: number;
    estimated_hours?: number;
    actual_hours?: number;
    attachments?: Array<{
        id: string;
        name: string;
        size: number;
        type: string;
        url: string;
        uploadedBy: string;
        uploadedAt: string;
    }>;
    file_uploads?: Array<{
        id: string;
        name: string;
        size: number;
        type: string;
        url: string;
        metadata?: any;
    }>;
}
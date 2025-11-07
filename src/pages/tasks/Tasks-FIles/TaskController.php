<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Task;
use Exception;

class TaskController extends Controller
{
    /**
     * Update task with full validation and database update
     */
    public function updateTask(Request $request): JsonResponse
    {
        try {
            // Validate request data
            $validator = Validator::make($request->all(), [
                'id' => 'required|integer|exists:tasks,id',
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'start_date' => 'required|date',
                'due_date' => 'required|date|after_or_equal:start_date',
                'priority' => 'required|in:Low,Medium,High,Urgent',
                'status' => 'required|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks',
                'progress' => 'nullable|integer|min:0|max:100',
                'project' => 'nullable|string|max:255',
                'assignees' => 'nullable|array',
                'assignees.*' => 'string|max:255',
                'tags' => 'nullable|array',
                'tags.*' => 'string|max:255',
                'custom_fields' => 'nullable|array',
                'dependencies' => 'nullable|array'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $taskData = $validator->validated();

            // Start database transaction
            DB::beginTransaction();

            try {
                // Find the task
                $task = Task::findOrFail($taskData['id']);

                // Update task fields
                $task->title = $taskData['title'];
                $task->description = $taskData['description'] ?? null;
                $task->start_date = $taskData['start_date'];
                $task->due_date = $taskData['due_date'];
                $task->priority = $taskData['priority'];
                $task->status = $taskData['status'];
                $task->progress = $taskData['progress'] ?? 0;
                $task->project = $taskData['project'] ?? null;
                $task->assignees = json_encode($taskData['assignees'] ?? []);
                $task->tags = json_encode($taskData['tags'] ?? []);
                $task->custom_fields = json_encode($taskData['custom_fields'] ?? []);
                $task->dependencies = json_encode($taskData['dependencies'] ?? []);
                $task->updated_at = now();

                // Save the task
                $task->save();

                // Commit transaction
                DB::commit();

                // Return success response
                return response()->json([
                    'success' => true,
                    'message' => 'Task updated successfully',
                    'data' => [
                        'id' => $task->id,
                        'title' => $task->title,
                        'priority' => $task->priority,
                        'status' => $task->status,
                        'progress' => $task->progress,
                        'updated_at' => $task->updated_at
                    ]
                ]);

            } catch (Exception $e) {
                // Rollback transaction on error
                DB::rollback();
                throw $e;
            }

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update task: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get task by ID
     */
    public function getTask($id): JsonResponse
    {
        try {
            $task = Task::findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $task->id,
                    'title' => $task->title,
                    'description' => $task->description,
                    'start_date' => $task->start_date,
                    'due_date' => $task->due_date,
                    'priority' => $task->priority,
                    'status' => $task->status,
                    'progress' => $task->progress,
                    'project' => $task->project,
                    'assignees' => json_decode($task->assignees, true) ?? [],
                    'tags' => json_decode($task->tags, true) ?? [],
                    'custom_fields' => json_decode($task->custom_fields, true) ?? [],
                    'dependencies' => json_decode($task->dependencies, true) ?? [],
                    'created_at' => $task->created_at,
                    'updated_at' => $task->updated_at
                ]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Task not found'
            ], 404);
        }
    }

    /**
     * Delete task
     */
    public function deleteTask($id): JsonResponse
    {
        try {
            $task = Task::findOrFail($id);
            $task->delete();

            return response()->json([
                'success' => true,
                'message' => 'Task deleted successfully'
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete task: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update task priority only
     */
    public function updatePriority(Request $request, $id): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'priority' => 'required|in:Low,Medium,High,Urgent'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid priority value'
                ], 422);
            }

            $task = Task::findOrFail($id);
            $task->priority = $request->priority;
            $task->save();

            return response()->json([
                'success' => true,
                'message' => 'Priority updated successfully',
                'data' => ['priority' => $task->priority]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update priority: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update task status only
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'status' => 'required|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid status value'
                ], 422);
            }

            $task = Task::findOrFail($id);
            $task->status = $request->status;
            $task->save();

            return response()->json([
                'success' => true,
                'message' => 'Status updated successfully',
                'data' => ['status' => $task->status]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update task progress only
     */
    public function updateProgress(Request $request, $id): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'progress' => 'required|integer|min:0|max:100'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Progress must be between 0 and 100'
                ], 422);
            }

            $task = Task::findOrFail($id);
            $task->progress = $request->progress;
            $task->save();

            return response()->json([
                'success' => true,
                'message' => 'Progress updated successfully',
                'data' => ['progress' => $task->progress]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update progress: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk update multiple tasks
     */
    public function bulkUpdateTasks(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'tasks' => 'required|array',
                'tasks.*.id' => 'required|integer|exists:tasks,id',
                'tasks.*.priority' => 'nullable|in:Low,Medium,High,Urgent',
                'tasks.*.status' => 'nullable|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks',
                'tasks.*.progress' => 'nullable|integer|min:0|max:100'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $updatedTasks = [];
            $tasks = $request->tasks;

            foreach ($tasks as $taskData) {
                $task = Task::findOrFail($taskData['id']);
                
                if (isset($taskData['priority'])) {
                    $task->priority = $taskData['priority'];
                }
                if (isset($taskData['status'])) {
                    $task->status = $taskData['status'];
                }
                if (isset($taskData['progress'])) {
                    $task->progress = $taskData['progress'];
                }
                
                $task->save();
                $updatedTasks[] = $task->id;
            }

            return response()->json([
                'success' => true,
                'message' => 'Tasks updated successfully',
                'data' => ['updated_task_ids' => $updatedTasks]
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update tasks: ' . $e->getMessage()
            ], 500);
        }
    }
}
?>

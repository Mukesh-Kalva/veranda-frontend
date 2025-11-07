<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TaskUpdateController extends Controller
{
    /**
     * Update task with database persistence
     */
    public function updateTask(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'id' => 'required|integer',
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'start_date' => 'required|date',
                'due_date' => 'required|date|after_or_equal:start_date',
                'priority' => 'required|in:Low,Medium,High,Urgent',
                'status' => 'required|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks',
                'progress' => 'nullable|integer|min:0|max:100',
                'project' => 'nullable|string|max:255',
                'assignees' => 'nullable|array',
                'tags' => 'nullable|array',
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

            $data = $validator->validated();

            // Update the task in database
            $updated = DB::table('tasks')
                ->where('id', $data['id'])
                ->update([
                    'title' => $data['title'],
                    'description' => $data['description'] ?? null,
                    'start_date' => $data['start_date'],
                    'due_date' => $data['due_date'],
                    'priority' => $data['priority'],
                    'status' => $data['status'],
                    'progress' => $data['progress'] ?? 0,
                    'project' => $data['project'] ?? null,
                    'assignees' => json_encode($data['assignees'] ?? []),
                    'tags' => json_encode($data['tags'] ?? []),
                    'custom_fields' => json_encode($data['custom_fields'] ?? []),
                    'dependencies' => json_encode($data['dependencies'] ?? []),
                    'updated_at' => now()
                ]);

            if ($updated) {
                return response()->json([
                    'success' => true,
                    'message' => 'Task updated successfully',
                    'data' => [
                        'id' => $data['id'],
                        'title' => $data['title'],
                        'priority' => $data['priority'],
                        'status' => $data['status'],
                        'progress' => $data['progress'] ?? 0
                    ]
                ]);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Task not found or no changes made'
                ], 404);
            }

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Server error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update task by ID
     */
    public function updateTaskById(Request $request, $id)
    {
        $request->merge(['id' => $id]);
        return $this->updateTask($request);
    }
}
?>

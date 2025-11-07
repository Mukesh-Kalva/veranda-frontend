<?php

/**
 * Add these routes to your routes/web.php file
 * This will fix the 405 Method Not Allowed error
 */

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TaskController;

// Task update routes
Route::post('/api/tasks/update', function (Request $request) {
    try {
        // Get the request data
        $data = $request->all();
        
        // Validate required fields
        $request->validate([
            'id' => 'required|integer',
            'title' => 'required|string|max:255',
            'start_date' => 'required|date',
            'due_date' => 'required|date|after_or_equal:start_date',
            'priority' => 'required|in:Low,Medium,High,Urgent',
            'status' => 'required|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks',
            'progress' => 'nullable|integer|min:0|max:100'
        ]);
        
        // Update the task in database
        DB::table('tasks')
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
        
        return response()->json([
            'success' => true,
            'message' => 'Task updated successfully',
            'data' => [
                'id' => $data['id'],
                'title' => $data['title'],
                'priority' => $data['priority'],
                'status' => $data['status']
            ]
        ]);
        
    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error updating task: ' . $e->getMessage()
        ], 500);
    }
});

// Alternative route for task updates
Route::post('/tasks/update', function (Request $request) {
    return redirect()->route('api.tasks.update');
});

// Task update by ID
Route::post('/api/tasks/{id}', function (Request $request, $id) {
    try {
        $data = $request->all();
        $data['id'] = $id; // Ensure ID is set
        
        // Update the task
        DB::table('tasks')
            ->where('id', $id)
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
        
        return response()->json([
            'success' => true,
            'message' => 'Task updated successfully',
            'data' => ['id' => $id]
        ]);
        
    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error updating task: ' . $e->getMessage()
        ], 500);
    }
});

// Task update by ID (alternative)
Route::post('/tasks/{id}', function (Request $request, $id) {
    return redirect()->route('api.tasks.update', ['id' => $id]);
});
?>

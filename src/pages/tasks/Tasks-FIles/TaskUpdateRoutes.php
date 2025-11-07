<?php

/**
 * Laravel Routes for Task Updates
 * Add these routes to your routes/web.php or routes/api.php
 */

use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// Task Update Routes
Route::group(['prefix' => 'api/tasks', 'middleware' => ['auth', 'web']], function () {
    
    // Update task
    Route::post('/update', [TaskController::class, 'updateTask']);
    
    // Get task by ID
    Route::get('/{id}', [TaskController::class, 'getTask']);
    
    // Delete task
    Route::delete('/{id}', [TaskController::class, 'deleteTask']);
    
    // Bulk update tasks
    Route::post('/bulk-update', [TaskController::class, 'bulkUpdateTasks']);
    
    // Update task priority
    Route::patch('/{id}/priority', [TaskController::class, 'updatePriority']);
    
    // Update task status
    Route::patch('/{id}/status', [TaskController::class, 'updateStatus']);
    
    // Update task progress
    Route::patch('/{id}/progress', [TaskController::class, 'updateProgress']);
    
    // Update task assignees
    Route::patch('/{id}/assignees', [TaskController::class, 'updateAssignees']);
    
    // Update task dependencies
    Route::patch('/{id}/dependencies', [TaskController::class, 'updateDependencies']);
});

// Alternative API routes (if using API routes)
Route::group(['prefix' => 'api/v1/tasks', 'middleware' => ['auth:sanctum']], function () {
    Route::post('/update', [TaskController::class, 'updateTask']);
    Route::get('/{id}', [TaskController::class, 'getTask']);
    Route::delete('/{id}', [TaskController::class, 'deleteTask']);
});
?>

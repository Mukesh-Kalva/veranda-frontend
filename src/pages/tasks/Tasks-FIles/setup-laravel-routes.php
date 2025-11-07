<?php

/**
 * Laravel Route Setup Script
 * Run this script to add the task update routes to your Laravel application
 */

// Path to your Laravel routes/web.php file
$routesFile = __DIR__ . '/../../../../routes/web.php';

// Check if the file exists
if (!file_exists($routesFile)) {
    echo "❌ Laravel routes/web.php file not found at: $routesFile\n";
    echo "Please update the path in this script to point to your routes/web.php file.\n";
    exit(1);
}

// Read the current routes file
$currentRoutes = file_get_contents($routesFile);

// Check if our routes are already added
if (strpos($currentRoutes, '// Task update routes') !== false) {
    echo "✅ Task update routes are already added to routes/web.php\n";
    exit(0);
}

// Add our routes to the file
$newRoutes = '
// Task update routes - Added by setup script
Route::post(\'/api/tasks/update\', function (Request $request) {
    try {
        $data = $request->all();
        
        // Validate required fields
        $request->validate([
            \'id\' => \'required|integer\',
            \'title\' => \'required|string|max:255\',
            \'start_date\' => \'required|date\',
            \'due_date\' => \'required|date|after_or_equal:start_date\',
            \'priority\' => \'required|in:Low,Medium,High,Urgent\',
            \'status\' => \'required|in:Open Tasks,Active Tasks,Archive Tasks,Completed Tasks\',
            \'progress\' => \'nullable|integer|min:0|max:100\'
        ]);
        
        // Update the task in database
        DB::table(\'tasks\')
            ->where(\'id\', $data[\'id\'])
            ->update([
                \'title\' => $data[\'title\'],
                \'description\' => $data[\'description\'] ?? null,
                \'start_date\' => $data[\'start_date\'],
                \'due_date\' => $data[\'due_date\'],
                \'priority\' => $data[\'priority\'],
                \'status\' => $data[\'status\'],
                \'progress\' => $data[\'progress\'] ?? 0,
                \'project\' => $data[\'project\'] ?? null,
                \'assignees\' => json_encode($data[\'assignees\'] ?? []),
                \'tags\' => json_encode($data[\'tags\'] ?? []),
                \'custom_fields\' => json_encode($data[\'custom_fields\'] ?? []),
                \'dependencies\' => json_encode($data[\'dependencies\'] ?? []),
                \'updated_at\' => now()
            ]);
        
        return response()->json([
            \'success\' => true,
            \'message\' => \'Task updated successfully\',
            \'data\' => [
                \'id\' => $data[\'id\'],
                \'title\' => $data[\'title\'],
                \'priority\' => $data[\'priority\'],
                \'status\' => $data[\'status\']
            ]
        ]);
        
    } catch (Exception $e) {
        return response()->json([
            \'success\' => false,
            \'message\' => \'Error updating task: \' . $e->getMessage()
        ], 500);
    }
});

// Alternative route for task updates
Route::post(\'/tasks/update\', function (Request $request) {
    return redirect()->route(\'api.tasks.update\');
});

// Task update by ID
Route::post(\'/api/tasks/{id}\', function (Request $request, $id) {
    try {
        $data = $request->all();
        $data[\'id\'] = $id;
        
        // Update the task
        DB::table(\'tasks\')
            ->where(\'id\', $id)
            ->update([
                \'title\' => $data[\'title\'],
                \'description\' => $data[\'description\'] ?? null,
                \'start_date\' => $data[\'start_date\'],
                \'due_date\' => $data[\'due_date\'],
                \'priority\' => $data[\'priority\'],
                \'status\' => $data[\'status\'],
                \'progress\' => $data[\'progress\'] ?? 0,
                \'project\' => $data[\'project\'] ?? null,
                \'assignees\' => json_encode($data[\'assignees\'] ?? []),
                \'tags\' => json_encode($data[\'tags\'] ?? []),
                \'custom_fields\' => json_encode($data[\'custom_fields\'] ?? []),
                \'dependencies\' => json_encode($data[\'dependencies\'] ?? []),
                \'updated_at\' => now()
            ]);
        
        return response()->json([
            \'success\' => true,
            \'message\' => \'Task updated successfully\',
            \'data\' => [\'id\' => $id]
        ]);
        
    } catch (Exception $e) {
        return response()->json([
            \'success\' => false,
            \'message\' => \'Error updating task: \' . $e->getMessage()
        ], 500);
    }
});

// Task update by ID (alternative)
Route::post(\'/tasks/{id}\', function (Request $request, $id) {
    return redirect()->route(\'api.tasks.update\', [\'id\' => $id]);
});
';

// Append the new routes to the file
$updatedRoutes = $currentRoutes . $newRoutes;

// Write the updated routes back to the file
if (file_put_contents($routesFile, $updatedRoutes)) {
    echo "✅ Successfully added task update routes to routes/web.php\n";
    echo "📝 Routes added:\n";
    echo "   - POST /api/tasks/update\n";
    echo "   - POST /tasks/update\n";
    echo "   - POST /api/tasks/{id}\n";
    echo "   - POST /tasks/{id}\n";
    echo "\n🚀 Your task editing should now work with database updates!\n";
} else {
    echo "❌ Failed to write routes to routes/web.php\n";
    echo "Please manually add the routes from routes-web.php to your routes/web.php file.\n";
}
?>

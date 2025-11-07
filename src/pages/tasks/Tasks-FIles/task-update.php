<?php
/**
 * Simple Task Update API
 * Place this file in your web root and access via /task-update.php
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-CSRF-TOKEN, X-Requested-With');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed. Only POST requests are accepted.'
    ]);
    exit();
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON data');
    }
    
    // Validate required fields
    $requiredFields = ['id', 'title', 'start_date', 'due_date', 'priority', 'status'];
    foreach ($requiredFields as $field) {
        if (empty($input[$field])) {
            throw new Exception("Field '{$field}' is required");
        }
    }
    
    // Database connection
    $host = 'localhost';
    $dbname = 'veranda_pro'; // Update with your database name
    $username = 'root'; // Update with your username
    $password = ''; // Update with your password
    
    $pdo = new PDO("mysql:host={$host};dbname={$dbname};charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Prepare update data
    $updateData = [
        'title' => $input['title'],
        'description' => $input['description'] ?? null,
        'start_date' => $input['start_date'],
        'due_date' => $input['due_date'],
        'priority' => $input['priority'],
        'status' => $input['status'],
        'progress' => $input['progress'] ?? 0,
        'project' => $input['project'] ?? null,
        'assignees' => json_encode($input['assignees'] ?? []),
        'tags' => json_encode($input['tags'] ?? []),
        'custom_fields' => json_encode($input['custom_fields'] ?? []),
        'dependencies' => json_encode($input['dependencies'] ?? []),
        'updated_at' => date('Y-m-d H:i:s')
    ];
    
    // Build SQL query
    $setClause = [];
    $params = [];
    
    foreach ($updateData as $field => $value) {
        $setClause[] = "{$field} = ?";
        $params[] = $value;
    }
    
    $params[] = $input['id']; // For WHERE clause
    
    $sql = "UPDATE tasks SET " . implode(', ', $setClause) . " WHERE id = ?";
    
    // Execute update
    $stmt = $pdo->prepare($sql);
    $result = $stmt->execute($params);
    
    if ($result) {
        // Get updated task data
        $selectSql = "SELECT * FROM tasks WHERE id = ?";
        $selectStmt = $pdo->prepare($selectSql);
        $selectStmt->execute([$input['id']]);
        $updatedTask = $selectStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($updatedTask) {
            // Decode JSON fields
            $updatedTask['assignees'] = json_decode($updatedTask['assignees'], true) ?? [];
            $updatedTask['tags'] = json_decode($updatedTask['tags'], true) ?? [];
            $updatedTask['custom_fields'] = json_decode($updatedTask['custom_fields'], true) ?? [];
            $updatedTask['dependencies'] = json_decode($updatedTask['dependencies'], true) ?? [];
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'Task updated successfully',
            'data' => $updatedTask
        ]);
    } else {
        throw new Exception('Failed to update task');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage()
    ]);
}
?>

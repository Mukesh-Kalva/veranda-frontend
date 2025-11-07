<?php

/**
 * Task Update API Controller
 * Handles task updates with database persistence
 */

class TaskUpdateController
{
    private $db;
    private $table = 'tasks';

    public function __construct($database)
    {
        $this->db = $database;
    }

    /**
     * Update task in database
     */
    public function updateTask($taskData)
    {
        try {
            // Validate required fields
            $requiredFields = ['id', 'title', 'start_date', 'due_date', 'priority', 'status'];
            foreach ($requiredFields as $field) {
                if (empty($taskData[$field])) {
                    throw new Exception("Field '{$field}' is required");
                }
            }

            // Prepare update data
            $updateData = [
                'title' => $taskData['title'],
                'description' => $taskData['description'] ?? null,
                'start_date' => $taskData['start_date'],
                'due_date' => $taskData['due_date'],
                'priority' => $taskData['priority'],
                'status' => $taskData['status'],
                'progress' => $taskData['progress'] ?? 0,
                'project' => $taskData['project'] ?? null,
                'assignees' => json_encode($taskData['assignees'] ?? []),
                'tags' => json_encode($taskData['tags'] ?? []),
                'custom_fields' => json_encode($taskData['custom_fields'] ?? []),
                'dependencies' => json_encode($taskData['dependencies'] ?? []),
                'updated_at' => date('Y-m-d H:i:s')
            ];

            // Build SQL query
            $setClause = [];
            $params = [];
            
            foreach ($updateData as $field => $value) {
                $setClause[] = "{$field} = ?";
                $params[] = $value;
            }
            
            $params[] = $taskData['id']; // For WHERE clause
            
            $sql = "UPDATE {$this->table} SET " . implode(', ', $setClause) . " WHERE id = ?";
            
            // Execute update
            $stmt = $this->db->prepare($sql);
            $result = $stmt->execute($params);
            
            if ($result) {
                // Get updated task data
                $updatedTask = $this->getTaskById($taskData['id']);
                
                return [
                    'success' => true,
                    'message' => 'Task updated successfully',
                    'data' => $updatedTask
                ];
            } else {
                throw new Exception('Failed to update task');
            }
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Get task by ID
     */
    private function getTaskById($taskId)
    {
        $sql = "SELECT * FROM {$this->table} WHERE id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$taskId]);
        
        $task = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($task) {
            // Decode JSON fields
            $task['assignees'] = json_decode($task['assignees'], true) ?? [];
            $task['tags'] = json_decode($task['tags'], true) ?? [];
            $task['custom_fields'] = json_decode($task['custom_fields'], true) ?? [];
            $task['dependencies'] = json_decode($task['dependencies'], true) ?? [];
        }
        
        return $task;
    }

    /**
     * Validate task data
     */
    private function validateTaskData($data)
    {
        $errors = [];
        
        // Required fields
        if (empty($data['title'])) {
            $errors[] = 'Title is required';
        }
        
        if (empty($data['start_date'])) {
            $errors[] = 'Start date is required';
        }
        
        if (empty($data['due_date'])) {
            $errors[] = 'Due date is required';
        }
        
        if (empty($data['priority'])) {
            $errors[] = 'Priority is required';
        }
        
        if (empty($data['status'])) {
            $errors[] = 'Status is required';
        }
        
        // Date validation
        if (!empty($data['start_date']) && !empty($data['due_date'])) {
            if (strtotime($data['start_date']) > strtotime($data['due_date'])) {
                $errors[] = 'Start date cannot be after due date';
            }
        }
        
        // Priority validation
        $validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
        if (!empty($data['priority']) && !in_array($data['priority'], $validPriorities)) {
            $errors[] = 'Invalid priority value';
        }
        
        // Status validation
        $validStatuses = ['Open Tasks', 'Active Tasks', 'Archive Tasks', 'Completed Tasks'];
        if (!empty($data['status']) && !in_array($data['status'], $validStatuses)) {
            $errors[] = 'Invalid status value';
        }
        
        // Progress validation
        if (isset($data['progress'])) {
            $progress = (int)$data['progress'];
            if ($progress < 0 || $progress > 100) {
                $errors[] = 'Progress must be between 0 and 100';
            }
        }
        
        return $errors;
    }
}

// API Endpoint Handler
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    try {
        // Get database connection
        $host = 'localhost';
        $dbname = 'your_database_name';
        $username = 'your_username';
        $password = 'your_password';
        
        $pdo = new PDO("mysql:host={$host};dbname={$dbname}", $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Get request data
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            throw new Exception('Invalid JSON data');
        }
        
        // Create controller instance
        $controller = new TaskUpdateController($pdo);
        
        // Validate data
        $errors = $controller->validateTaskData($input);
        if (!empty($errors)) {
            echo json_encode([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $errors
            ]);
            exit;
        }
        
        // Update task
        $result = $controller->updateTask($input);
        
        echo json_encode($result);
        
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Server error: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>

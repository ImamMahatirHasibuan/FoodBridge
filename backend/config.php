<?php
define('DB_HOST', 'localhost');
define('DB_NAME', 'foodbridge');
define('DB_USER', 'root');
define('DB_PASS', ''); // Update with your MySQL password

// JWT Secret (change this in production)
define('JWT_SECRET', 'your-secret-key-change-this-in-production');

function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit;
    }
}

// Error handling
function handleError($message, $code = 500) {
    http_response_code($code);
    echo json_encode(['error' => $message]);
    exit;
}

// Input validation
function validateInput($data, $rules) {
    $errors = [];
    
    foreach ($rules as $field => $rule) {
        if ($rule['required'] && (!isset($data[$field]) || empty($data[$field]))) {
            $errors[] = "Field $field is required";
        }
        
        if (isset($data[$field]) && isset($rule['type'])) {
            switch ($rule['type']) {
                case 'email':
                    if (!filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
                        $errors[] = "Field $field must be a valid email";
                    }
                    break;
                case 'phone':
                    if (!preg_match('/^[\+]?[0-9\-\(\)\s]+$/', $data[$field])) {
                        $errors[] = "Field $field must be a valid phone number";
                    }
                    break;
                case 'int':
                    if (!is_numeric($data[$field])) {
                        $errors[] = "Field $field must be a number";
                    }
                    break;
            }
        }
        
        if (isset($data[$field]) && isset($rule['min_length'])) {
            if (strlen($data[$field]) < $rule['min_length']) {
                $errors[] = "Field $field must be at least {$rule['min_length']} characters";
            }
        }
    }
    
    return $errors;
}
?>
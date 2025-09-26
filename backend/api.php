<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'config.php';
require_once 'auth.php';

$request_method = $_SERVER['REQUEST_METHOD'];
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$script_name = $_SERVER['SCRIPT_NAME'];
$path_info = str_replace($script_name, '', $request_uri);
$path_parts = array_filter(explode('/', trim($path_info, '/')));
$path_parts = array_values($path_parts);

error_log("Request URI: " . $request_uri);
error_log("Script Name: " . $_SERVER['SCRIPT_NAME']);
error_log("Path info after replacement: " . $path_info);
error_log("Path parts: " . print_r($path_parts, true));
error_log("REQUEST_METHOD: " . $_SERVER['REQUEST_METHOD']);

$endpoint = $path_parts[0] ?? '';
$action_or_id = $path_parts[1] ?? '';

error_log("Endpoint: " . $endpoint);
error_log("Action: " . $action_or_id);

switch ($endpoint) {
    case 'auth':
        handleAuth($request_method, $action_or_id);
        break;
    case 'donations':
        handleDonations($request_method, $action_or_id);
        break;
    case 'users':
        handleUsers($request_method, $action_or_id);
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found', 'debug' => ['endpoint' => $endpoint, 'path_parts' => $path_parts]]);
        break;
}

function handleAuth($method, $action) {
    switch ($action) {
        case 'login':
            if ($method === 'POST') {
                login();
            } else {
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
            }
            break;
        case 'register':
            if ($method === 'POST') {
                register();
            } else {
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
            }
            break;
        case 'logout':
            if ($method === 'POST') {
                logout();
            } else {
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
            }
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Auth endpoint not found']);
    }
}

function handleDonations($method, $id = null) {
    switch ($method) {
        case 'GET':
            if ($id) {
                getDonation($id);
            } else {
                getDonations();
            }
            break;
        case 'POST':
            createDonation();
            break;
        case 'PUT':
            if ($id) {
                updateDonation($id);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Donation ID required for update']);
            }
            break;
        case 'DELETE':
            if ($id) {
                deleteDonation($id);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Donation ID required for deletion']);
            }
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
}

function handleUsers($method, $id = null) {
    switch ($method) {
        case 'GET':
            if ($id) {
                getUser($id);
            } else {
                getUsers();
            }
            break;
        case 'PUT':
            if ($id) {
                updateUser($id);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'User ID required for update']);
            }
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
}

function login() {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($data['email']) || !isset($data['password'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Email and password required']);
            return;
        }
        
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? AND is_active = 1");
        $stmt->execute([$data['email']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user && password_verify($data['password'], $user['password_hash'])) {
            $token = generateJWT($user['id']);
            unset($user['password_hash']);
            
            echo json_encode([
                'success' => true,
                'user' => $user,
                'token' => $token
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

function register() {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            return;
        }
        
        $required_fields = ['name', 'email', 'password', 'role', 'phone', 'address'];
        foreach ($required_fields as $field) {
            if (!isset($data[$field]) || empty(trim($data[$field]))) {
                http_response_code(400);
                echo json_encode(['error' => "Field $field is required"]);
                return;
            }
        }
        
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid email format']);
            return;
        }
        
        $valid_roles = ['food_donor', 'food_recipient', 'volunteer'];
        if (!in_array($data['role'], $valid_roles)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid role']);
            return;
        }
        
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$data['email']]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Email already registered']);
            return;
        }
        
        $password_hash = password_hash($data['password'], PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("
            INSERT INTO users (name, email, password_hash, role, phone, address) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        if ($stmt->execute([
            $data['name'],
            $data['email'],
            $password_hash,
            $data['role'],
            $data['phone'],
            $data['address']
        ])) {
            $user_id = $pdo->lastInsertId();
            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
            $stmt->execute([$user_id]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            unset($user['password_hash']);
            
            $token = generateJWT($user_id);
            
            echo json_encode([
                'success' => true,
                'user' => $user,
                'token' => $token
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Registration failed']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

// Add missing logout function 
function logout() {
    // JWT tokens are stateless, so logout is typically handled client-side
    echo json_encode(['success' => true, 'message' => 'Logged out successfully']);
}

// Add missing getDonation function
function getDonation($id) {
    try {
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("
            SELECT d.*, u.name as donor_name, u.phone as donor_phone 
            FROM food_donations d 
            JOIN users u ON d.donor_id = u.id 
            WHERE d.id = ?
        ");
        $stmt->execute([$id]);
        $donation = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($donation) {
            echo json_encode(['success' => true, 'donation' => $donation]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Donation not found']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

function getDonations() {
    try {
        $pdo = getDBConnection();
        
        $pdo->exec("
            UPDATE food_donations 
            SET status = 'expired' 
            WHERE expiry_time IS NOT NULL 
            AND expiry_time <= NOW() 
            AND status = 'available'
        ");
        
        $pdo->exec("UPDATE food_donations SET status = 'available' WHERE status IS NULL OR status = ''");
        
        try {
            $pdo->exec("
                ALTER TABLE food_donations 
                ADD COLUMN IF NOT EXISTS claimed_by INT NULL,
                ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMP NULL,
                ADD COLUMN IF NOT EXISTS volunteer_id INT NULL,
                ADD COLUMN IF NOT EXISTS volunteer_assigned_at TIMESTAMP NULL,
                ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMP NULL,
                ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP NULL,
                ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP NULL,
                ADD COLUMN IF NOT EXISTS expiry_time DATETIME NULL,
                ADD COLUMN IF NOT EXISTS pickup_address VARCHAR(255) NULL
            ");
        } catch (Exception $e) {
            error_log("Column addition warning: " . $e->getMessage());
        }
        
        $sql = "
            SELECT d.*, 
                u.name as donor_name, 
                u.phone as donor_phone,
                u.address as donor_address,
                COALESCE(recipient.name, '') as claimed_by_name,
                COALESCE(recipient.phone, '') as claimed_by_phone,
                COALESCE(recipient.address, '') as claimed_by_address,
                COALESCE(volunteer.name, '') as volunteer_name,
                COALESCE(volunteer.phone, '') as volunteer_phone,
                COALESCE(d.status, 'available') as status,
                COALESCE(NULLIF(d.pickup_address, ''), u.address, 'Address not specified') as pickup_address,
                COALESCE(NULLIF(d.food_type, ''), 'Not specified') as food_type
            FROM food_donations d 
            JOIN users u ON d.donor_id = u.id 
            LEFT JOIN users recipient ON d.claimed_by = recipient.id
            LEFT JOIN users volunteer ON d.volunteer_id = volunteer.id
            WHERE COALESCE(d.status, 'available') NOT IN ('deleted', 'expired')
            ORDER BY d.created_at DESC
        ";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute();
        $donations = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($donations as &$donation) {
            if (empty($donation['status'])) {
                $donation['status'] = 'available';
            }
            $donation['claimed_by_name'] = $donation['claimed_by_name'] ?? '';
            $donation['volunteer_name'] = $donation['volunteer_name'] ?? '';
            $donation['volunteer_phone'] = $donation['volunteer_phone'] ?? '';
            if (empty($donation['pickup_address'])) {
                $donation['pickup_address'] = $donation['donor_address'];
            }
        }
        
        echo json_encode(['success' => true, 'donations' => $donations]);
    } catch (Exception $e) {
        error_log("Database error in getDonations: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'error' => 'Internal server error', 
            'debug' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine()
        ]);
    }
}

function deleteDonation($id) {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        $pdo = getDBConnection();
        
        // Check if user owns this donation or is admin
        $stmt = $pdo->prepare("SELECT * FROM food_donations WHERE id = ?");
        $stmt->execute([$id]);
        $donation = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$donation) {
            http_response_code(404);
            echo json_encode(['error' => 'Donation not found']);
            return;
        }
        
        if ($donation['donor_id'] != $user['id'] && $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Permission denied']);
            return;
        }
        
        $stmt = $pdo->prepare("DELETE FROM food_donations WHERE id = ?");
        if ($stmt->execute([$id])) {
            echo json_encode(['success' => true, 'message' => 'Donation deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete donation']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

// Add missing getUser and getUsers functions
function getUser($id) {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $targetUser = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($targetUser) {
            echo json_encode(['success' => true, 'user' => $targetUser]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'User not found']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

function getUsers() {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        if ($user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Admin access required']);
            return;
        }
        
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("SELECT id, name, email, role, phone, address, is_active, created_at FROM users ORDER BY created_at DESC");
        $stmt->execute();
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'users' => $users]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

// Add missing updateUser function
function updateUser($id) {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        // Users can only update their own profile unless they're admin
        if ($user['id'] != $id && $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Permission denied']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            return;
        }
        
        $pdo = getDBConnection();
        
        $updateFields = [];
        $params = [];
        
        $allowedFields = ['name', 'phone', 'address'];
        if ($user['role'] === 'admin') {
            $allowedFields[] = 'is_active';
            $allowedFields[] = 'role';
        }
        
        foreach ($allowedFields as $field) {
            if (isset($data[$field])) {
                $updateFields[] = "$field = ?";
                $params[] = $data[$field];
            }
        }
        
        if (empty($updateFields)) {
            http_response_code(400);
            echo json_encode(['error' => 'No valid fields to update']);
            return;
        }
        
        $params[] = $id;
        $sql = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE id = ?";
        
        $stmt = $pdo->prepare($sql);
        if ($stmt->execute($params)) {
            echo json_encode(['success' => true, 'message' => 'User updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update user']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error']);
    }
}

function createDonation() {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        if ($user['role'] !== 'food_donor') {
            http_response_code(403);
            echo json_encode(['error' => 'Only food donors can create donations']);
            return;
        }
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            return;
        }
        
        // Debug log the received data
        error_log("Received donation data: " . print_r($data, true));
        
        $required_fields = ['title', 'food_type', 'quantity', 'pickup_start_time', 'expiry_time'];
        foreach ($required_fields as $field) {
            if (!isset($data[$field])) {
                http_response_code(400);
                echo json_encode(['error' => "Field $field is missing"]);
                return;
            }
            
            // For datetime fields, check if they're valid datetime strings
            if (in_array($field, ['pickup_start_time', 'expiry_time'])) {
                if (empty($data[$field]) || $data[$field] === '') {
                    http_response_code(400);
                    echo json_encode(['error' => "Field $field is required"]);
                    return;
                }
                
                // Try to parse the datetime
                try {
                    $testDate = new DateTime($data[$field]);
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(['error' => "Field $field has invalid date format"]);
                    return;
                }
            } else {
                // For other fields, use trim check
                if (empty(trim($data[$field]))) {
                    http_response_code(400);
                    echo json_encode(['error' => "Field $field is required"]);
                    return;
                }
            }
        }
        
        // Validate dates
        $pickupStart = new DateTime($data['pickup_start_time']);
        $expiry = new DateTime($data['expiry_time']);
        $now = new DateTime();
        
        // Calculate pickup end time (2 hours after pickup start)
        $pickupEnd = clone $pickupStart;
        $pickupEnd->add(new DateInterval('PT2H')); // Add 2 hours
        
        if ($pickupStart <= $now) {
            http_response_code(400);
            echo json_encode(['error' => 'Pickup start time must be in the future']);
            return;
        }
        
        if ($expiry <= $pickupEnd) {
            http_response_code(400);
            echo json_encode(['error' => 'Food expiry date must be at least more than 2 hours after the pickup time']);
            return;
        }
        
        $maxExpiry = clone $now;
        $maxExpiry->add(new DateInterval('P30D')); 
        if ($expiry > $maxExpiry) {
            http_response_code(400);
            echo json_encode(['error' => 'Food expiry date cannot be more than 30 days from now']);
            return;
        }
        
        $quantity = intval($data['quantity']);
        if ($quantity <= 0 || $quantity > 1000) {
            http_response_code(400);
            echo json_encode(['error' => 'Quantity must be between 1 and 1000 servings']);
            return;
        }
        
        $pdo = getDBConnection();
        
        $stmt = $pdo->prepare("
            INSERT INTO food_donations (
                donor_id, title, food_type, quantity, description, 
                pickup_address, pickup_start_time, pickup_end_time, expiry_time
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        if ($stmt->execute([
            $user['id'],
            trim($data['title']),
            $data['food_type'],
            $quantity,
            $data['description'] ?? '',
            $data['pickup_address'] ?? $user['address'],
            $data['pickup_start_time'],
            $pickupEnd->format('Y-m-d H:i:s'),
            $data['expiry_time']
        ])) {
            $donation_id = $pdo->lastInsertId();
            
            notifyNearbyRecipients($donation_id);
            
            echo json_encode([
                'success' => true,
                'donation_id' => $donation_id,
                'message' => 'Donation created successfully',
                'pickup_window' => '2 hours'
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create donation']);
        }
    } catch (Exception $e) {
        error_log("Error in createDonation: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error', 'debug' => $e->getMessage()]);
    }
}

function updateDonation($id) {
    try {
        $user = authenticateRequest();
        if (!$user) return;
        
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON data']);
            return;
        }
        
        $pdo = getDBConnection();
        
        // Get the donation
        $stmt = $pdo->prepare("SELECT * FROM food_donations WHERE id = ?");
        $stmt->execute([$id]);
        $donation = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$donation) {
            http_response_code(404);
            echo json_encode(['error' => 'Donation not found']);
            return;
        }
        
        // Handle different actions based on the action parameter
        $action = $data['action'] ?? '';
        
        switch ($action) {
            case 'claim':
                if ($user['role'] !== 'food_recipient') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Only food recipients can claim donations']);
                    return;
                }
                
                if ($donation['status'] !== 'available') {
                    http_response_code(400);
                    echo json_encode(['error' => 'Donation is not available for claiming']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'claimed', claimed_by = ?, claimed_at = NOW() 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$user['id'], $id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Donation claimed successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to claim donation']);
                }
                break;
                
            case 'assign_volunteer':
                if ($user['role'] !== 'volunteer') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Only volunteers can be assigned']);
                    return;
                }
                
                if ($donation['status'] !== 'claimed') {
                    http_response_code(400);
                    echo json_encode(['error' => 'Donation must be claimed before volunteer assignment']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'pickup_assigned', volunteer_id = ?, volunteer_assigned_at = NOW() 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$user['id'], $id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Volunteer assigned successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to assign volunteer']);
                }
                break;
                
            case 'pickup':
                if ($user['role'] !== 'volunteer') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Only volunteers can mark pickup']);
                    return;
                }
                
                if ($donation['status'] !== 'pickup_assigned' || $donation['volunteer_id'] != $user['id']) {
                    http_response_code(403);
                    echo json_encode(['error' => 'You are not assigned to this donation']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'picked_up', picked_up_at = NOW() 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Pickup confirmed successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to confirm pickup']);
                }
                break;
                
            case 'deliver':
                if ($user['role'] !== 'volunteer') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Only volunteers can mark delivery']);
                    return;
                }
                
                if ($donation['status'] !== 'picked_up' || $donation['volunteer_id'] != $user['id']) {
                    http_response_code(403);
                    echo json_encode(['error' => 'You are not assigned to this donation or it has not been picked up']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'delivered', delivered_at = NOW() 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Delivery confirmed successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to confirm delivery']);
                }
                break;
                
            case 'confirm_delivery':
                if ($user['role'] !== 'food_recipient') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Only food recipients can confirm delivery receipt']);
                    return;
                }
                
                if ($donation['status'] !== 'delivered' || $donation['claimed_by'] != $user['id']) {
                    http_response_code(403);
                    echo json_encode(['error' => 'You did not claim this donation or it has not been delivered']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'completed', completed_at = NOW() 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Delivery receipt confirmed successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to confirm delivery receipt']);
                }
                break;
                
            case 'cancel':
                // Allow donor to cancel their own donation or admin to cancel any
                if ($donation['donor_id'] != $user['id'] && $user['role'] !== 'admin') {
                    http_response_code(403);
                    echo json_encode(['error' => 'Permission denied']);
                    return;
                }
                
                if (!in_array($donation['status'], ['available', 'claimed'])) {
                    http_response_code(400);
                    echo json_encode(['error' => 'Cannot cancel donation in current status']);
                    return;
                }
                
                $stmt = $pdo->prepare("
                    UPDATE food_donations 
                    SET status = 'cancelled' 
                    WHERE id = ?
                ");
                
                if ($stmt->execute([$id])) {
                    echo json_encode([
                        'success' => true,
                        'message' => 'Donation cancelled successfully'
                    ]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to cancel donation']);
                }
                break;
                
            default:
                http_response_code(400);
                echo json_encode(['error' => 'Invalid action specified']);
                break;
        }
        
    } catch (Exception $e) {
        error_log("Error in updateDonation: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Internal server error', 'debug' => $e->getMessage()]);
    }
}

function notifyNearbyRecipients($donation_id) {
    try {
        $pdo = getDBConnection();
        
        $stmt = $pdo->prepare("SELECT * FROM food_donations WHERE id = ?");
        $stmt->execute([$donation_id]);
        $donation = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$donation) return;
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE role = 'food_recipient' AND is_active = 1");
        $stmt->execute();
        $recipients = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($recipients as $recipient) {
            createNotification(
                $recipient['id'],
                'new_donation',
                'New Food Donation Available',
                "New {$donation['food_type']} donation available - {$donation['quantity']} servings",
                $donation_id
            );
        }
    } catch (Exception $e) {
        error_log("Error notifying recipients: " . $e->getMessage());
    }
}

function createNotification($user_id, $type, $title, $message, $donation_id = null) {
    try {
        $pdo = getDBConnection();
        $stmt = $pdo->prepare("
            INSERT INTO notifications (user_id, type, title, message, related_donation_id) 
            VALUES (?, ?, ?, ?, ?)
        ");
        $stmt->execute([$user_id, $type, $title, $message, $donation_id]);
    } catch (Exception $e) {
        // Log error but don't stop execution
        error_log("Error creating notification: " . $e->getMessage());
    }
}
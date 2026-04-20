<?php
/**
 * Control Systems API endpoints
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

// Helper function to validate date format (dd-mm-yyyy)
function validateDateFormat($date) {
    $pattern = '/^(\d{2})-(\d{2})-(\d{4})$/';
    if (!preg_match($pattern, $date)) {
        return false;
    }
    
    $parts = explode('-', $date);
    $day = $parts[0];
    $month = $parts[1];
    $year = $parts[2];
    
    return checkdate($month, $day, $year);
}

switch ($method) {
    case 'GET':
        // Get control systems with optional filtering
        $plant_id = isset($_GET['plant_id']) ? $_GET['plant_id'] : null;
        $facility_id = isset($_GET['facility_id']) ? $_GET['facility_id'] : null;
        
        $query = "SELECT cs.*, p.name as plant_name, f.name as facility_name 
                  FROM control_systems cs 
                  LEFT JOIN plants p ON cs.plant_id = p.id 
                  LEFT JOIN facilities f ON cs.facility_id = f.id";
        
        $conditions = [];
        $params = [];
        
        if ($plant_id) {
            $conditions[] = "cs.plant_id = ?";
            $params[] = $plant_id;
        }
        
        if ($facility_id) {
            $conditions[] = "cs.facility_id = ?";
            $params[] = $facility_id;
        }
        
        if (!empty($conditions)) {
            $query .= " WHERE " . implode(" AND ", $conditions);
        }
        
        $query .= " ORDER BY p.name, f.name, cs.name";
        
        $stmt = $db->prepare($query);
        $stmt->execute($params);
        $control_systems = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'data' => $control_systems]);
        break;
        
    case 'POST':
        // Add new control system
        if (!isset($input['name']) || !isset($input['plant_id']) || !isset($input['facility_id']) || 
            !isset($input['t2']) || !isset($input['t1']) ||
            empty(trim($input['name'])) || empty($input['plant_id']) || empty($input['facility_id']) ||
            empty($input['t2']) || empty($input['t1'])) {
            http_response_code(400);
            echo json_encode(['error' => 'All fields are required']);
            exit();
        }
        
        $name = trim($input['name']);
        $plant_id = $input['plant_id'];
        $facility_id = $input['facility_id'];
        $t2 = $input['t2'];
        $t1 = $input['t1'];
        
        // Validate date formats
        if (!validateDateFormat($t2) || !validateDateFormat($t1)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid date format. Use dd-mm-yyyy']);
            exit();
        }
        
        try {
            $query = "INSERT INTO control_systems (plant_id, facility_id, name, t2, t1) VALUES (?, ?, ?, ?, ?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$plant_id, $facility_id, $name, $t2, $t1]);
            
            $cs_id = $db->lastInsertId();
            echo json_encode(['success' => true, 'data' => [
                'id' => $cs_id, 
                'plant_id' => $plant_id, 
                'facility_id' => $facility_id, 
                'name' => $name, 
                't2' => $t2, 
                't1' => $t1
            ]]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to add control system']);
        }
        break;
        
    case 'PUT':
        // Update control system
        if (!isset($input['id']) || !isset($input['name']) || !isset($input['plant_id']) || 
            !isset($input['facility_id']) || !isset($input['t2']) || !isset($input['t1']) ||
            empty(trim($input['name'])) || empty($input['plant_id']) || empty($input['facility_id']) ||
            empty($input['t2']) || empty($input['t1'])) {
            http_response_code(400);
            echo json_encode(['error' => 'All fields are required']);
            exit();
        }
        
        $id = $input['id'];
        $name = trim($input['name']);
        $plant_id = $input['plant_id'];
        $facility_id = $input['facility_id'];
        $t2 = $input['t2'];
        $t1 = $input['t1'];
        
        // Validate date formats
        if (!validateDateFormat($t2) || !validateDateFormat($t1)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid date format. Use dd-mm-yyyy']);
            exit();
        }
        
        try {
            $query = "UPDATE control_systems SET plant_id = ?, facility_id = ?, name = ?, t2 = ?, t1 = ? WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$plant_id, $facility_id, $name, $t2, $t1, $id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'data' => [
                    'id' => $id, 
                    'plant_id' => $plant_id, 
                    'facility_id' => $facility_id, 
                    'name' => $name, 
                    't2' => $t2, 
                    't1' => $t1
                ]]);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Control system not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update control system']);
        }
        break;
        
    case 'DELETE':
        // Delete control system
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Control system ID is required']);
            exit();
        }
        
        $id = $input['id'];
        
        try {
            $query = "DELETE FROM control_systems WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'message' => 'Control system deleted successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Control system not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete control system']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}
?>
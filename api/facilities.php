<?php
/**
 * Facilities API endpoints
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

switch ($method) {
    case 'GET':
        // Get all facilities with plant names
        $query = "SELECT f.*, p.name as plant_name 
                  FROM facilities f 
                  LEFT JOIN plants p ON f.plant_id = p.id 
                  ORDER BY p.name, f.name";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $facilities = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'data' => $facilities]);
        break;
        
    case 'POST':
        // Add new facility
        if (!isset($input['name']) || !isset($input['plant_id']) || 
            empty(trim($input['name'])) || empty($input['plant_id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Facility name and plant ID are required']);
            exit();
        }
        
        $name = trim($input['name']);
        $plant_id = $input['plant_id'];
        
        try {
            $query = "INSERT INTO facilities (plant_id, name) VALUES (?, ?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$plant_id, $name]);
            
            $facility_id = $db->lastInsertId();
            echo json_encode(['success' => true, 'data' => ['id' => $facility_id, 'plant_id' => $plant_id, 'name' => $name]]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to add facility']);
        }
        break;
        
    case 'PUT':
        // Update facility
        if (!isset($input['id']) || !isset($input['name']) || !isset($input['plant_id']) || 
            empty(trim($input['name'])) || empty($input['plant_id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Facility ID, name, and plant ID are required']);
            exit();
        }
        
        $id = $input['id'];
        $name = trim($input['name']);
        $plant_id = $input['plant_id'];
        
        try {
            $query = "UPDATE facilities SET plant_id = ?, name = ? WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$plant_id, $name, $id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'data' => ['id' => $id, 'plant_id' => $plant_id, 'name' => $name]]);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Facility not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to update facility']);
        }
        break;
        
    case 'DELETE':
        // Delete facility
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Facility ID is required']);
            exit();
        }
        
        $id = $input['id'];
        
        try {
            // Check if facility is in use
            $checkQuery = "SELECT COUNT(*) as count FROM control_systems WHERE facility_id = ?";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->execute([$id]);
            $result = $checkStmt->fetch();
            
            if ($result['count'] > 0) {
                http_response_code(409);
                echo json_encode(['error' => 'Cannot delete facility: it has associated control systems']);
                exit();
            }
            
            $query = "DELETE FROM facilities WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'message' => 'Facility deleted successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Facility not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete facility']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}
?>
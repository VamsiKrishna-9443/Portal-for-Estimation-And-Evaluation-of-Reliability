<?php
/**
 * Plants API endpoints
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
        // Get all plants
        $query = "SELECT * FROM plants ORDER BY name";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $plants = $stmt->fetchAll();
        
        echo json_encode(['success' => true, 'data' => $plants]);
        break;
        
    case 'POST':
        // Add new plant
        if (!isset($input['name']) || empty(trim($input['name']))) {
            http_response_code(400);
            echo json_encode(['error' => 'Plant name is required']);
            exit();
        }
        
        $name = trim($input['name']);
        
        try {
            $query = "INSERT INTO plants (name) VALUES (?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$name]);
            
            $plant_id = $db->lastInsertId();
            echo json_encode(['success' => true, 'data' => ['id' => $plant_id, 'name' => $name]]);
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) { // Duplicate entry
                http_response_code(409);
                echo json_encode(['error' => 'Plant name already exists']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to add plant']);
            }
        }
        break;
        
    case 'PUT':
        // Update plant
        if (!isset($input['id']) || !isset($input['name']) || empty(trim($input['name']))) {
            http_response_code(400);
            echo json_encode(['error' => 'Plant ID and name are required']);
            exit();
        }
        
        $id = $input['id'];
        $name = trim($input['name']);
        
        try {
            $query = "UPDATE plants SET name = ? WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$name, $id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'data' => ['id' => $id, 'name' => $name]]);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Plant not found']);
            }
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) {
                http_response_code(409);
                echo json_encode(['error' => 'Plant name already exists']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to update plant']);
            }
        }
        break;
        
    case 'DELETE':
        // Delete plant
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Plant ID is required']);
            exit();
        }
        
        $id = $input['id'];
        
        try {
            // Check if plant is in use
            $checkQuery = "SELECT COUNT(*) as count FROM facilities WHERE plant_id = ?";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->execute([$id]);
            $result = $checkStmt->fetch();
            
            if ($result['count'] > 0) {
                http_response_code(409);
                echo json_encode(['error' => 'Cannot delete plant: it has associated facilities']);
                exit();
            }
            
            $query = "DELETE FROM plants WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$id]);
            
            if ($stmt->rowCount() > 0) {
                echo json_encode(['success' => true, 'message' => 'Plant deleted successfully']);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Plant not found']);
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to delete plant']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        break;
}
?>
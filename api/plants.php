<?php
require_once '../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Get all plants
            $stmt = $pdo->query("SELECT * FROM plants ORDER BY name");
            $plants = $stmt->fetchAll();
            echo json_encode([
                'success' => true,
                'data' => $plants
            ]);
            break;

        case 'POST':
            // Create new plant
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['name'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Plant name is required'
                ]);
                break;
            }

            $stmt = $pdo->prepare("INSERT INTO plants (name) VALUES (?)");
            $stmt->execute([$data['name']]);
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'id' => $pdo->lastInsertId(),
                    'name' => $data['name']
                ],
                'message' => 'Plant added successfully'
            ]);
            break;

        case 'PUT':
            // Update plant
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id']) || empty($data['name'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Plant ID and name are required'
                ]);
                break;
            }

            $stmt = $pdo->prepare("UPDATE plants SET name = ? WHERE id = ?");
            $stmt->execute([$data['name'], $data['id']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Plant updated successfully'
            ]);
            break;

        case 'DELETE':
            // Delete plant
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Plant ID is required'
                ]);
                break;
            }

            // Check if plant is in use
            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM facilities WHERE plant_id = ?");
            $stmt->execute([$data['id']]);
            $facilityCount = $stmt->fetch()['count'];

            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM control_systems WHERE plant_id = ?");
            $stmt->execute([$data['id']]);
            $csCount = $stmt->fetch()['count'];

            if ($facilityCount > 0 || $csCount > 0) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Cannot delete: plant in use'
                ]);
                break;
            }

            $stmt = $pdo->prepare("DELETE FROM plants WHERE id = ?");
            $stmt->execute([$data['id']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Plant deleted successfully'
            ]);
            break;

        default:
            http_response_code(405);
            echo json_encode([
                'success' => false,
                'error' => 'Method not allowed'
            ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>

<?php
require_once '../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Get all facilities with plant information
            $stmt = $pdo->query("
                SELECT f.*, p.name as plant_name 
                FROM facilities f 
                LEFT JOIN plants p ON f.plant_id = p.id 
                ORDER BY p.name, f.name
            ");
            $facilities = $stmt->fetchAll();
            echo json_encode([
                'success' => true,
                'data' => $facilities
            ]);
            break;

        case 'POST':
            // Create new facility
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['name']) || empty($data['plant_id'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Facility name and plant ID are required'
                ]);
                break;
            }

            $stmt = $pdo->prepare("INSERT INTO facilities (plant_id, name) VALUES (?, ?)");
            $stmt->execute([$data['plant_id'], $data['name']]);
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'id' => $pdo->lastInsertId(),
                    'plant_id' => $data['plant_id'],
                    'name' => $data['name']
                ],
                'message' => 'Facility added successfully'
            ]);
            break;

        case 'PUT':
            // Update facility
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id']) || empty($data['name']) || empty($data['plant_id'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Facility ID, name, and plant ID are required'
                ]);
                break;
            }

            // Check if plant changed
            $stmt = $pdo->prepare("SELECT plant_id FROM facilities WHERE id = ?");
            $stmt->execute([$data['id']]);
            $oldPlantId = $stmt->fetch()['plant_id'];

            $stmt = $pdo->prepare("UPDATE facilities SET plant_id = ?, name = ? WHERE id = ?");
            $stmt->execute([$data['plant_id'], $data['name'], $data['id']]);

            // If plant changed, update all control systems using this facility
            if ($oldPlantId != $data['plant_id']) {
                $stmt = $pdo->prepare("UPDATE control_systems SET plant_id = ? WHERE facility_id = ?");
                $stmt->execute([$data['plant_id'], $data['id']]);
            }
            
            echo json_encode([
                'success' => true,
                'message' => 'Facility updated successfully'
            ]);
            break;

        case 'DELETE':
            // Delete facility
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Facility ID is required'
                ]);
                break;
            }

            // Check if facility is in use
            $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM control_systems WHERE facility_id = ?");
            $stmt->execute([$data['id']]);
            $count = $stmt->fetch()['count'];

            if ($count > 0) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Cannot delete: facility in use'
                ]);
                break;
            }

            $stmt = $pdo->prepare("DELETE FROM facilities WHERE id = ?");
            $stmt->execute([$data['id']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Facility deleted successfully'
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

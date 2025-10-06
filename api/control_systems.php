<?php
require_once '../config.php';

$pdo = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Get control systems with optional filtering
            $plantId = isset($_GET['plant_id']) ? $_GET['plant_id'] : null;
            $facilityId = isset($_GET['facility_id']) ? $_GET['facility_id'] : null;

            $sql = "
                SELECT cs.*, p.name as plant_name, f.name as facility_name 
                FROM control_systems cs 
                LEFT JOIN plants p ON cs.plant_id = p.id 
                LEFT JOIN facilities f ON cs.facility_id = f.id 
                WHERE 1=1
            ";
            
            $params = [];
            if ($plantId) {
                $sql .= " AND cs.plant_id = ?";
                $params[] = $plantId;
            }
            if ($facilityId) {
                $sql .= " AND cs.facility_id = ?";
                $params[] = $facilityId;
            }
            
            $sql .= " ORDER BY cs.name";

            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $controlSystems = $stmt->fetchAll();
            
            echo json_encode([
                'success' => true,
                'data' => $controlSystems
            ]);
            break;

        case 'POST':
            // Create new control system
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['name']) || empty($data['plant_id']) || 
                empty($data['facility_id']) || empty($data['t2']) || empty($data['t1'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'All fields are required (name, plant_id, facility_id, t2, t1)'
                ]);
                break;
            }

            $stmt = $pdo->prepare("
                INSERT INTO control_systems (plant_id, facility_id, name, t2, t1) 
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $data['plant_id'],
                $data['facility_id'],
                $data['name'],
                $data['t2'],
                $data['t1']
            ]);
            
            echo json_encode([
                'success' => true,
                'data' => [
                    'id' => $pdo->lastInsertId(),
                    'plant_id' => $data['plant_id'],
                    'facility_id' => $data['facility_id'],
                    'name' => $data['name'],
                    't2' => $data['t2'],
                    't1' => $data['t1']
                ],
                'message' => 'Control System added successfully'
            ]);
            break;

        case 'PUT':
            // Update control system
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id']) || empty($data['name']) || empty($data['plant_id']) || 
                empty($data['facility_id']) || empty($data['t2']) || empty($data['t1'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'All fields are required'
                ]);
                break;
            }

            $stmt = $pdo->prepare("
                UPDATE control_systems 
                SET plant_id = ?, facility_id = ?, name = ?, t2 = ?, t1 = ? 
                WHERE id = ?
            ");
            $stmt->execute([
                $data['plant_id'],
                $data['facility_id'],
                $data['name'],
                $data['t2'],
                $data['t1'],
                $data['id']
            ]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Control System updated successfully'
            ]);
            break;

        case 'DELETE':
            // Delete control system
            $data = json_decode(file_get_contents('php://input'), true);
            
            if (empty($data['id'])) {
                http_response_code(400);
                echo json_encode([
                    'success' => false,
                    'error' => 'Control System ID is required'
                ]);
                break;
            }

            $stmt = $pdo->prepare("DELETE FROM control_systems WHERE id = ?");
            $stmt->execute([$data['id']]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Control System deleted successfully'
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

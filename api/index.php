<?php
/**
 * API Router - Main entry point for API requests
 * This file routes requests to the appropriate endpoint
 */

// Get the requested resource
$request_uri = $_SERVER['REQUEST_URI'];
$script_name = dirname($_SERVER['SCRIPT_NAME']);
$path = str_replace($script_name, '', $request_uri);
$path = trim($path, '/');

// Remove query string if present
if (($pos = strpos($path, '?')) !== false) {
    $path = substr($path, 0, $pos);
}

// Route to appropriate endpoint
if (strpos($path, 'api/plants') !== false) {
    require_once 'plants.php';
} elseif (strpos($path, 'api/facilities') !== false) {
    require_once 'facilities.php';
} elseif (strpos($path, 'api/control_systems') !== false) {
    require_once 'control_systems.php';
} else {
    header('Content-Type: application/json');
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'error' => 'Endpoint not found',
        'available_endpoints' => [
            '/api/plants',
            '/api/facilities',
            '/api/control_systems'
        ]
    ]);
}
?>

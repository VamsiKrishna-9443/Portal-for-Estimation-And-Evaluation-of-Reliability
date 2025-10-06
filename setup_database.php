<?php
/**
 * Database Setup Script
 * Run this file once to create the database and tables
 * Access via: http://localhost/your-project/setup_database.php
 */

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'peer_db');

try {
    // First, connect without specifying database to create it
    $pdo = new PDO("mysql:host=" . DB_HOST, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create database if not exists
    $pdo->exec("CREATE DATABASE IF NOT EXISTS " . DB_NAME . " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "✓ Database '" . DB_NAME . "' created or already exists<br>";
    
    // Now connect to the database
    $pdo->exec("USE " . DB_NAME);
    
    // Read and execute SQL file
    $sql = file_get_contents('database.sql');
    
    // Split SQL into individual statements
    $statements = array_filter(
        array_map('trim', explode(';', $sql)),
        function($stmt) {
            return !empty($stmt) && !preg_match('/^\s*--/', $stmt);
        }
    );
    
    // Execute each statement
    foreach ($statements as $statement) {
        if (!empty(trim($statement))) {
            try {
                $pdo->exec($statement);
            } catch (PDOException $e) {
                // Ignore errors if tables already exist
                if (strpos($e->getMessage(), 'already exists') === false) {
                    throw $e;
                }
            }
        }
    }
    
    echo "✓ Tables created successfully<br>";
    echo "✓ Sample data inserted<br>";
    echo "<br>";
    echo "<strong style='color: green;'>Database setup completed successfully!</strong><br>";
    echo "<br>";
    echo "You can now use the application. Go to: <a href='index.php'>index.php</a><br>";
    echo "<br>";
    echo "<hr>";
    echo "<strong>Note:</strong> For security reasons, delete this file (setup_database.php) after setup is complete.";
    
} catch (PDOException $e) {
    echo "<strong style='color: red;'>Error:</strong> " . $e->getMessage() . "<br>";
    echo "<br>";
    echo "<strong>Troubleshooting:</strong><br>";
    echo "1. Make sure XAMPP MySQL is running<br>";
    echo "2. Check if the database credentials in config.php are correct<br>";
    echo "3. Verify that the user has permission to create databases<br>";
}
?>

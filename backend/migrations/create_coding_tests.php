<?php
include_once __DIR__ . '/../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    die("Database connection failed.\n");
}

$sql = "CREATE TABLE IF NOT EXISTS coding_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    overall_score INT NOT NULL,
    html_score INT DEFAULT 0,
    php_score INT DEFAULT 0,
    java_score INT DEFAULT 0,
    total_tests_passed INT DEFAULT 0,
    total_tests INT DEFAULT 0,
    time_spent_seconds INT DEFAULT 0,
    submitted_code JSON DEFAULT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);";

try {
    $db->exec($sql);
    echo "TABLE_CREATED_SUCCESSFULLY\n";
} catch (PDOException $e) {
    echo "Error creating table: " . $e->getMessage() . "\n";
}

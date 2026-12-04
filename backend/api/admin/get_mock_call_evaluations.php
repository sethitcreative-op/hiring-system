<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit();
}

try {
    // Ensure table exists
    $createTableQuery = "CREATE TABLE IF NOT EXISTS mock_call_evaluations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        applicant_id INT NOT NULL UNIQUE,
        evaluator_name VARCHAR(150) NOT NULL,
        clarity_of_english INT DEFAULT 0,
        pronunciation_enunciation INT DEFAULT 0,
        consistency INT DEFAULT 0,
        confidence INT DEFAULT 0,
        communication_skills INT DEFAULT 0,
        call_guidance_flow INT DEFAULT 0,
        total_score INT DEFAULT 0,
        interpretation VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
    )";
    $db->exec($createTableQuery);

    $query = "SELECT 
        a.id AS applicant_id,
        a.first_name,
        a.last_name,
        a.email,
        a.phone_number,
        a.created_at AS applicant_created_at,
        m.id AS evaluation_id,
        m.evaluator_name,
        m.clarity_of_english,
        m.pronunciation_enunciation,
        m.consistency,
        m.confidence,
        m.communication_skills,
        m.call_guidance_flow,
        m.total_score,
        m.interpretation,
        m.notes,
        m.created_at AS evaluation_date
    FROM applicants a
    LEFT JOIN mock_call_evaluations m ON a.id = m.applicant_id
    ORDER BY a.created_at DESC";

    $stmt = $db->prepare($query);
    $stmt->execute();
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["status" => "success", "data" => $data]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

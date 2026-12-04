<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->applicant_id)) {
    // Check if table exists, create if not
    $tableCheck = "CREATE TABLE IF NOT EXISTS coding_tests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        applicant_id INT NOT NULL,
        overall_score INT NOT NULL,
        html_score INT DEFAULT 0,
        php_score INT DEFAULT 0,
        java_score INT DEFAULT 0,
        total_tests_passed INT DEFAULT 0,
        total_tests INT DEFAULT 0,
        time_spent_seconds INT DEFAULT 0,
        is_time_exceeded TINYINT(1) DEFAULT 0,
        started_at TIMESTAMP NULL DEFAULT NULL,
        submitted_code JSON DEFAULT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
    );";
    $db->exec($tableCheck);

    // Ensure columns exist if table was already created earlier
    try {
        $c1 = $db->query("SHOW COLUMNS FROM coding_tests LIKE 'is_time_exceeded'");
        if ($c1 && $c1->rowCount() === 0) {
            $db->exec("ALTER TABLE coding_tests ADD COLUMN is_time_exceeded TINYINT(1) DEFAULT 0");
        }
        $c2 = $db->query("SHOW COLUMNS FROM coding_tests LIKE 'started_at'");
        if ($c2 && $c2->rowCount() === 0) {
            $db->exec("ALTER TABLE coding_tests ADD COLUMN started_at TIMESTAMP NULL DEFAULT NULL");
        }
    } catch (PDOException $e) {}

    $overallScore = isset($data->overall_score) ? (int)$data->overall_score : 100;
    $htmlScore = isset($data->html_score) ? (int)$data->html_score : 100;
    $phpScore = isset($data->php_score) ? (int)$data->php_score : 100;
    $javaScore = isset($data->java_score) ? (int)$data->java_score : 100;
    $passed = isset($data->total_tests_passed) ? (int)$data->total_tests_passed : 3;
    $total = isset($data->total_tests) ? (int)$data->total_tests : 3;
    $timeSpent = isset($data->time_spent_seconds) ? (int)$data->time_spent_seconds : 0;
    $isExceeded = ($timeSpent >= 2700 || !empty($data->is_time_exceeded)) ? 1 : 0;
    $submittedCode = isset($data->submitted_code) ? (is_string($data->submitted_code) ? $data->submitted_code : json_encode($data->submitted_code)) : null;

    // Retrieve started_at from active session if present
    $startedAt = null;
    try {
        $sessQuery = $db->prepare("SELECT started_at FROM coding_assessment_sessions WHERE applicant_id = :id LIMIT 1");
        $sessQuery->bindParam(":id", $data->applicant_id);
        $sessQuery->execute();
        if ($sRow = $sessQuery->fetch(PDO::FETCH_ASSOC)) {
            $startedAt = $sRow['started_at'];
        }
    } catch (PDOException $e) {}

    $query = "INSERT INTO coding_tests 
              (applicant_id, overall_score, html_score, php_score, java_score, total_tests_passed, total_tests, time_spent_seconds, is_time_exceeded, started_at, submitted_code) 
              VALUES 
              (:applicant_id, :overall_score, :html_score, :php_score, :java_score, :total_tests_passed, :total_tests, :time_spent_seconds, :is_time_exceeded, :started_at, :submitted_code)";
              
    $stmt = $db->prepare($query);

    $stmt->bindParam(":applicant_id", $data->applicant_id);
    $stmt->bindParam(":overall_score", $overallScore);
    $stmt->bindParam(":html_score", $htmlScore);
    $stmt->bindParam(":php_score", $phpScore);
    $stmt->bindParam(":java_score", $javaScore);
    $stmt->bindParam(":total_tests_passed", $passed);
    $stmt->bindParam(":total_tests", $total);
    $stmt->bindParam(":time_spent_seconds", $timeSpent);
    $stmt->bindParam(":is_time_exceeded", $isExceeded);
    $stmt->bindParam(":started_at", $startedAt);
    $stmt->bindParam(":submitted_code", $submittedCode);

    if ($stmt->execute()) {
        $insertId = $db->lastInsertId();

        // Update coding_assessment_sessions to completed
        try {
            $upSess = $db->prepare("UPDATE coding_assessment_sessions 
                                    SET status = 'completed', 
                                        time_spent_seconds = :timeSpent, 
                                        is_time_exceeded = :isExceeded, 
                                        last_heartbeat = CURRENT_TIMESTAMP 
                                    WHERE applicant_id = :id");
            $upSess->bindParam(":timeSpent", $timeSpent);
            $upSess->bindParam(":isExceeded", $isExceeded);
            $upSess->bindParam(":id", $data->applicant_id);
            $upSess->execute();
        } catch (PDOException $e) {}

        http_response_code(201);
        echo json_encode([
            "message" => "Developer practical assessment successfully submitted.", 
            "id" => $insertId,
            "time_spent_seconds" => $timeSpent,
            "is_time_exceeded" => (bool)$isExceeded
        ]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to submit coding assessment."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Applicant ID is required."]);
}
?>

<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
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
    echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
    exit();
}

// 1. Ensure coding_assessment_sessions table exists
$createTableSQL = "CREATE TABLE IF NOT EXISTS coding_assessment_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL UNIQUE,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    time_spent_seconds INT DEFAULT 0,
    time_limit_seconds INT DEFAULT 2700,
    is_time_exceeded TINYINT(1) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'in_progress',
    checklist JSON DEFAULT NULL,
    candidate_notes TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);";

try {
    $db->exec($createTableSQL);
} catch (PDOException $e) {
    // If foreign key constraint or table fails, log silently
}

// 2. Also ensure coding_tests has started_at and is_time_exceeded columns
try {
    $colCheck1 = $db->query("SHOW COLUMNS FROM coding_tests LIKE 'is_time_exceeded'");
    if ($colCheck1 && $colCheck1->rowCount() === 0) {
        $db->exec("ALTER TABLE coding_tests ADD COLUMN is_time_exceeded TINYINT(1) DEFAULT 0");
    }
    $colCheck2 = $db->query("SHOW COLUMNS FROM coding_tests LIKE 'started_at'");
    if ($colCheck2 && $colCheck2->rowCount() === 0) {
        $db->exec("ALTER TABLE coding_tests ADD COLUMN started_at TIMESTAMP NULL DEFAULT NULL");
    }
} catch (PDOException $e) {
    // ignore
}

// Read input (handles both JSON POST body and GET query params)
$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput);

$applicant_id = null;
$action = 'get_status';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $applicant_id = isset($_GET['applicant_id']) ? (int)$_GET['applicant_id'] : null;
    $action = isset($_GET['action']) ? $_GET['action'] : 'get_status';
} else {
    $applicant_id = isset($data->applicant_id) ? (int)$data->applicant_id : (isset($_GET['applicant_id']) ? (int)$_GET['applicant_id'] : null);
    $action = isset($data->action) ? $data->action : (isset($_GET['action']) ? $_GET['action'] : 'sync');
}

if (!$applicant_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Applicant ID is required."]);
    exit();
}

$TIME_LIMIT_SECONDS = 2700; // 45 minutes

try {
    // Check if test is already completed in coding_tests
    $completedCheck = $db->prepare("SELECT id, time_spent_seconds, completed_at, submitted_code, is_time_exceeded FROM coding_tests WHERE applicant_id = :id ORDER BY completed_at DESC LIMIT 1");
    $completedCheck->bindParam(":id", $applicant_id);
    $completedCheck->execute();
    $completedTest = $completedCheck->fetch(PDO::FETCH_ASSOC);

    if ($completedTest) {
        echo json_encode([
            "status" => "completed",
            "is_completed" => true,
            "time_spent_seconds" => (int)$completedTest['time_spent_seconds'],
            "is_time_exceeded" => (bool)$completedTest['is_time_exceeded'],
            "completed_at" => $completedTest['completed_at']
        ]);
        exit();
    }

    // ── ACTION: START ───────────────────────────────────────────
    if ($action === 'start') {
        // ALWAYS reset or create a fresh assessment session with full 45 minutes (2700 seconds)
        $sessionStmt = $db->prepare("SELECT id FROM coding_assessment_sessions WHERE applicant_id = :id LIMIT 1");
        $sessionStmt->bindParam(":id", $applicant_id);
        $sessionStmt->execute();
        $session = $sessionStmt->fetch(PDO::FETCH_ASSOC);

        if ($session) {
            // Fresh start: reset existing session to 0 elapsed and full 45 mins
            $resetStmt = $db->prepare("UPDATE coding_assessment_sessions 
                                        SET started_at = CURRENT_TIMESTAMP, 
                                            last_heartbeat = CURRENT_TIMESTAMP, 
                                            time_spent_seconds = 0, 
                                            time_limit_seconds = :limit, 
                                            is_time_exceeded = 0, 
                                            status = 'in_progress',
                                            checklist = NULL,
                                            candidate_notes = ''
                                        WHERE applicant_id = :id");
            $resetStmt->bindParam(":limit", $TIME_LIMIT_SECONDS);
            $resetStmt->bindParam(":id", $applicant_id);
            $resetStmt->execute();
        } else {
            // Create new fresh session
            $insertStmt = $db->prepare("INSERT INTO coding_assessment_sessions 
                                        (applicant_id, started_at, last_heartbeat, time_spent_seconds, time_limit_seconds, is_time_exceeded, status) 
                                        VALUES 
                                        (:id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0, :limit, 0, 'in_progress')");
            $insertStmt->bindParam(":id", $applicant_id);
            $insertStmt->bindParam(":limit", $TIME_LIMIT_SECONDS);
            $insertStmt->execute();
        }

        echo json_encode([
            "status" => "in_progress",
            "is_completed" => false,
            "started_at" => date('Y-m-d H:i:s'),
            "time_spent_seconds" => 0,
            "time_limit_seconds" => $TIME_LIMIT_SECONDS,
            "is_time_exceeded" => false,
            "checklist" => null,
            "candidate_notes" => ""
        ]);
        exit();
    }

    // ── ACTION: HEARTBEAT / SYNC ────────────────────────────────
    if ($action === 'heartbeat' || $action === 'sync') {
        $clientTimeSpent = isset($data->time_spent_seconds) ? max(0, (int)$data->time_spent_seconds) : 0;
        $checklist = isset($data->checklist) ? (is_string($data->checklist) ? $data->checklist : json_encode($data->checklist)) : null;
        $notes = isset($data->candidate_notes) ? (string)$data->candidate_notes : null;

        $sessionStmt = $db->prepare("SELECT id, started_at, time_spent_seconds, is_time_exceeded, status, TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP) AS server_elapsed FROM coding_assessment_sessions WHERE applicant_id = :id LIMIT 1");
        $sessionStmt->bindParam(":id", $applicant_id);
        $sessionStmt->execute();
        $session = $sessionStmt->fetch(PDO::FETCH_ASSOC);

        if (!$session) {
            // Auto-create session if missing
            $ins = $db->prepare("INSERT INTO coding_assessment_sessions 
                                 (applicant_id, started_at, last_heartbeat, time_spent_seconds, time_limit_seconds, is_time_exceeded, status, checklist, candidate_notes) 
                                 VALUES 
                                 (:id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, :timeSpent, :limit, :exceeded, 'in_progress', :checklist, :notes)");
            $isEx = ($clientTimeSpent >= $TIME_LIMIT_SECONDS) ? 1 : 0;
            $ins->bindParam(":id", $applicant_id);
            $ins->bindParam(":timeSpent", $clientTimeSpent);
            $ins->bindParam(":limit", $TIME_LIMIT_SECONDS);
            $ins->bindParam(":exceeded", $isEx);
            $ins->bindParam(":checklist", $checklist);
            $ins->bindParam(":notes", $notes);
            $ins->execute();

            echo json_encode([
                "status" => "in_progress",
                "real_elapsed_seconds" => $clientTimeSpent,
                "is_time_exceeded" => (bool)$isEx
            ]);
            exit();
        }

        // Calculate authoritative elapsed time using MySQL TIMESTAMPDIFF
        $serverElapsed = isset($session['server_elapsed']) ? max(0, (int)$session['server_elapsed']) : 0;
        $realElapsed = max($clientTimeSpent, $serverElapsed, (int)$session['time_spent_seconds']);
        $isExceeded = ($realElapsed >= $TIME_LIMIT_SECONDS) ? 1 : 0;
        $newStatus = ($isExceeded ? 'time_out' : 'in_progress');

        $up = $db->prepare("UPDATE coding_assessment_sessions 
                            SET time_spent_seconds = :elapsed, 
                                is_time_exceeded = :exceeded, 
                                status = :status, 
                                checklist = COALESCE(:checklist, checklist), 
                                candidate_notes = COALESCE(:notes, candidate_notes), 
                                last_heartbeat = CURRENT_TIMESTAMP 
                            WHERE applicant_id = :id");
        $up->bindParam(":elapsed", $realElapsed);
        $up->bindParam(":exceeded", $isExceeded);
        $up->bindParam(":status", $newStatus);
        $up->bindParam(":checklist", $checklist);
        $up->bindParam(":notes", $notes);
        $up->bindParam(":id", $applicant_id);
        $up->execute();

        echo json_encode([
            "status" => $newStatus,
            "real_elapsed_seconds" => $realElapsed,
            "is_time_exceeded" => (bool)$isExceeded,
            "checklist_locked" => (bool)$isExceeded
        ]);
        exit();
    }

    // ── ACTION: GET STATUS ──────────────────────────────────────
    $sessionStmt = $db->prepare("SELECT id, started_at, time_spent_seconds, is_time_exceeded, status, checklist, candidate_notes, TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP) AS server_elapsed FROM coding_assessment_sessions WHERE applicant_id = :id LIMIT 1");
    $sessionStmt->bindParam(":id", $applicant_id);
    $sessionStmt->execute();
    $session = $sessionStmt->fetch(PDO::FETCH_ASSOC);

    if ($session && $session['status'] === 'in_progress') {
        $serverElapsed = isset($session['server_elapsed']) ? max(0, (int)$session['server_elapsed']) : 0;
        $realElapsed = max((int)$session['time_spent_seconds'], $serverElapsed);
        $isExceeded = ($realElapsed >= $TIME_LIMIT_SECONDS) ? 1 : (int)$session['is_time_exceeded'];
        $currentStatus = ($isExceeded ? 'time_out' : 'in_progress');

        echo json_encode([
            "status" => $currentStatus,
            "has_session" => true,
            "is_completed" => false,
            "started_at" => $session['started_at'],
            "time_spent_seconds" => $realElapsed,
            "time_limit_seconds" => $TIME_LIMIT_SECONDS,
            "is_time_exceeded" => (bool)$isExceeded,
            "checklist" => $session['checklist'] ? json_decode($session['checklist']) : null,
            "candidate_notes" => $session['candidate_notes']
        ]);
    } else {
        echo json_encode([
            "status" => $session ? $session['status'] : "not_started",
            "has_session" => false,
            "is_completed" => ($session && $session['status'] === 'completed')
        ]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

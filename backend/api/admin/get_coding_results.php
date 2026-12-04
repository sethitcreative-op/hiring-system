<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    echo json_encode(["data" => [], "summary" => ["total" => 0, "live_in_progress" => 0, "timed_out" => 0, "completed" => 0]]);
    exit();
}

$TIME_LIMIT_SECONDS = 2700; // 45 minutes

try {
    $results = [];
    $completedApplicantIds = [];

    // 1. Fetch Completed tests from coding_tests
    try {
        $queryCompleted = "SELECT t.*, a.first_name, a.last_name, a.email, a.applied_position 
                           FROM coding_tests t 
                           JOIN applicants a ON t.applicant_id = a.id 
                           ORDER BY t.completed_at DESC";
        $stmtCompleted = $db->prepare($queryCompleted);
        $stmtCompleted->execute();
        $completedRows = $stmtCompleted->fetchAll(PDO::FETCH_ASSOC);

        foreach ($completedRows as $row) {
            $completedApplicantIds[] = (int)$row['applicant_id'];
            $timeSpent = (int)$row['time_spent_seconds'];
            $isExceeded = isset($row['is_time_exceeded']) ? (bool)$row['is_time_exceeded'] : ($timeSpent >= $TIME_LIMIT_SECONDS);

            $results[] = [
                "id" => (int)$row['id'],
                "applicant_id" => (int)$row['applicant_id'],
                "first_name" => $row['first_name'],
                "last_name" => $row['last_name'],
                "email" => $row['email'],
                "applied_position" => $row['applied_position'],
                "overall_score" => isset($row['overall_score']) ? (int)$row['overall_score'] : 100,
                "time_spent_seconds" => $timeSpent,
                "time_limit_seconds" => $TIME_LIMIT_SECONDS,
                "is_time_exceeded" => $isExceeded,
                "assessment_status" => $isExceeded ? "completed_overtime" : "completed",
                "is_live" => false,
                "submitted_code" => $row['submitted_code'],
                "completed_at" => $row['completed_at'],
                "started_at" => isset($row['started_at']) ? $row['started_at'] : null
            ];
        }
    } catch (PDOException $e) {
        // coding_tests may not exist yet
    }

    // 2. Fetch Live / Active sessions from coding_assessment_sessions
    try {
        $sessQuery = "SELECT s.*, a.first_name, a.last_name, a.email, a.applied_position, 
                             TIMESTAMPDIFF(SECOND, s.started_at, CURRENT_TIMESTAMP) AS server_elapsed,
                             TIMESTAMPDIFF(SECOND, s.last_heartbeat, CURRENT_TIMESTAMP) AS heartbeat_age
                      FROM coding_assessment_sessions s 
                      JOIN applicants a ON s.applicant_id = a.id 
                      ORDER BY s.last_heartbeat DESC";
        $sessStmt = $db->prepare($sessQuery);
        $sessStmt->execute();
        $sessRows = $sessStmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($sessRows as $sRow) {
            $appId = (int)$sRow['applicant_id'];
            // If already completed in coding_tests, skip duplicate
            if (in_array($appId, $completedApplicantIds, true)) {
                continue;
            }

            // Real-time calculation: calculate true elapsed seconds from server start time
            $serverElapsed = isset($sRow['server_elapsed']) ? max(0, (int)$sRow['server_elapsed']) : 0;
            $realElapsed = max((int)$sRow['time_spent_seconds'], $serverElapsed);
            $isExceeded = ($realElapsed >= $TIME_LIMIT_SECONDS);
            $status = $isExceeded ? "time_out" : "in_progress";

            $lastActiveSecsAgo = isset($sRow['heartbeat_age']) ? max(0, (int)$sRow['heartbeat_age']) : 0;
            $isActiveNow = ($lastActiveSecsAgo <= 60);

            // Construct submitted_code payload format for modal viewing
            $checklistData = $sRow['checklist'] ? json_decode($sRow['checklist'], true) : [];
            $meta = [
                "checklist" => $checklistData,
                "candidate_notes" => $sRow['candidate_notes'],
                "is_live_monitoring" => true,
                "last_active_seconds_ago" => $lastActiveSecsAgo
            ];

            // Add live session to results (prepend to top so admins see active candidates first)
            array_unshift($results, [
                "id" => "live_" . $sRow['id'],
                "applicant_id" => $appId,
                "first_name" => $sRow['first_name'],
                "last_name" => $sRow['last_name'],
                "email" => $sRow['email'],
                "applied_position" => $sRow['applied_position'],
                "overall_score" => 0,
                "time_spent_seconds" => $realElapsed,
                "time_limit_seconds" => $TIME_LIMIT_SECONDS,
                "is_time_exceeded" => $isExceeded,
                "assessment_status" => $status, // 'in_progress' or 'time_out'
                "is_live" => true,
                "is_active_now" => $isActiveNow,
                "last_heartbeat" => $sRow['last_heartbeat'],
                "submitted_code" => json_encode($meta),
                "completed_at" => null,
                "started_at" => $sRow['started_at']
            ]);
        }
    } catch (PDOException $e) {
        // sessions table may not exist yet
    }

    // 3. Compute summary statistics
    $summary = [
        "total" => count($results),
        "live_in_progress" => 0,
        "timed_out" => 0,
        "completed_on_time" => 0,
        "completed_overtime" => 0,
        "completed_total" => 0
    ];

    foreach ($results as $item) {
        if ($item['assessment_status'] === 'in_progress') {
            $summary['live_in_progress']++;
        } elseif ($item['assessment_status'] === 'time_out') {
            $summary['timed_out']++;
        } elseif ($item['assessment_status'] === 'completed_overtime') {
            $summary['completed_overtime']++;
            $summary['completed_total']++;
        } else {
            $summary['completed_on_time']++;
            $summary['completed_total']++;
        }
    }

    echo json_encode([
        "data" => $results,
        "summary" => $summary,
        "server_time" => date("Y-m-d H:i:s")
    ]);

} catch (PDOException $e) {
    echo json_encode(["data" => [], "error" => $e->getMessage()]);
}
?>

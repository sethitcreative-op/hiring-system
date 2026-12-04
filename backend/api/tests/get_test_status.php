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

$applicant_id = isset($_GET['applicant_id']) ? $_GET['applicant_id'] : null;

if (!$applicant_id) {
    http_response_code(400);
    echo json_encode(["message" => "Applicant ID is required."]);
    exit();
}

$status = [
    "typing" => ["completed" => false],
    "bpo" => ["completed" => false],
    "personality" => ["completed" => false],
    "coding" => ["completed" => false],
    "status" => "Pending"
];

// Get applicant status & applied_position
$status_query = "SELECT status, applied_position FROM applicants WHERE id = :id LIMIT 1";
$status_stmt = $db->prepare($status_query);
$status_stmt->bindParam(':id', $applicant_id);
$status_stmt->execute();
if ($app_row = $status_stmt->fetch(PDO::FETCH_ASSOC)) {
    $status["status"] = $app_row["status"];
    $status["applied_position"] = !empty($app_row["applied_position"]) ? $app_row["applied_position"] : 'Agent';
} else {
    $status["applied_position"] = 'Agent';
}

// Check Typing Test
$query1 = "SELECT wpm_score, accuracy, errors FROM typing_tests WHERE applicant_id = :applicant_id ORDER BY completed_at DESC LIMIT 1";
$stmt1 = $db->prepare($query1);
$stmt1->bindParam(':applicant_id', $applicant_id);
$stmt1->execute();
if ($row = $stmt1->fetch(PDO::FETCH_ASSOC)) {
    $status["typing"]["completed"] = true;
    $status["typing"]["wpm_score"] = $row["wpm_score"];
    $status["typing"]["accuracy"] = $row["accuracy"];
    $status["typing"]["errors"] = $row["errors"];
}

// Check BPO Test
$query2 = "SELECT score_percentage, correct_answers, total_questions FROM bpo_tests WHERE applicant_id = :applicant_id ORDER BY completed_at DESC LIMIT 1";
$stmt2 = $db->prepare($query2);
$stmt2->bindParam(':applicant_id', $applicant_id);
$stmt2->execute();
if ($row = $stmt2->fetch(PDO::FETCH_ASSOC)) {
    $status["bpo"]["completed"] = true;
    $status["bpo"]["score_percentage"] = $row["score_percentage"];
    $status["bpo"]["correct_answers"] = $row["correct_answers"];
    $status["bpo"]["total_questions"] = $row["total_questions"];
}

// Check Personality Test
$query3 = "SELECT overall_score, stress_tolerance_score, teamwork_score, detail_oriented_score FROM personality_tests WHERE applicant_id = :applicant_id ORDER BY completed_at DESC LIMIT 1";
$stmt3 = $db->prepare($query3);
$stmt3->bindParam(':applicant_id', $applicant_id);
$stmt3->execute();
if ($row = $stmt3->fetch(PDO::FETCH_ASSOC)) {
    $status["personality"]["completed"] = true;
    $status["personality"]["overall_score"] = $row["overall_score"];
    $status["personality"]["stress"] = $row["stress_tolerance_score"];
    $status["personality"]["teamwork"] = $row["teamwork_score"];
    $status["personality"]["detail"] = $row["detail_oriented_score"];
}

// Check Coding Test
try {
    $query4 = "SELECT overall_score, html_score, php_score, java_score, total_tests_passed, total_tests, time_spent_seconds FROM coding_tests WHERE applicant_id = :applicant_id ORDER BY completed_at DESC LIMIT 1";
    $stmt4 = $db->prepare($query4);
    $stmt4->bindParam(':applicant_id', $applicant_id);
    $stmt4->execute();
    if ($row = $stmt4->fetch(PDO::FETCH_ASSOC)) {
        $status["coding"]["completed"] = true;
        $status["coding"]["overall_score"] = (int)$row["overall_score"];
        $status["coding"]["html_score"] = (int)$row["html_score"];
        $status["coding"]["php_score"] = (int)$row["php_score"];
        $status["coding"]["java_score"] = (int)$row["java_score"];
        $status["coding"]["total_tests_passed"] = (int)$row["total_tests_passed"];
        $status["coding"]["total_tests"] = (int)$row["total_tests"];
        $status["coding"]["time_spent_seconds"] = (int)$row["time_spent_seconds"];
        $status["coding"]["is_time_exceeded"] = ((int)$row["time_spent_seconds"] >= 2700);
    } else {
        // Check active session
        $sessQuery = "SELECT started_at, time_spent_seconds, is_time_exceeded, status, TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP) AS server_elapsed FROM coding_assessment_sessions WHERE applicant_id = :applicant_id LIMIT 1";
        $sessStmt = $db->prepare($sessQuery);
        $sessStmt->bindParam(':applicant_id', $applicant_id);
        $sessStmt->execute();
        if ($sRow = $sessStmt->fetch(PDO::FETCH_ASSOC)) {
            $serverElapsed = max((int)$sRow['time_spent_seconds'], isset($sRow['server_elapsed']) ? max(0, (int)$sRow['server_elapsed']) : 0);
            $isEx = ($serverElapsed >= 2700 || !empty($sRow['is_time_exceeded']));
            $status["coding"]["in_progress"] = ($sRow['status'] === 'in_progress');
            $status["coding"]["time_spent_seconds"] = $serverElapsed;
            $status["coding"]["is_time_exceeded"] = $isEx;
            $status["coding"]["status"] = $isEx ? 'time_out' : $sRow['status'];
        }
    }
} catch (PDOException $e) {
    // If table doesn't exist yet, leave completed as false
}

http_response_code(200);
echo json_encode($status);
?>

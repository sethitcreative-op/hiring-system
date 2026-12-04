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

$applicant_id = isset($_GET['applicant_id']) ? $_GET['applicant_id'] : null;

if (!$applicant_id) {
    http_response_code(400);
    echo json_encode(["message" => "Applicant ID is required."]);
    exit();
}

$results = [
    "bpo" => null,
    "personality" => null,
    "typing" => null
];

// Fetch BPO test
$bpo_query = "SELECT * FROM bpo_tests WHERE applicant_id = :id ORDER BY completed_at DESC LIMIT 1";
$stmt = $db->prepare($bpo_query);
$stmt->bindParam(":id", $applicant_id);
$stmt->execute();
if ($stmt->rowCount() > 0) {
    $results['bpo'] = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Fetch Personality test
$pers_query = "SELECT * FROM personality_tests WHERE applicant_id = :id ORDER BY completed_at DESC LIMIT 1";
$stmt = $db->prepare($pers_query);
$stmt->bindParam(":id", $applicant_id);
$stmt->execute();
if ($stmt->rowCount() > 0) {
    $results['personality'] = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Fetch Typing test
$typing_query = "SELECT * FROM typing_tests WHERE applicant_id = :id ORDER BY completed_at DESC LIMIT 1";
$stmt = $db->prepare($typing_query);
$stmt->bindParam(":id", $applicant_id);
$stmt->execute();
if ($stmt->rowCount() > 0) {
    $results['typing'] = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Fetch Mock Call test
$results['mock_call'] = null;
try {
    $mock_query = "SELECT * FROM mock_call_evaluations WHERE applicant_id = :id ORDER BY created_at DESC LIMIT 1";
    $stmt = $db->prepare($mock_query);
    $stmt->bindParam(":id", $applicant_id);
    $stmt->execute();
    if ($stmt->rowCount() > 0) {
        $results['mock_call'] = $stmt->fetch(PDO::FETCH_ASSOC);
    }
} catch (PDOException $e) {
    // If table not yet created, leave null
}

// Fetch Coding test
$results['coding'] = null;
$results['coding_live'] = null;
try {
    $coding_query = "SELECT * FROM coding_tests WHERE applicant_id = :id ORDER BY completed_at DESC LIMIT 1";
    $stmt = $db->prepare($coding_query);
    $stmt->bindParam(":id", $applicant_id);
    $stmt->execute();
    if ($stmt->rowCount() > 0) {
        $results['coding'] = $stmt->fetch(PDO::FETCH_ASSOC);
    } else {
        // Check active live session
        $sess_query = "SELECT * FROM coding_assessment_sessions WHERE applicant_id = :id LIMIT 1";
        $sess_stmt = $db->prepare($sess_query);
        $sess_stmt->bindParam(":id", $applicant_id);
        $sess_stmt->execute();
        if ($sess_stmt->rowCount() > 0) {
            $sRow = $sess_stmt->fetch(PDO::FETCH_ASSOC);
            $serverElapsed = max((int)$sRow['time_spent_seconds'], time() - strtotime($sRow['started_at']));
            $isEx = ($serverElapsed >= 2700 || !empty($sRow['is_time_exceeded']));
            $results['coding_live'] = [
                'status' => ($isEx ? 'time_out' : 'in_progress'),
                'time_spent_seconds' => $serverElapsed,
                'is_time_exceeded' => $isEx,
                'started_at' => $sRow['started_at'],
                'checklist' => $sRow['checklist'] ? json_decode($sRow['checklist']) : null,
                'candidate_notes' => $sRow['candidate_notes'],
                'last_heartbeat' => $sRow['last_heartbeat']
            ];
        }
    }
} catch (PDOException $e) {
    // If table not yet created, leave null
}

echo json_encode(["data" => $results]);
?>

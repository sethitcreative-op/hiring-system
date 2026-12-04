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

try {
    // Get all applicants
    $stmt = $db->query("SELECT id, applied_position FROM applicants");
    $applicants = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Fetch existing test completions
    $typing = $db->query("SELECT DISTINCT applicant_id FROM typing_tests")->fetchAll(PDO::FETCH_COLUMN);
    $typing_set = array_flip($typing);

    $bpo = $db->query("SELECT DISTINCT applicant_id FROM bpo_tests")->fetchAll(PDO::FETCH_COLUMN);
    $bpo_set = array_flip($bpo);

    $personality = $db->query("SELECT DISTINCT applicant_id FROM personality_tests")->fetchAll(PDO::FETCH_COLUMN);
    $personality_set = array_flip($personality);

    $mock_set = [];
    try {
        $mock = $db->query("SELECT DISTINCT applicant_id FROM mock_call_evaluations")->fetchAll(PDO::FETCH_COLUMN);
        $mock_set = array_flip($mock);
    } catch (PDOException $e) {}

    $coding_set = [];
    try {
        $coding = $db->query("SELECT DISTINCT applicant_id FROM coding_tests")->fetchAll(PDO::FETCH_COLUMN);
        $coding_set = array_flip($coding);
    } catch (PDOException $e) {}

    $coding_sessions = [];
    try {
        $sessStmt = $db->query("SELECT applicant_id, started_at, time_spent_seconds, is_time_exceeded, status FROM coding_assessment_sessions");
        while ($sRow = $sessStmt->fetch(PDO::FETCH_ASSOC)) {
            $coding_sessions[(int)$sRow['applicant_id']] = $sRow;
        }
    } catch (PDOException $e) {}

    $statuses = [];
    foreach ($applicants as $app) {
        $id = $app['id'];
        $pos = !empty($app['applied_position']) ? $app['applied_position'] : 'Agent';
        $is_web = (stripos($pos, 'web') !== false || stripos($pos, 'developer') !== false);

        $codingStatus = 'not_started';
        $codingElapsed = 0;
        $codingExceeded = false;

        if (isset($coding_set[$id])) {
            $codingStatus = 'completed';
        } elseif (isset($coding_sessions[$id])) {
            $s = $coding_sessions[$id];
            $serverElapsed = max((int)$s['time_spent_seconds'], time() - strtotime($s['started_at']));
            $codingElapsed = $serverElapsed;
            if ($serverElapsed >= 2700 || !empty($s['is_time_exceeded'])) {
                $codingStatus = 'time_out';
                $codingExceeded = true;
            } else {
                $codingStatus = 'in_progress';
            }
        }

        $statuses[(string)$id] = [
            'typing' => isset($typing_set[$id]),
            'bpo' => isset($bpo_set[$id]),
            'personality' => isset($personality_set[$id]),
            'mock_call' => isset($mock_set[$id]),
            'coding' => isset($coding_set[$id]),
            'coding_status' => $codingStatus,
            'coding_elapsed' => $codingElapsed,
            'coding_exceeded' => $codingExceeded,
            'is_web_developer' => $is_web,
            'position' => $pos
        ];
    }

    echo json_encode(["data" => $statuses]);
} catch (PDOException $e) {
    echo json_encode(["data" => []]);
}
?>

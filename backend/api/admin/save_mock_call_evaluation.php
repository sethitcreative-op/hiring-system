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

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);

if (!$input || empty($input['applicant_id']) || empty($input['evaluator_name'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit();
}

try {
    $applicant_id = intval($input['applicant_id']);
    $evaluator_name = trim($input['evaluator_name']);
    $clarity = intval($input['clarity_of_english'] ?? 0);
    $pronunciation = intval($input['pronunciation_enunciation'] ?? 0);
    $consistency = intval($input['consistency'] ?? 0);
    $confidence = intval($input['confidence'] ?? 0);
    $communication = intval($input['communication_skills'] ?? 0);
    $flow = intval($input['call_guidance_flow'] ?? 0);
    $total_score = intval($input['total_score'] ?? ($clarity + $pronunciation + $consistency + $confidence + $communication + $flow));
    $interpretation = trim($input['interpretation'] ?? '');
    $notes = trim($input['notes'] ?? '');

    $query = "INSERT INTO mock_call_evaluations 
        (applicant_id, evaluator_name, clarity_of_english, pronunciation_enunciation, consistency, confidence, communication_skills, call_guidance_flow, total_score, interpretation, notes)
        VALUES 
        (:applicant_id, :evaluator_name, :clarity, :pronunciation, :consistency, :confidence, :communication, :flow, :total_score, :interpretation, :notes)
        ON DUPLICATE KEY UPDATE 
            evaluator_name = VALUES(evaluator_name),
            clarity_of_english = VALUES(clarity_of_english),
            pronunciation_enunciation = VALUES(pronunciation_enunciation),
            consistency = VALUES(consistency),
            confidence = VALUES(confidence),
            communication_skills = VALUES(communication_skills),
            call_guidance_flow = VALUES(call_guidance_flow),
            total_score = VALUES(total_score),
            interpretation = VALUES(interpretation),
            notes = VALUES(notes),
            updated_at = CURRENT_TIMESTAMP";

    $stmt = $db->prepare($query);
    $stmt->bindParam(':applicant_id', $applicant_id);
    $stmt->bindParam(':evaluator_name', $evaluator_name);
    $stmt->bindParam(':clarity', $clarity);
    $stmt->bindParam(':pronunciation', $pronunciation);
    $stmt->bindParam(':consistency', $consistency);
    $stmt->bindParam(':confidence', $confidence);
    $stmt->bindParam(':communication', $communication);
    $stmt->bindParam(':flow', $flow);
    $stmt->bindParam(':total_score', $total_score);
    $stmt->bindParam(':interpretation', $interpretation);
    $stmt->bindParam(':notes', $notes);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Evaluation saved successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to save evaluation"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

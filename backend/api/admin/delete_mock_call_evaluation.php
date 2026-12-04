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

if (!$input || (empty($input['id']) && empty($input['applicant_id']))) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing evaluation ID or applicant ID"]);
    exit();
}

try {
    if (!empty($input['id'])) {
        $stmt = $db->prepare("DELETE FROM mock_call_evaluations WHERE id = :id");
        $stmt->bindParam(':id', $input['id'], PDO::PARAM_INT);
    } else {
        $stmt = $db->prepare("DELETE FROM mock_call_evaluations WHERE applicant_id = :applicant_id");
        $stmt->bindParam(':applicant_id', $input['applicant_id'], PDO::PARAM_INT);
    }

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Evaluation deleted successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to delete evaluation"]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

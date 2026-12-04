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

if(!empty($data->applicant_id) && isset($data->wpm_score)) {
    $query = "INSERT INTO typing_tests SET applicant_id=:applicant_id, wpm_score=:wpm_score, accuracy=:accuracy, errors=:errors";
    $stmt = $db->prepare($query);

    $stmt->bindParam(":applicant_id", $data->applicant_id);
    $stmt->bindParam(":wpm_score", $data->wpm_score);
    
    $accuracy = isset($data->accuracy) ? $data->accuracy : null;
    $stmt->bindParam(":accuracy", $accuracy);
    
    $errors = isset($data->errors) ? $data->errors : null;
    $stmt->bindParam(":errors", $errors);

    if($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "Typing test submitted."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to submit test."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>

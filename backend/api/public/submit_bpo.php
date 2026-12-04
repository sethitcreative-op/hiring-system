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

if(!empty($data->applicant_id) && isset($data->score_percentage)) {
    $query = "INSERT INTO bpo_tests SET applicant_id=:applicant_id, score_percentage=:score_percentage, total_questions=:total_questions, correct_answers=:correct_answers";
    $stmt = $db->prepare($query);

    $stmt->bindParam(":applicant_id", $data->applicant_id);
    $stmt->bindParam(":score_percentage", $data->score_percentage);
    
    $total = isset($data->total_questions) ? $data->total_questions : null;
    $stmt->bindParam(":total_questions", $total);
    
    $correct = isset($data->correct_answers) ? $data->correct_answers : null;
    $stmt->bindParam(":correct_answers", $correct);

    if($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "BPO test submitted."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to submit test."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>

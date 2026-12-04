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

if(!empty($data->applicant_id) && isset($data->overall_score)) {
    $query = "INSERT INTO personality_tests SET applicant_id=:applicant_id, overall_score=:overall_score, stress_tolerance_score=:stress, teamwork_score=:teamwork, detail_oriented_score=:detail";
    $stmt = $db->prepare($query);

    $stmt->bindParam(":applicant_id", $data->applicant_id);
    $stmt->bindParam(":overall_score", $data->overall_score);
    
    $stress = isset($data->stress_tolerance_score) ? $data->stress_tolerance_score : null;
    $stmt->bindParam(":stress", $stress);
    
    $teamwork = isset($data->teamwork_score) ? $data->teamwork_score : null;
    $stmt->bindParam(":teamwork", $teamwork);
    
    $detail = isset($data->detail_oriented_score) ? $data->detail_oriented_score : null;
    $stmt->bindParam(":detail", $detail);

    if($stmt->execute()) {
        http_response_code(201);
        echo json_encode(["message" => "Personality test submitted."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to submit test."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>

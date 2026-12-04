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

if (!empty($data->token)) {
    $query = "UPDATE admins SET auth_token = NULL WHERE auth_token = :token";
    $stmt = $db->prepare($query);
    $stmt->bindParam(":token", $data->token);
    
    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(["message" => "Logged out successfully."]);
    } else {
        http_response_code(503);
        echo json_encode(["message" => "Unable to logout."]);
    }
} else {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data."]);
}
?>

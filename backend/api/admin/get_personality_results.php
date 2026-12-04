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

$query = "SELECT t.*, a.first_name, a.last_name, a.email FROM personality_tests t JOIN applicants a ON t.applicant_id = a.id ORDER BY t.completed_at DESC";
$stmt = $db->prepare($query);
$stmt->execute();

$results = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(["data" => $results]);
?>

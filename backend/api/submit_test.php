<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

// Get JSON input
$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid JSON payload"]);
    exit();
}

// Add timestamp
$data['timestamp'] = date('Y-m-d H:i:s');

// Save to data file
$dataFile = __DIR__ . '/../data/results.json';

$results = [];
if (file_exists($dataFile)) {
    $currentData = file_get_contents($dataFile);
    $results = json_decode($currentData, true) ?? [];
}

$results[] = $data;

if (file_put_contents($dataFile, json_encode($results, JSON_PRETTY_PRINT))) {
    http_response_code(200);
    echo json_encode(["message" => "Test results saved successfully!", "data" => $data]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to save results on server."]);
}
?>

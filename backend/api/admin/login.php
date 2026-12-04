<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once __DIR__ . '/../../config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

try {
    if (!empty($data->email) && !empty($data->password)) {
        $query = "SELECT id, email, password FROM admins WHERE email = :email LIMIT 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":email", $data->email);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // In a real app we use password_verify, but for this simple version we check plaintext if it matches our init.sql
            if ($data->password === $row['password'] || password_verify($data->password, $row['password'])) {
                $token = bin2hex(random_bytes(32));
                
                $update_query = "UPDATE admins SET auth_token = :token WHERE id = :id";
                $update_stmt = $db->prepare($update_query);
                $update_stmt->bindParam(":token", $token);
                $update_stmt->bindParam(":id", $row['id']);
                $update_stmt->execute();
                
                echo json_encode([
                    "message" => "Login successful.",
                    "token" => $token
                ]);
                http_response_code(200);
            } else {
                http_response_code(401);
                echo json_encode(["message" => "Invalid credentials."]);
            }
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Invalid credentials."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Incomplete data."]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    $msg = $e->getMessage();
    if (strpos($msg, "doesn't exist") !== false || strpos($msg, "Base table or view not found") !== false) {
        $msg = "Database tables missing. Please import 'u416162286_hiring_db.sql' into your Hostinger phpMyAdmin.";
    }
    echo json_encode(["status" => "error", "message" => $msg]);
    exit();
}
?>

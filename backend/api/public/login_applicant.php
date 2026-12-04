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
    if(!empty($data->email)) {
        $is_admin = false;
        if (isset($data->type) && $data->type === 'admin') {
            $is_admin = true;
        } else if (!isset($data->type)) {
            // Check if the email belongs to an admin
            $check_admin = $db->prepare("SELECT id FROM admins WHERE email = :email");
            $check_admin->bindParam(":email", $data->email);
            $check_admin->execute();
            if ($check_admin->rowCount() > 0) {
                $is_admin = true;
            }
        }

        if ($is_admin) {
            // 1. Check Admin
            $admin_query = "SELECT id, email FROM admins WHERE email = :email LIMIT 1";
            $admin_stmt = $db->prepare($admin_query);
            $admin_stmt->bindParam(":email", $data->email);
            $admin_stmt->execute();
            
            if($admin_stmt->rowCount() > 0) {
                $row = $admin_stmt->fetch(PDO::FETCH_ASSOC);
                $token = bin2hex(random_bytes(32));
                
                $update_query = "UPDATE admins SET auth_token = :token WHERE id = :id";
                $update_stmt = $db->prepare($update_query);
                $update_stmt->bindParam(":token", $token);
                $update_stmt->bindParam(":id", $row['id']);
                $update_stmt->execute();
                
                echo json_encode([
                    "message" => "Login successful.",
                    "role" => "admin",
                    "token" => $token,
                    "email" => $row['email']
                ]);
                http_response_code(200);
                exit();
            } else {
                http_response_code(401);
                echo json_encode(["message" => "Invalid email."]);
                exit();
            }
        } else {
            // 2. Applicant login (password is no longer required)
            $app_query = "SELECT id, first_name, applied_position FROM applicants WHERE email = :email LIMIT 1";
            $app_stmt = $db->prepare($app_query);
            $app_stmt->bindParam(":email", $data->email);
            $app_stmt->execute();
            
            if($app_stmt->rowCount() > 0) {
                $row = $app_stmt->fetch(PDO::FETCH_ASSOC);
                $position = !empty($row['applied_position']) ? $row['applied_position'] : 'Agent';
                echo json_encode([
                    "message" => "Login successful.", 
                    "role" => "applicant",
                    "applicant_id" => $row['id'], 
                    "first_name" => $row['first_name'],
                    "applied_position" => $position
                ]);
                http_response_code(200);
                exit();
            } else {
                http_response_code(401);
                echo json_encode(["message" => "Invalid email or password."]);
                exit();
            }
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Email is required."]);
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

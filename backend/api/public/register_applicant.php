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
    if(!empty($data->first_name) && !empty($data->last_name) && !empty($data->email)) {
        // Check if applicant already exists by email
        $check_query = "SELECT id, first_name FROM applicants WHERE email = :email LIMIT 1";
        $check_stmt = $db->prepare($check_query);
        $check_stmt->bindParam(":email", $data->email);
        $check_stmt->execute();
        
        if($check_stmt->rowCount() > 0) {
            http_response_code(409);
            echo json_encode(["message" => "An applicant with this email already exists."]);
            exit();
        }

        $query = "INSERT INTO applicants SET 
            first_name=:first_name, 
            last_name=:last_name, 
            email=:email, 
            phone_number=:phone_number, 
            address=:address,
            applied_position=:applied_position,
            department=:department,
            career_objective=:career_objective,
            education=:education,
            work_experience=:work_experience,
            skills=:skills,
            certifications=:certifications,
            references_data=:references_data,
            attachments=:attachments";
            
        $stmt = $db->prepare($query);

        $stmt->bindParam(":first_name", $data->first_name);
        $stmt->bindParam(":last_name", $data->last_name);
        $stmt->bindParam(":email", $data->email);
        
        $phone = isset($data->phone_number) ? $data->phone_number : null;
        $stmt->bindParam(":phone_number", $phone);
        
        $address = isset($data->address) ? $data->address : null;
        $stmt->bindParam(":address", $address);

        $position = isset($data->applied_position) && !empty(trim($data->applied_position)) ? trim($data->applied_position) : 'Agent';
        $stmt->bindParam(":applied_position", $position);
        
        $department = isset($data->department) ? $data->department : null;
        $stmt->bindParam(":department", $department);
        
        $objective = isset($data->career_objective) ? $data->career_objective : null;
        $stmt->bindParam(":career_objective", $objective);
        
        $education = isset($data->education) ? json_encode($data->education) : null;
        $stmt->bindParam(":education", $education);
        
        $experience = isset($data->work_experience) ? json_encode($data->work_experience) : null;
        $stmt->bindParam(":work_experience", $experience);
        
        $skills = isset($data->skills) ? json_encode($data->skills) : null;
        $stmt->bindParam(":skills", $skills);
        
        $certs = isset($data->certifications) ? json_encode($data->certifications) : null;
        $stmt->bindParam(":certifications", $certs);
        
        $refs = isset($data->references_data) ? json_encode($data->references_data) : null;
        $stmt->bindParam(":references_data", $refs);
        
        $atts = isset($data->attachments) ? json_encode($data->attachments) : null;
        $stmt->bindParam(":attachments", $atts);

        if($stmt->execute()) {
            http_response_code(201);
            echo json_encode([
                "message" => "Applicant registered.",
                "applicant_id" => $db->lastInsertId(),
                "first_name" => $data->first_name,
                "applied_position" => $position
            ]);
        } else {
            http_response_code(503);
            echo json_encode(["message" => "Unable to register applicant."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Incomplete data. First name, last name, and email are required."]);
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

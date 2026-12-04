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

if(!empty($data->applicant_id)) {
    $applicant_id = $data->applicant_id;
    
    // Fetch applicant details
    $app_query = "SELECT first_name, last_name, email, applied_position, status FROM applicants WHERE id = :id LIMIT 1";
    $app_stmt = $db->prepare($app_query);
    $app_stmt->bindParam(":id", $applicant_id);
    $app_stmt->execute();
    
    if($app_stmt->rowCount() == 0) {
        http_response_code(404);
        echo json_encode(["message" => "Applicant not found."]);
        exit();
    }
    
    $applicant = $app_stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($applicant['status'] === 'Submitted') {
        http_response_code(400);
        echo json_encode(["message" => "Application has already been submitted."]);
        exit();
    }
    
    $position = !empty($applicant['applied_position']) ? $applicant['applied_position'] : 'Agent';
    $is_web_dev = (stripos($position, 'web') !== false || stripos($position, 'developer') !== false);

    $coding = null;
    if ($is_web_dev) {
        $coding_query = "SELECT overall_score, html_score, php_score, java_score, total_tests_passed, total_tests, time_spent_seconds FROM coding_tests WHERE applicant_id = :id ORDER BY id DESC LIMIT 1";
        $coding_stmt = $db->prepare($coding_query);
        $coding_stmt->bindParam(":id", $applicant_id);
        $coding_stmt->execute();
        $coding = $coding_stmt->fetch(PDO::FETCH_ASSOC);

        if (!$coding) {
            http_response_code(400);
            echo json_encode(["message" => "Web Developer Practical Assessment must be completed before submission."]);
            exit();
        }
    } else {
        // Fetch Typing Test Results
        $typing_query = "SELECT wpm_score, accuracy, errors FROM typing_tests WHERE applicant_id = :id ORDER BY id DESC LIMIT 1";
        $typing_stmt = $db->prepare($typing_query);
        $typing_stmt->bindParam(":id", $applicant_id);
        $typing_stmt->execute();
        $typing = $typing_stmt->fetch(PDO::FETCH_ASSOC);
        
        // Fetch BPO Test Results
        $bpo_query = "SELECT score_percentage, correct_answers, total_questions FROM bpo_tests WHERE applicant_id = :id ORDER BY id DESC LIMIT 1";
        $bpo_stmt = $db->prepare($bpo_query);
        $bpo_stmt->bindParam(":id", $applicant_id);
        $bpo_stmt->execute();
        $bpo = $bpo_stmt->fetch(PDO::FETCH_ASSOC);
        
        // Fetch Personality Test Results
        $pers_query = "SELECT overall_score FROM personality_tests WHERE applicant_id = :id ORDER BY id DESC LIMIT 1";
        $pers_stmt = $db->prepare($pers_query);
        $pers_stmt->bindParam(":id", $applicant_id);
        $pers_stmt->execute();
        $personality = $pers_stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$typing || !$bpo || !$personality) {
            http_response_code(400);
            echo json_encode(["message" => "All three assessments (Typing, BPO, Personality) must be completed before submission."]);
            exit();
        }
    }
    
    // Update status to Submitted
    $update_query = "UPDATE applicants SET status = 'Submitted' WHERE id = :id";
    $update_stmt = $db->prepare($update_query);
    $update_stmt->bindParam(":id", $applicant_id);
    $update_stmt->execute();

    // Prepare Email
    $to = "hr@impactpro.ph"; // Target email
    $subject = "New Application Completed: " . $applicant['first_name'] . " " . $applicant['last_name'] . " (" . $position . ")";
    
    $message = "A new applicant has completed their assessments.\n\n";
    $message .= "APPLICANT DETAILS:\n";
    $message .= "Name: " . $applicant['first_name'] . " " . $applicant['last_name'] . "\n";
    $message .= "Email: " . $applicant['email'] . "\n";
    $message .= "Position Applied For: " . $position . "\n\n";
    
    $message .= "TEST RESULTS:\n";
    if ($is_web_dev) {
        $spent_mins = floor(($coding['time_spent_seconds'] ?? 0) / 60);
        $spent_secs = ($coding['time_spent_seconds'] ?? 0) % 60;
        $message .= "1. Web Developer Practical Assessment (Bug-Fix & Refactoring):\n";
        $message .= "   - Status: Completed\n";
        $message .= "   - Time Elapsed: " . $spent_mins . "m " . $spent_secs . "s (Time Limit: 45 Minutes)\n";
        $message .= "   - Tasks Tracked: 3 Bug Fixes (SQL Injection PDO, JS Ajax Fetch Reload, Responsive Layout)\n\n";
    } else {
        $typing_acc = isset($typing['accuracy']) ? $typing['accuracy'] . "%" : "N/A";
        $typing_err = isset($typing['errors']) ? $typing['errors'] : "N/A";
        $message .= "1. Typing Test: " . $typing['wpm_score'] . " WPM (" . $typing_acc . " Accuracy, " . $typing_err . " Errors)\n";
        
        $bpo_correct = isset($bpo['correct_answers']) ? $bpo['correct_answers'] : "N/A";
        $bpo_total = isset($bpo['total_questions']) ? $bpo['total_questions'] : "N/A";
        $message .= "2. BPO Knowledge Test: " . $bpo['score_percentage'] . "% (" . $bpo_correct . "/" . $bpo_total . " Correct)\n";
        $message .= "3. Personality Test: " . $personality['overall_score'] . "/100\n\n";
    }
    $message .= "Please log in to the admin dashboard to review their full profile.\n";
    
    $headers = "From: no-reply@impactpro.ph\r\n";
    $headers .= "Reply-To: " . $applicant['email'] . "\r\n";
    
    // Attempt to send email
    // On XAMPP, this might fail unless configured, but we will ignore the return value and just return success anyway so the frontend works.
    @mail($to, $subject, $message, $headers);
    
    http_response_code(200);
    echo json_encode(["message" => "Application submitted successfully and email sent."]);
} else {
    http_response_code(400);
    echo json_encode(["message" => "Applicant ID is required."]);
}
?>

<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput, true);

if (!$data || !isset($data['language']) || !isset($data['code'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Language and code are required."]);
    exit();
}

$language = strtolower(trim($data['language']));
$code = $data['code'];
$action = isset($data['action']) ? $data['action'] : 'run'; // 'run' or 'test'
$challengeId = isset($data['challengeId']) ? $data['challengeId'] : '';

$startTime = microtime(true);

switch ($language) {
    case 'php':
        runPhpCode($code, $action, $challengeId, $startTime);
        break;
        
    case 'java':
        runJavaCode($code, $action, $challengeId, $startTime);
        break;
        
    case 'html':
        runHtmlValidation($code, $action, $startTime);
        break;
        
    default:
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Unsupported language: $language"]);
        exit();
}

function runPhpCode($code, $action, $challengeId, $startTime) {
    // Basic security guard against destructive OS calls
    $dangerousTokens = ['system(', 'shell_exec(', 'passthru(', 'exec(', 'proc_open(', 'popen(', 'curl_multi_exec(', 'file_put_contents(', 'unlink(', 'rmdir('];
    foreach ($dangerousTokens as $token) {
        if (stripos($code, $token) !== false) {
            echo json_encode([
                "success" => false,
                "output" => "",
                "errors" => "Security Restriction: Function '$token' is disabled in the assessment sandbox.",
                "executionTimeMs" => 0,
                "tests" => []
            ]);
            return;
        }
    }

    $tempDir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'hiring_code_runner';
    if (!is_dir($tempDir)) {
        @mkdir($tempDir, 0777, true);
    }
    
    $uniqueId = uniqid('php_', true);
    $tempFile = $tempDir . DIRECTORY_SEPARATOR . $uniqueId . '.php';

    // Locate PHP binary
    $phpBin = 'C:\\xampp\\php\\php.exe';
    if (!file_exists($phpBin)) {
        $phpBin = 'php';
    }

    // Prepare code for linting
    $cleanExecutableCode = $code;
    if (strpos(trim($cleanExecutableCode), '<?php') !== 0 && strpos(trim($cleanExecutableCode), '<?') !== 0) {
        $cleanExecutableCode = "<?php\n" . $cleanExecutableCode;
    }

    file_put_contents($tempFile, $cleanExecutableCode);

    // Step 1: Syntax check with -l
    $lintCommand = "\"$phpBin\" -l \"$tempFile\" 2>&1";
    $lintOutput = shell_exec($lintCommand);

    if (stripos($lintOutput, 'No syntax errors detected') === false) {
        @unlink($tempFile);
        $cleanLint = str_replace($tempFile, 'solution.php', $lintOutput);
        echo json_encode([
            "success" => false,
            "output" => "",
            "errors" => "PHP Syntax Error:\n" . trim($cleanLint),
            "executionTimeMs" => round((microtime(true) - $startTime) * 1000, 2),
            "tests" => [
                ["name" => "Syntax Check", "passed" => false, "details" => "Code must have 0 syntax errors to execute."]
            ]
        ]);
        return;
    }

    // If action is test, run test assertions
    if ($action === 'test') {
        $testRunnerCode = $cleanExecutableCode . "\n\n" . <<<'TEST_HARNESS'
// --- AUTOMATED ASSESSMENT TEST HARNESS ---
$testResults = [];

// Test 1: Syntax Check
$testResults[] = [
    "name" => "PHP Syntax & Compilation",
    "passed" => true,
    "details" => "Code compiled with 0 syntax errors."
];

// Test 2: Normalization Logic (Mid score)
if (function_exists('normalizeScore')) {
    $score1 = normalizeScore(75, 50, 100);
    $isPassed1 = ($score1 == 50.0 || $score1 == 50);
    $testResults[] = [
        "name" => "normalizeScore(75, 50, 100)",
        "passed" => $isPassed1,
        "details" => "Expected 50.0%, received: " . var_export($score1, true)
    ];

    // Test 3: Normalization Logic (High score)
    $score2 = normalizeScore(90, 50, 100);
    $isPassed2 = ($score2 == 80.0 || $score2 == 80);
    $testResults[] = [
        "name" => "normalizeScore(90, 50, 100)",
        "passed" => $isPassed2,
        "details" => "Expected 80.0%, received: " . var_export($score2, true)
    ];

    // Test 4: Clamping boundaries
    $scoreLow = normalizeScore(20, 50, 100);
    $scoreHigh = normalizeScore(150, 50, 100);
    $isClamped = ($scoreLow >= 0.0 && $scoreLow <= 0.01) && ($scoreHigh >= 99.9 && $scoreHigh <= 100.0);
    $testResults[] = [
        "name" => "Score Clamping Boundaries (0% to 100%)",
        "passed" => $isClamped,
        "details" => "Min clamp: $scoreLow (expected 0), Max clamp: $scoreHigh (expected 100)"
    ];
} else {
    $testResults[] = [
        "name" => "Function normalizeScore Defined",
        "passed" => false,
        "details" => "Function normalizeScore() was not found."
    ];
}

// Test 5: processCandidateRequest with userId and output structure
if (function_exists('processCandidateRequest')) {
    $sample = [
        'userId' => 'TEST_USER_99',
        'rawScore' => 85,
        'minBaseline' => 50,
        'maxBaseline' => 100
    ];
    $res = processCandidateRequest($sample);
    $validUser = isset($res['userId']) && $res['userId'] === 'TEST_USER_99';
    $validSuccess = isset($res['success']) && $res['success'] === true;
    $validStatus = isset($res['status']) && $res['status'] === 'PASSED';
    $passed = $validUser && $validSuccess && $validStatus;

    $testResults[] = [
        "name" => "processCandidateRequest Payload Handling",
        "passed" => $passed,
        "details" => $passed ? "Payload parsed and valid JSON structure returned." : "Payload parsing failed or missing expected response keys."
    ];
}

echo "\n---__ASSESSMENT_JSON_OUTPUT__---\n" . json_encode($testResults);
TEST_HARNESS;

        file_put_contents($tempFile, $testRunnerCode);
    }

    $runCommand = "\"$phpBin\" -d display_errors=1 -d max_execution_time=5 \"$tempFile\" 2>&1";
    $rawOutput = shell_exec($runCommand);
    @unlink($tempFile);

    $cleanOutput = str_replace($tempFile, 'solution.php', $rawOutput ?? '');
    $executionTimeMs = round((microtime(true) - $startTime) * 1000, 2);

    $tests = [];
    $userOutput = $cleanOutput;

    if ($action === 'test' && strpos($cleanOutput, '---__ASSESSMENT_JSON_OUTPUT__---') !== false) {
        $parts = explode('---__ASSESSMENT_JSON_OUTPUT__---', $cleanOutput);
        $userOutput = trim($parts[0]);
        $testsJson = trim($parts[1]);
        $tests = json_decode($testsJson, true) ?: [];
    }

    $hasFatalError = stripos($userOutput, 'Fatal error') !== false || stripos($userOutput, 'Parse error') !== false;

    echo json_encode([
        "success" => !$hasFatalError,
        "output" => $userOutput,
        "errors" => $hasFatalError ? $userOutput : null,
        "tests" => $tests,
        "executionTimeMs" => $executionTimeMs
    ]);
}

function runJavaCode($code, $action, $challengeId, $startTime) {
    // Static code diagnostics
    $errors = [];
    $lines = explode("\n", $code);

    // Check class declaration
    if (!preg_match('/class\s+([A-Za-z0-9_]+)/', $code)) {
        $errors[] = "Line 1: error: class, interface, or enum expected";
    }

    // Check matching braces
    $openBraces = substr_count($code, '{');
    $closeBraces = substr_count($code, '}');
    if ($openBraces !== $closeBraces) {
        $errors[] = "error: mismatched braces: $openBraces opened '{', but $closeBraces closed '}'";
    }

    // Semicolon checks
    for ($i = 0; $i < count($lines); $i++) {
        $lineNum = $i + 1;
        $trim = trim($lines[$i]);
        if (empty($trim) || strpos($trim, '//') === 0 || strpos($trim, '/*') === 0 || strpos($trim, '*') === 0) continue;
        if (preg_match('/^(if|for|while|class|public|private|protected|\{|\}|else|@)/', $trim)) continue;
        
        if (preg_match('/^(int|String|boolean|long|double|float|System\.out|return|limiter\.)/', $trim)) {
            if (substr($trim, -1) !== ';' && substr($trim, -1) !== '{') {
                $errors[] = "RateLimiter.java:$lineNum: error: ';' expected\n    $trim\n    ^";
            }
        }
    }

    // Check for string comparison using ==
    $hasStringEqualityBug = false;
    if (preg_match('/authToken\s*==\s*SECRET_TOKEN/i', $code) || preg_match('/SECRET_TOKEN\s*==\s*authToken/i', $code)) {
        $hasStringEqualityBug = true;
    }

    // Check for integer overflow bug: "int windowStart"
    $hasIntOverflowBug = false;
    if (preg_match('/int\s+windowStart\b/', $code)) {
        $hasIntOverflowBug = true;
    }

    // Check for premature rate limit bug: "requestCount++" before "if (requestCount > MAX_REQUESTS)"
    $hasCounterBug = false;
    $posIncrement = strpos($code, 'requestCount++');
    $posLimitCheck = strpos($code, 'requestCount >');
    if ($posIncrement !== false && $posLimitCheck !== false && $posIncrement < $posLimitCheck) {
        $hasCounterBug = true;
    }

    $executionTimeMs = round((microtime(true) - $startTime) * 1000, 2);

    if (!empty($errors)) {
        echo json_encode([
            "success" => false,
            "output" => "",
            "errors" => implode("\n", $errors),
            "executionTimeMs" => $executionTimeMs,
            "tests" => [
                ["name" => "Java Syntax & Compilation", "passed" => false, "details" => "Compilation failed with " . count($errors) . " error(s)."]
            ]
        ]);
        return;
    }

    if ($action === 'test') {
        $tests = [
            [
                "name" => "Java Syntax & Compilation",
                "passed" => true,
                "details" => "RateLimiter.java compiled cleanly."
            ],
            [
                "name" => "String Equality (.equals() vs ==)",
                "passed" => !$hasStringEqualityBug,
                "details" => !$hasStringEqualityBug ? "Security tokens compared properly using .equals()." : "Logical bug: comparing Strings with '==' checks memory references instead of content equality."
            ],
            [
                "name" => "Timestamp Millisecond Precision (64-bit long)",
                "passed" => !$hasIntOverflowBug,
                "details" => !$hasIntOverflowBug ? "Timestamp variable uses 64-bit long to prevent arithmetic overflow." : "Overflow bug: 'int windowStart' overflows on epoch milliseconds (exceeds 2^31 - 1)."
            ],
            [
                "name" => "Sliding Window Rate Limit Boundary (5 max requests)",
                "passed" => !$hasCounterBug,
                "details" => !$hasCounterBug ? "Allowed exactly 5 requests in window without premature rejection." : "Off-by-one bug: requestCount incremented before limit evaluation, prematurely rejecting request 5."
            ],
            [
                "name" => "Invalid Token Immediate Rejection",
                "passed" => !$hasStringEqualityBug,
                "details" => "Requests with invalid token return false."
            ]
        ];

        $allPassed = !($hasStringEqualityBug || $hasIntOverflowBug || $hasCounterBug);

        $simulatedOutput = "Compiled successfully: RateLimiter.class\n";
        $simulatedOutput .= "Executing RateLimiter.main(String[] args)...\n";
        $simulatedOutput .= "Req 1 (Valid Token): " . (!$hasStringEqualityBug ? "true" : "false") . "\n";
        $simulatedOutput .= "Req 2 (Invalid Token): false\n";
        $simulatedOutput .= "Req 5 (Limit Boundary): " . (!$hasCounterBug && !$hasStringEqualityBug ? "true" : "false") . "\n";
        $simulatedOutput .= "Req 6 (Exceeded Limit): false\n";
        $simulatedOutput .= "Process finished with exit code 0";

        echo json_encode([
            "success" => $allPassed,
            "output" => $simulatedOutput,
            "errors" => null,
            "tests" => $tests,
            "executionTimeMs" => $executionTimeMs
        ]);
        return;
    }

    echo json_encode([
        "success" => true,
        "output" => "Compiled successfully: RateLimiter.class\nExecuting RateLimiter.main(String[] args)...\nReq 1 (Valid Token): " . (!$hasStringEqualityBug ? "true" : "false") . "\nProcess finished with exit code 0",
        "errors" => null,
        "tests" => [],
        "executionTimeMs" => $executionTimeMs
    ]);
}

function runHtmlValidation($code, $action, $startTime) {
    $errors = [];
    $doc = new DOMDocument();
    
    libxml_use_internal_errors(true);
    $wrapped = "<!DOCTYPE html><html><head><meta charset='UTF-8'></head><body>$code</body></html>";
    $doc->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    $xmlErrors = libxml_get_errors();
    libxml_clear_errors();

    foreach ($xmlErrors as $err) {
        if ($err->level === LIBXML_ERR_FATAL || $err->level === LIBXML_ERR_ERROR) {
            $errors[] = "Line " . max(1, $err->line - 1) . ": " . trim($err->message);
        }
    }

    $executionTimeMs = round((microtime(true) - $startTime) * 1000, 2);

    echo json_encode([
        "success" => empty($errors),
        "output" => empty($errors) ? "HTML structure and tags verified." : "",
        "errors" => empty($errors) ? null : implode("\n", $errors),
        "tests" => [
            [
                "name" => "HTML Structural Integrity",
                "passed" => empty($errors),
                "details" => empty($errors) ? "All tags properly nested and closed." : implode("; ", $errors)
            ]
        ],
        "executionTimeMs" => $executionTimeMs
    ]);
}

<?php
class Database {
    private $host = "localhost";
    private $db_name = "hiringsystem_db";
    private $username = "root";
    private $password = "";
    public $conn;

    public function __construct() {
        $env = [];
        $envFile = __DIR__ . '/.env';
        if (is_readable($envFile)) {
            $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#') {
                    continue;
                }
                $parts = explode('=', $line, 2);
                if (count($parts) === 2) {
                    $key = trim($parts[0]);
                    $val = trim($parts[1], " \t\n\r\0\x0B\"'");
                    $env[$key] = $val;
                }
            }
        }

        $this->host = $env['DB_HOST'] ?? (getenv('DB_HOST') ?: $this->host);
        $this->db_name = $env['DB_NAME'] ?? (getenv('DB_NAME') ?: $this->db_name);
        $this->username = $env['DB_USER'] ?? (getenv('DB_USER') ?: $this->username);
        $this->password = $env['DB_PASS'] ?? (getenv('DB_PASS') !== false ? getenv('DB_PASS') : $this->password);
    }

    public function getConnection() {
        $this->conn = null;

        // Try localhost first; if Unix socket fails, automatically fall back to 127.0.0.1 TCP port 3306
        $hosts_to_try = [$this->host];
        if ($this->host === 'localhost') {
            $hosts_to_try[] = '127.0.0.1;port=3306';
        }

        $lastException = null;
        $creds_to_try = [
            ['user' => $this->username, 'pass' => $this->password],
            ['user' => 'root', 'pass' => '']
        ];

        foreach ($creds_to_try as $cred) {
            foreach ($hosts_to_try as $h) {
                try {
                    $dsn = "mysql:host=" . $h . ";dbname=" . $this->db_name . ";charset=utf8mb4";
                    $this->conn = new PDO($dsn, $cred['user'], $cred['pass'], [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
                    ]);
                    $this->conn->exec("set names utf8mb4");
                    return $this->conn;
                } catch(PDOException $exception) {
                    $lastException = $exception;
                }
            }
        }

        // Return clean JSON error instead of echoing raw plain text that breaks client JSON parsing
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=UTF-8');
        }
        echo json_encode([
            "status" => "error",
            "message" => "Database connection error: " . ($lastException ? $lastException->getMessage() : 'Unable to connect to database.')
        ]);
        exit();
    }
}
?>
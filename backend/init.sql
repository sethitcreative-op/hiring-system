CREATE DATABASE IF NOT EXISTS hiringsystem_db;
USE hiringsystem_db;

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(150) UNIQUE,
    auth_token VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (username, email, password) VALUES 
('admin', 'admin@impactpro.ph', '$2y$10$GA9yFr5Qn0y9OxWiYprt0uhRmzW3swNxGZmYmalzv5IqTLbuzpXzG'), 
('iwailoord', 'iwailoord@impactpro.ph', '$2y$10$ikRB9ZoBIjv3NwSfo.eoGeexlHjHb9s62gwWGtf/z5V1RSyLZLlau') 
ON DUPLICATE KEY UPDATE password=VALUES(password), email=VALUES(email);

CREATE TABLE IF NOT EXISTS applicants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255),
    phone_number VARCHAR(20),
    address VARCHAR(255),
    applied_position VARCHAR(100),
    department VARCHAR(100),
    career_objective TEXT,
    education JSON,
    work_experience JSON,
    skills JSON,
    certifications JSON,
    references_data JSON,
    attachments JSON,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS typing_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    wpm_score INT NOT NULL,
    accuracy DECIMAL(5,2) DEFAULT NULL,
    errors INT DEFAULT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bpo_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    score_percentage DECIMAL(5,2) NOT NULL,
    total_questions INT DEFAULT NULL,
    correct_answers INT DEFAULT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS personality_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    overall_score INT NOT NULL,
    stress_tolerance_score INT DEFAULT NULL,
    teamwork_score INT DEFAULT NULL,
    detail_oriented_score INT DEFAULT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS coding_tests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_id INT NOT NULL,
    overall_score INT NOT NULL,
    html_score INT DEFAULT 0,
    php_score INT DEFAULT 0,
    java_score INT DEFAULT 0,
    total_tests_passed INT DEFAULT 0,
    total_tests INT DEFAULT 0,
    time_spent_seconds INT DEFAULT 0,
    submitted_code JSON DEFAULT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

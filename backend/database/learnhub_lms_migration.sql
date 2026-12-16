-- Apply once to an existing LearnHub database after importing learnhub_db.sql.
USE learnhub_db;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS subject VARCHAR(120) NULL,
    ADD COLUMN IF NOT EXISTS learning_progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS grade_label VARCHAR(8) NOT NULL DEFAULT 'N/A';

ALTER TABLE courses
    ADD COLUMN IF NOT EXISTS duration_hours DECIMAL(8,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS rating DECIMAL(3,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS thumbnail_url MEDIUMTEXT NULL,
    ADD COLUMN IF NOT EXISTS completion_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS progress_percent DECIMAL(5,2) NOT NULL DEFAULT 0;

ALTER TABLE submissions
    ADD COLUMN IF NOT EXISTS file_data MEDIUMBLOB NULL;

CREATE TABLE IF NOT EXISTS course_modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(180) NOT NULL,
    duration_hours DECIMAL(8,2) NOT NULL DEFAULT 0,
    type ENUM('Video','Assignment','Quiz','Reading') NOT NULL DEFAULT 'Video',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_modules_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exam_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL,
    question TEXT NOT NULL,
    options_json LONGTEXT NOT NULL,
    correct_option TINYINT UNSIGNED NOT NULL DEFAULT 0,
    explanation TEXT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_questions_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exam_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL,
    student_id INT NOT NULL,
    attempt_number INT UNSIGNED NOT NULL DEFAULT 1,
    answers_json LONGTEXT NOT NULL,
    score DECIMAL(8,2) NOT NULL DEFAULT 0,
    correct_count INT UNSIGNED NOT NULL DEFAULT 0,
    question_count INT UNSIGNED NOT NULL DEFAULT 0,
    time_taken_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    passed TINYINT(1) NOT NULL DEFAULT 0,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_attempt_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    CONSTRAINT fk_attempt_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_exam_attempt (exam_id, student_id, attempt_number)
) ENGINE=InnoDB;

ALTER TABLE exam_attempts
    ADD COLUMN IF NOT EXISTS status ENUM('InProgress','Submitted') NOT NULL DEFAULT 'Submitted',
    ADD COLUMN IF NOT EXISTS started_at DATETIME NULL,
    ADD COLUMN IF NOT EXISTS current_question INT UNSIGNED NOT NULL DEFAULT 0;


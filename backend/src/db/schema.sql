-- ============================================================================
-- Akinator Character Guessing Engine - Relational MySQL Database Schema
-- Academic Focus: DBMS (Relational Normalization, Indexing, Integrity Constraints)
-- ============================================================================

-- Ensure database exists
CREATE DATABASE IF NOT EXISTS akinator_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE akinator_db;

-- 1. Characters Entity Table (Strong Entity)
-- Represents known real/fictional entities in the knowledge base.
CREATE TABLE IF NOT EXISTS characters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(60) NOT NULL DEFAULT 'General',
    times_played INT NOT NULL DEFAULT 0,
    times_guessed INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_characters_name (name),
    INDEX idx_characters_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Questions Entity Table (Strong Entity)
-- Represents atomic binary/fuzzy attribute queries used to partition candidate sets.
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_text VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(60) NOT NULL DEFAULT 'General',
    usage_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_questions_text (question_text(100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Character Answers Relationship Table (Associative Entity / Bridge Table)
-- Normalization: 3NF compliant. Composite primary key prevents duplicate mappings.
-- ENUM guarantees Domain Integrity across valid ternary/fuzzy logic values.
CREATE TABLE IF NOT EXISTS character_answers (
    character_id INT NOT NULL,
    question_id INT NOT NULL,
    answer ENUM('yes', 'no', 'probably', 'probably_not', 'unknown') NOT NULL,
    PRIMARY KEY (character_id, question_id),
    CONSTRAINT fk_ca_character 
        FOREIGN KEY (character_id) REFERENCES characters(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ca_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_char_ans_lookup (question_id, answer)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Game Sessions Table (Analytical Logging - DSBD Focus)
-- Captures state, outcome, duration, and convergence confidence of each interactive run.
CREATE TABLE IF NOT EXISTS game_sessions (
    session_id VARCHAR(64) PRIMARY KEY,
    status ENUM('in_progress', 'guessed_correct', 'guessed_incorrect', 'abandoned') NOT NULL DEFAULT 'in_progress',
    questions_asked_count INT NOT NULL DEFAULT 0,
    predicted_character_id INT NULL,
    actual_character_id INT NULL,
    confidence_score DECIMAL(5, 4) NOT NULL DEFAULT 0.0000,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP NULL,
    CONSTRAINT fk_gs_predicted 
        FOREIGN KEY (predicted_character_id) REFERENCES characters(id) 
        ON DELETE SET NULL,
    CONSTRAINT fk_gs_actual 
        FOREIGN KEY (actual_character_id) REFERENCES characters(id) 
        ON DELETE SET NULL,
    INDEX idx_sessions_status (status),
    INDEX idx_sessions_started (started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Play Logs / Step Trace Table (Audit & Entropy Trajectory Logging)
-- Records step-by-step decision points, candidate contraction, and Information Gain tracking.
CREATE TABLE IF NOT EXISTS play_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    step_number INT NOT NULL,
    question_id INT NOT NULL,
    user_answer ENUM('yes', 'no', 'probably', 'probably_not', 'unknown') NOT NULL,
    candidate_count_remaining INT NOT NULL,
    top_candidate_id INT NULL,
    top_candidate_prob DECIMAL(5, 4) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pl_session 
        FOREIGN KEY (session_id) REFERENCES game_sessions(session_id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_pl_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_pl_top_candidate 
        FOREIGN KEY (top_candidate_id) REFERENCES characters(id) 
        ON DELETE SET NULL,
    INDEX idx_play_logs_session (session_id, step_number),
    INDEX idx_play_logs_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

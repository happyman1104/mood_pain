-- Database Schema for Mood & Pain Tracker Application
-- MySQL XAMPP Compatible Version
-- This SQL file creates all necessary tables with proper relationships

-- Create Database (for MySQL XAMPP)
CREATE DATABASE IF NOT EXISTS mood_pain_tracker_db;
USE mood_pain_tracker_db;

-- Drop existing tables if they exist (for clean installation)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS patient_registrations;
DROP TABLE IF EXISTS universal_qr_codes;
DROP TABLE IF EXISTS entries;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS users;

-- Users Table (Admin and Staff)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Patients Table
CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    address TEXT,
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active TINYINT(1) DEFAULT 1
);

-- Universal QR Codes Table
CREATE TABLE universal_qr_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) UNIQUE NOT NULL,
    patient_id INT,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL
);

-- Mood and Pain Tracking Entries
CREATE TABLE entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    mood_level INT CHECK(mood_level >= 1 AND mood_level <= 10),
    pain_level INT CHECK(pain_level >= 1 AND pain_level <= 10),
    activity_level INT CHECK(activity_level >= 1 AND activity_level <= 10),
    sleep_hours DECIMAL(3,1) CHECK(sleep_hours >= 0),
    medication TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- Patient Registration Requests (from QR codes)
CREATE TABLE patient_registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    qr_code_id INT NOT NULL,
    patient_name VARCHAR(100) NOT NULL,
    patient_email VARCHAR(100),
    patient_phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    address TEXT,
    medical_history TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (qr_code_id) REFERENCES universal_qr_codes(id) ON DELETE CASCADE
);

-- Roles Table (for future role-based permissions)
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    permissions TEXT, -- JSON array of permissions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Sessions (for authentication)
CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Audit Logs (for tracking changes)
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    patient_id INT,
    action VARCHAR(50) NOT NULL, -- CREATE, UPDATE, DELETE, LOGIN, etc.
    table_name VARCHAR(50) NOT NULL,
    record_id INT,
    old_values TEXT, -- JSON of old values
    new_values TEXT, -- JSON of new values
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL
);

-- Indexes for better performance
CREATE INDEX idx_patients_patient_id ON patients(patient_id);
CREATE INDEX idx_patients_email ON patients(email);
CREATE INDEX idx_entries_patient_id ON entries(patient_id);
CREATE INDEX idx_entries_created_at ON entries(created_at);
CREATE INDEX idx_universal_qr_code ON universal_qr_codes(code);
CREATE INDEX idx_universal_qr_patient_id ON universal_qr_codes(patient_id);
CREATE INDEX idx_patient_registrations_qr_id ON patient_registrations(qr_code_id);
CREATE INDEX idx_patient_registrations_status ON patient_registrations(status);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Note: MySQL automatically handles timestamp updates with ON UPDATE CURRENT_TIMESTAMP
-- No triggers needed as MySQL handles this automatically

-- Insert default admin user
INSERT INTO users (username, email, password_hash, role) VALUES 
('admin', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewvUdQOQK5t6zVlO', 'admin');

-- Insert default roles
INSERT INTO roles (name, description, permissions) VALUES 
('admin', 'Administrator', '["create_user", "read_user", "update_user", "delete_user", "create_patient", "read_patient", "update_patient", "delete_patient", "create_entry", "read_entry", "update_entry", "delete_entry"]'),
('staff', 'Staff Member', '["create_patient", "read_patient", "update_patient", "create_entry", "read_entry", "update_entry"]');

-- View for patient summary
CREATE VIEW patient_summary AS
SELECT 
    p.id,
    p.patient_id,
    p.name,
    p.email,
    p.phone,
    p.date_of_birth,
    p.gender,
    p.address,
    p.medical_history,
    p.created_at,
    p.is_active,
    COUNT(e.id) as total_entries,
    AVG(e.mood_level) as avg_mood,
    AVG(e.pain_level) as avg_pain,
    AVG(e.sleep_hours) as avg_sleep,
    MAX(e.created_at) as last_entry_date
FROM patients p
LEFT JOIN entries e ON p.id = e.patient_id
WHERE p.is_active = 1
GROUP BY p.id;

-- View for recent entries
CREATE VIEW recent_entries AS
SELECT 
    e.id,
    e.patient_id,
    p.name as patient_name,
    p.patient_id as patient_code,
    e.mood_level,
    e.pain_level,
    e.activity_level,
    e.sleep_hours,
    e.medication,
    e.notes,
    e.created_at
FROM entries e
JOIN patients p ON e.patient_id = p.id
WHERE p.is_active = 1
ORDER BY e.created_at DESC
LIMIT 100;

-- View for QR code usage statistics
CREATE VIEW qr_code_stats AS
SELECT 
    uqc.id,
    uqc.code,
    uqc.created_at,
    uqc.is_active,
    uqc.expires_at,
    COUNT(pr.id) as total_registrations,
    COUNT(CASE WHEN pr.status = 'approved' THEN 1 END) as approved_registrations,
    COUNT(CASE WHEN pr.status = 'rejected' THEN 1 END) as rejected_registrations,
    COUNT(CASE WHEN pr.status = 'pending' THEN 1 END) as pending_registrations
FROM universal_qr_codes uqc
LEFT JOIN patient_registrations pr ON uqc.id = pr.qr_code_id
GROUP BY uqc.id;

-- Function to get patient age (SQLite doesn't have built-in function for this)
-- This would need to be calculated in the application layer

-- Comments explaining the schema:
/*
This database schema supports a complete Mood & Pain Tracking application with the following features:

1. User Management:
   - Admin and staff users with role-based permissions
   - Secure password storage with hashing
   - Session management for authentication

2. Patient Management:
   - Complete patient profiles with medical history
   - Unique patient IDs for easy tracking
   - Active/inactive status management

3. Mood & Pain Tracking:
   - Daily entries for mood, pain, and activity levels (1-10 scale)
   - Sleep tracking (hours)
   - Medication tracking
   - Free-form notes

4. QR Code System:
   - Universal QR codes for patient registration
   - Expiration dates for QR codes
   - Registration request tracking with approval workflow

5. Data Integrity:
   - Foreign key constraints with proper CASCADE/SET NULL actions
   - Check constraints for data validation
   - Unique constraints where appropriate

6. Performance:
   - Strategic indexes on frequently queried columns
   - Views for common queries and reporting

7. Audit Trail:
   - Complete logging of all changes
   - Tracking of who made changes and when
   - Before/after values for audit purposes

8. Future Extensibility:
   - Role-based permissions system ready for expansion
   - Modular design allows for easy addition of new features

The schema is designed to be:
- Secure: Proper authentication and authorization
- Scalable: Indexes and efficient queries
- Maintainable: Clear relationships and constraints
- Auditable: Complete change tracking
- Flexible: Ready for future enhancements
*/

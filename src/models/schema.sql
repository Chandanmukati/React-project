-- Database: mental_health_pg_db

-- Table for tracking Appointments between Parents and Counselors
CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    parent_id VARCHAR(50) NOT NULL, -- Storing MongoDB ObjectId as string reference
    counselor_id VARCHAR(50) NOT NULL,
    appointment_date TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending', -- Pending, Confirmed, Completed, Cancelled
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for System Logs (Audit Trail)
CREATE TABLE IF NOT EXISTS system_logs (
    id SERIAL PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL,
    description TEXT,
    user_id VARCHAR(50), -- Optional reference to who triggered it
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example Insert
-- INSERT INTO system_logs (event_type, description, user_id) VALUES ('SYSTEM_START', 'Server started successfully', 'SYSTEM');

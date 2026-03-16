CREATE TABLE followups (
    id INT AUTO_INCREMENT PRIMARY KEY,

    enquiry_id INT NOT NULL,

    followup_date DATE NOT NULL,
    remark TEXT,
    next_followup_date DATE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id)
);
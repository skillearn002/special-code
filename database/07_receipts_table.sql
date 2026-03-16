CREATE TABLE receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,

    receipt_no VARCHAR(50) UNIQUE NOT NULL,

    student_id INT NOT NULL,

    payment_date DATE NOT NULL,

    amount INT NOT NULL,

    payment_mode VARCHAR(20),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (student_id) REFERENCES students(id)
);
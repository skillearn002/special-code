CREATE TABLE
    fees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        payment_date DATE NOT NULL,
        particular VARCHAR(100),
        receipt_no VARCHAR(50),
        amount INT NOT NULL,
        balance INT,
        payment_mode VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students (id)
    );
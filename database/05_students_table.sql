CREATE TABLE
    students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        roll_no VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        father_name VARCHAR(100),
        mobile VARCHAR(15) NOT NULL,
        dob DATE,
        qualification VARCHAR(100),
        course_id INT,
        registration_date DATE,
        registration_fee INT,
        high_fee_months INT,
        high_fee_amount INT,
        normal_fee_months INT,
        normal_fee_amount INT,
        exam_count INT,
        exam_fee INT,
        total_fee INT,
        photo VARCHAR(255),
        status VARCHAR(20) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses (id)
    );
CREATE TABLE enquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    enquiry_date DATE NOT NULL,
    name VARCHAR(100) NOT NULL,
    father_name VARCHAR(100),
    mobile VARCHAR(15) NOT NULL,
    qualification VARCHAR(100),

    course_id INT,

    registration_fee INT,
    high_fee_amount INT,
    high_fee_months INT,
    normal_fee_amount INT,
    normal_fee_months INT,
    exam_fee INT,

    lead_source VARCHAR(50),

    status VARCHAR(20) DEFAULT 'enquiry',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id) REFERENCES courses(id)
);
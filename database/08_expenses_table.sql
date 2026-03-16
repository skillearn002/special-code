CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,

    expense_date DATE NOT NULL,

    title VARCHAR(100),

    description TEXT,

    amount INT NOT NULL,

    payment_mode VARCHAR(20),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
const db = require('../config/db');

// =======================
// Enquiries List
// =======================

exports.listEnquiries = (req, res) => {
  const sql = `
SELECT 
e.*, 
c.course_name,

(
SELECT message
FROM followups
WHERE enquiry_id = e.id
ORDER BY id DESC
LIMIT 1
) AS last_followup

FROM enquiries e
LEFT JOIN courses c 
ON e.course_id = c.id

ORDER BY e.id DESC
`;

  db.query(sql, (err, results) => {
    if (err) throw err;

    res.render('enquiries/enquiries-list', {
      enquiries: results,
    });
  });
};

// =======================
// Show Add Enquiry Form
// =======================

exports.showAddForm = (req, res) => {
  const sql = 'SELECT id, course_name FROM courses ORDER BY course_name';

  db.query(sql, (err, courses) => {
    if (err) throw err;

    res.render('enquiries/add-enquiry', {
      courses: courses,
    });
  });
};

// =======================
// Insert Enquiry
// =======================

exports.addEnquiry = (req, res) => {
  const {
    enquiry_date,
    name,
    father_name,
    mobile,
    qualification,
    course_id,
    registration_fee,
    high_fee_months,
    high_fee_amount,
    normal_fee_months,
    normal_fee_amount,
    exam_fee,
    exam_count,
    lead_source,
  } = req.body;

  const sql = `
INSERT INTO enquiries
(enquiry_date,name,father_name,mobile,qualification,course_id,
registration_fee,high_fee_months,high_fee_amount,
normal_fee_months,normal_fee_amount,
exam_fee,exam_count,lead_source)
VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`;

  db.query(
    sql,
    [
      enquiry_date,
      name,
      father_name,
      mobile,
      qualification,
      course_id,
      registration_fee,
      high_fee_months,
      high_fee_amount,
      normal_fee_months,
      normal_fee_amount,
      exam_fee,
      exam_count,
      lead_source,
    ],
    (err) => {
      if (err) throw err;

      res.redirect('/enquiries');
    },
  );
};

// =======================
// View Enquiry
// =======================

exports.viewEnquiry = (req, res) => {
  const enquiryId = req.params.id;

  const enquirySql = `
SELECT e.*, c.course_name
FROM enquiries e
LEFT JOIN courses c 
ON e.course_id = c.id
WHERE e.id = ?
`;

  const followupSql = `
SELECT *
FROM followups
WHERE enquiry_id = ?
ORDER BY id DESC
`;

  db.query(enquirySql, [enquiryId], (err, enquiryResult) => {
    if (err) throw err;

    db.query(followupSql, [enquiryId], (err, followups) => {
      if (err) throw err;

      res.render('enquiries/view-enquiry', {
        enquiry: enquiryResult[0],
        followups: followups,
      });
    });
  });
};

// =======================
// Add Followup
// =======================

exports.addFollowup = (req, res) => {
  const enquiryId = req.params.id;
  const { followup_date, message, lead_status } = req.body;

  const sql = `
INSERT INTO followups
(enquiry_id,followup_date,message)
VALUES (?,?,?)
`;

  db.query(sql, [enquiryId, followup_date, message], (err) => {
    if (err) throw err;

    const updateLead = `
UPDATE enquiries
SET lead_status = ?
WHERE id = ?
`;

    db.query(updateLead, [lead_status, enquiryId]);

    res.redirect('/enquiries');
  });
};

// =======================
// Show Registration Form
// =======================

exports.showRegisterForm = (req, res) => {
  const enquiryId = req.params.id;

  const sql = `
SELECT e.*, c.course_name
FROM enquiries e
LEFT JOIN courses c 
ON e.course_id = c.id
WHERE e.id = ?
`;

  db.query(sql, [enquiryId], (err, result) => {
    if (err) throw err;

    res.render('fees/register-fee', {
      student: result[0],
    });
  });
};

// =======================
// Save Registration Fee
// =======================

exports.saveRegisterFee = (req, res) => {
  const enquiryId = req.params.id;
  const { amount, payment_mode, date } = req.body;

  const enquirySql = `
SELECT * FROM enquiries
WHERE id = ?
`;

  db.query(enquirySql, [enquiryId], (err, result) => {
    if (err) throw err;

    const enquiry = result[0];

    const rollNo = Math.floor(1000 + Math.random() * 9000);

    const studentSql = `
INSERT INTO students
(roll_no,name,mobile,course_id,status)
VALUES (?,?,?,?, 'inactive')
`;

    db.query(
      studentSql,
      [rollNo, enquiry.name, enquiry.mobile, enquiry.course_id],
      (err, studentResult) => {
        if (err) throw err;

        const studentId = studentResult.insertId;

        const feeSql = `
INSERT INTO fees
(student_id,fee_type,amount,payment_mode,payment_date,particular)
VALUES (?, 'registration', ?, ?, ?, 'Registration Fee')
`;

        db.query(
          feeSql,
          [studentId, amount, payment_mode, date],
          (err, feeResult) => {
            if (err) throw err;

            const updateSql = `
UPDATE enquiries
SET status='registered',
lead_status='converted'
WHERE id=?
`;

            db.query(updateSql, [enquiryId], (err) => {
              if (err) throw err;

              res.redirect('/registrations');
            });
          },
        );
      },
    );
  });
};

// =======================
// Show Receipt
// =======================

exports.showReceipt = (req, res) => {
  const id = req.params.id;
  const type = req.params.type;

  let sql = '';

  if (type === 'registration') {
    sql = `
SELECT f.*, s.name, s.roll_no, c.course_name
FROM fees f
LEFT JOIN students s ON f.student_id = s.id
LEFT JOIN courses c ON s.course_id = c.id
WHERE s.mobile = (
   SELECT mobile FROM enquiries WHERE id = ?
)
AND f.fee_type = 'registration'
ORDER BY f.id DESC
LIMIT 1
`;
  }

  if (type === 'installment') {
    sql = `
SELECT f.*, s.name, s.roll_no, c.course_name
FROM fees f
LEFT JOIN students s ON f.student_id = s.id
LEFT JOIN courses c ON s.course_id = c.id
WHERE s.mobile = (
   SELECT mobile FROM enquiries WHERE id = ?
)
AND f.fee_type = 'installment'
ORDER BY f.id DESC
LIMIT 1
`;
  }

  db.query(sql, [id], (err, result) => {
    if (err) throw err;

    if (!result.length) {
      return res.send('Receipt not available yet');
    }

    res.render('fees/receipt', {
      receipt: result[0],
    });
  });
};

// =======================
// Registered Students
// =======================

exports.registeredStudents = (req, res) => {
  const sql = `
SELECT e.*, c.course_name
FROM enquiries e
LEFT JOIN courses c
ON e.course_id = c.id
WHERE e.status IN ('registered','admitted')
ORDER BY e.enquiry_date DESC
`;

  db.query(sql, (err, result) => {
    if (err) throw err;

    res.render('registrations/list', {
      students: result,
    });
  });
};

// =======================
// Admission Form
// =======================

exports.showAdmissionForm = (req, res) => {
  const sql = `
SELECT e.*, c.course_name
FROM enquiries e
LEFT JOIN courses c
ON e.course_id = c.id
WHERE e.id = ?
`;

  db.query(sql, [req.params.id], (err, result) => {
    if (err) throw err;

    res.render('admissions/create', {
      enquiry: result[0],
    });
  });
};

// =======================
// Save Admission
// =======================

exports.saveAdmission = (req, res) => {
  const enquiryId = req.params.id;

  const {
    amount,
    payment_mode,
    date,
    registration_fee,
    high_fee_amount,
    high_fee_months,
    normal_fee_amount,
    normal_fee_months,
    exam_fee,
    exam_count,
  } = req.body;

  /* 1️⃣ Convert values */

  const regFee = Number(registration_fee) || 0;

  const highFeeAmount = Number(high_fee_amount) || 0;
  const highFeeMonths = Number(high_fee_months) || 0;

  const normalFeeAmount = Number(normal_fee_amount) || 0;
  const normalFeeMonths = Number(normal_fee_months) || 0;

  const examFee = Number(exam_fee) || 0;
  const examCount = Number(exam_count) || 0;

  const firstInstallment = Number(amount) || 0;

  /* 2️⃣ Total fee calculation */

  const total_fee =
    highFeeMonths * highFeeAmount +
    normalFeeMonths * normalFeeAmount +
    examFee * examCount +
    regFee;

  /* 3️⃣ Update enquiry */

  const updateFeeSql = `
UPDATE enquiries
SET
registration_fee=?,
high_fee_amount=?,
high_fee_months=?,
normal_fee_amount=?,
normal_fee_months=?,
exam_fee=?,
exam_count=?
WHERE id=?
`;

  db.query(
    updateFeeSql,
    [
      regFee,
      high_fee_amount,
      high_fee_months,
      normal_fee_amount,
      normal_fee_months,
      exam_fee,
      exam_count,
      enquiryId,
    ],
    (err) => {
      if (err) throw err;

      /* 4️⃣ Get enquiry */

      const enquirySql = `SELECT * FROM enquiries WHERE id=?`;

      db.query(enquirySql, [enquiryId], (err, result) => {
        if (err) throw err;

        const enquiry = result[0];

        /* 5️⃣ Find student */

        const studentSql = `SELECT * FROM students WHERE mobile=?`;

        db.query(studentSql, [enquiry.mobile], (err, studentRes) => {
          if (err) throw err;

          const student = studentRes[0];

          /* 6️⃣ Update student */

          const updateStudentSql = `
UPDATE students
SET
father_name=?,
registration_fee=?,
high_fee_amount=?,
high_fee_months=?,
normal_fee_amount=?,
normal_fee_months=?,
exam_fee=?,
exam_count=?,
total_fee=?
WHERE id=?
`;

          db.query(
            updateStudentSql,
            [
              enquiry.father_name,
              regFee,
              high_fee_amount,
              high_fee_months,
              normal_fee_amount,
              normal_fee_months,
              exam_fee,
              exam_count,
              total_fee,
              student.id,
            ],
            (err) => {
              if (err) throw err;

              /* 8️⃣ Insert First Installment */

              if (firstInstallment > 0) {
                const feeSql = `
INSERT INTO fees
(student_id,fee_type,amount,payment_mode,payment_date,particular)
VALUES (?, 'installment', ?, ?, ?, 'First Installment')
`;

                db.query(feeSql, [
                  student.id,
                  firstInstallment,
                  payment_mode,
                  date,
                ]);
              }

              /* 9️⃣ Update status */

              db.query("UPDATE enquiries SET status='admitted' WHERE id=?", [
                enquiryId,
              ]);

              db.query("UPDATE students SET status='active' WHERE id=?", [
                student.id,
              ]);

              res.redirect('/students');
            },
          );
        });
      });
    },
  );
};
// =======================
// Active Students
// =======================

exports.activeStudents = (req, res) => {
  const sql = `
SELECT s.*, c.course_name
FROM students s
LEFT JOIN courses c
ON s.course_id = c.id
WHERE s.status='active'
ORDER BY s.id DESC
`;

  db.query(sql, (err, result) => {
    if (err) throw err;

    res.render('students/list', {
      students: result,
    });
  });
};

// =======================
// Student Profile
// =======================
exports.studentProfile = (req, res) => {
  const studentId = req.params.id;

  const studentSql = `
SELECT s.*, c.course_name
FROM students s
LEFT JOIN courses c ON s.course_id = c.id
WHERE s.id = ?
`;

  const feesSql = `
SELECT *
FROM fees
WHERE student_id = ?
ORDER BY payment_date ASC
`;

  const paidSql = `
SELECT SUM(amount) as total_paid
FROM fees
WHERE student_id = ?
AND fee_type != 'registration'
`;

  db.query(studentSql, [studentId], (err, studentResult) => {
    if (err) throw err;

    const student = studentResult[0];

    db.query(feesSql, [studentId], (err, feesResult) => {
      if (err) throw err;

      db.query(paidSql, [studentId], (err, paidResult) => {
        if (err) throw err;

        /* TOTAL PAID */

        const totalPaid = paidResult[0].total_paid || 0;

        /* TOTAL FEE */

        const totalFee = student.total_fee || 0;

        /* BALANCE */

        const balance = totalFee - totalPaid;

        /* COURSE START DATE */

        const startDate = new Date(student.created_at || Date.now());

        const today = new Date();

        /* MONTHS PASSED */

        let monthsPassed =
          (today.getFullYear() - startDate.getFullYear()) * 12 +
          (today.getMonth() - startDate.getMonth());

        if (monthsPassed < 0) {
          monthsPassed = 0;
        }

        /* FEE STRUCTURE */

        const highMonths = student.high_fee_months || 0;
        const normalMonths = student.normal_fee_months || 0;

        const highAmount = student.high_fee_amount || 0;
        const normalAmount = student.normal_fee_amount || 0;

        const totalMonths = highMonths + normalMonths;

        /* MONTHLY FEE FOR CARD DISPLAY */

        let monthlyFee = 0;

        if (highMonths > 0) {
          monthlyFee = highAmount;
        } else {
          monthlyFee = normalAmount;
        }

        /* INSTALLMENT TIMELINE */

        const timeline = [];

        for (let i = 0; i < totalMonths; i++) {
          let expected = 0;

          if (i < highMonths) {
            expected = highAmount;
          } else {
            expected = normalAmount;
          }

          let paid = 0;

          feesResult.forEach((f) => {
            const paymentDate = new Date(f.payment_date);

            const paymentMonth = paymentDate.getMonth();

            const courseMonth = startDate.getMonth() + i;

            if (paymentMonth === courseMonth) {
              paid += f.amount;
            }
          });

          let monthDue = expected - paid;

          if (monthDue < 0) {
            monthDue = 0;
          }

          timeline.push({
            month: i + 1,
            expected,
            paid,
            due: monthDue,
          });
        }

        /* EXPECTED PAYMENT TILL NOW */

        let expectedPayment = 0;

        for (let i = 0; i <= monthsPassed && i < timeline.length; i++) {
          expectedPayment += timeline[i].expected;
        }

        /* DUE / ADVANCE */

        let due = 0;
        let advance = 0;

        if (totalPaid < expectedPayment) {
          due = expectedPayment - totalPaid;
        } else {
          advance = totalPaid - expectedPayment;
        }

        /* NEXT INSTALLMENT DUE DATE */

        const today = new Date();

        let dueDay = student.due_day || 10;

        let nextDueDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          dueDay,
        );

        /* if due date already passed */

        if (today.getDate() > dueDay) {
          nextDueDate = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            dueDay,
          );
        }

        /* RENDER */

        res.render('students/profile', {
          student,
          fees: feesResult,
          totalPaid,
          balance,
          due,
          advance,
          monthlyFee,
          monthsPassed,
          totalMonths,
          nextDueDate,
        });
      });
    });
  });
};
//  =======================
// Show Add Installment Form
// =======================
exports.showInstallmentForm = (req, res) => {
  const studentId = req.params.id;

  const sql = `
SELECT *
FROM students
WHERE id = ?
`;

  db.query(sql, [studentId], (err, result) => {
    if (err) throw err;

    res.render('fees/add-installment', {
      student: result[0],
    });
  });
};

//  =======================
// Save Installment
// =======================
exports.saveInstallment = (req, res) => {
  const studentId = req.params.id;

  const { amount, payment_mode, date } = req.body;

  const sql = `
INSERT INTO fees
(student_id,fee_type,amount,payment_mode,payment_date,particular)
VALUES (?, 'installment', ?, ?, ?, 'Installment')
`;

  db.query(sql, [studentId, amount, payment_mode, date], (err) => {
    if (err) throw err;

    res.redirect('/students/profile/' + studentId);
  });
};

//  =======================
// Edit Student Form
// =======================
exports.editStudentForm = (req, res) => {
  const studentId = req.params.id;

  const sql = `
SELECT *
FROM students
WHERE id = ?
`;

  db.query(sql, [studentId], (err, result) => {
    if (err) throw err;

    res.render('students/edit', {
      student: result[0],
    });
  });
};
//  =======================
// Update Student
// =======================
exports.updateStudent = (req, res) => {
  const studentId = req.params.id;

  const roll_no = req.body.roll_no;
  const dob = req.body.dob;

  let photo = null;

  if (req.file) {
    photo = req.file.filename;
  }

  const sql = `
  UPDATE students
  SET roll_no=?, dob=?, photo=IFNULL(?,photo)
  WHERE id=?
  `;

  db.query(sql, [roll_no, dob, photo, studentId], (err) => {
    if (err) throw err;

    res.redirect('/students/profile/' + studentId);
  });
};

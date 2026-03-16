const express = require('express');
const router = express.Router();

const enquiryController = require('../controllers/enquiryController');
const upload = require('../utils/upload');

// Enquiries
router.get('/enquiries', enquiryController.listEnquiries);
router.get('/enquiries/add', enquiryController.showAddForm);
router.post('/enquiries/add', enquiryController.addEnquiry);
router.get('/enquiries/view/:id', enquiryController.viewEnquiry);

// Followups
router.post('/enquiries/followup/:id', enquiryController.addFollowup);

// Registration
router.get('/fees/register/:id', enquiryController.showRegisterForm);
router.post('/fees/register/:id', enquiryController.saveRegisterFee);

// Receipt
router.get('/fees/receipt/:id/:type', enquiryController.showReceipt);
// Registered students
router.get('/registrations', enquiryController.registeredStudents);

// Admission
router.get('/admissions/create/:id', enquiryController.showAdmissionForm);
router.post('/admissions/create/:id', enquiryController.saveAdmission);

// Active Students
router.get('/students', enquiryController.activeStudents);

// Student Profile
router.get('/students/profile/:id', enquiryController.studentProfile);

// Installments
router.get('/fees/add/:id', enquiryController.showInstallmentForm);
router.post('/fees/add/:id', enquiryController.saveInstallment);

// Edit Student
router.get('/students/edit/:id', enquiryController.editStudentForm);

router.post(
  '/students/edit/:id',
  upload.single('photo'),
  enquiryController.updateStudent,
);
module.exports = router;

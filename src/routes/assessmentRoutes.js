const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/assessmentController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

router.post('/submit', isAuthenticated, hasRole('Parent', 'Teacher', 'Counselor'), assessmentController.submitAssessment);
router.get('/history/:studentId', isAuthenticated, assessmentController.getStudentHistory);
router.get('/export/:studentId', isAuthenticated, assessmentController.exportReport);

module.exports = router;

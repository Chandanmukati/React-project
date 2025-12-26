const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

router.post('/', isAuthenticated, hasRole('Parent', 'Admin'), studentController.createStudent);
router.get('/my', isAuthenticated, hasRole('Parent'), studentController.getMyChildren);
router.get('/', isAuthenticated, hasRole('Counselor', 'Teacher', 'Admin'), studentController.getAllStudents);

module.exports = router;

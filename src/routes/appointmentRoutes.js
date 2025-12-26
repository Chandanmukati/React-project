const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { isAuthenticated, hasRole } = require('../middleware/auth');

router.post('/book', isAuthenticated, hasRole('Parent'), appointmentController.bookAppointment);
router.get('/', isAuthenticated, appointmentController.getAppointments);
router.patch('/status', isAuthenticated, hasRole('Counselor'), appointmentController.updateAppointmentStatus);

module.exports = router;

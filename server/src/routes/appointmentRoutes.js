const express = require('express');
const { bookAppointment, listAppointments, updateAppointmentStatus } = require('../controllers/appointmentController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('MOTHER'), bookAppointment);
router.get('/', requireAuth, listAppointments);
router.patch('/:id', requireAuth, requireRole('HOSPITAL', 'MOTHER'), updateAppointmentStatus);

module.exports = router;

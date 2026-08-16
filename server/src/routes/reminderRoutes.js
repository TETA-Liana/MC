const express = require('express');
const { createReminder, listMyReminders, updateReminderStatus } = require('../controllers/reminderController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('HOSPITAL', 'ADMIN'), createReminder);
router.get('/', requireAuth, requireRole('MOTHER'), listMyReminders);
router.patch('/:id', requireAuth, requireRole('MOTHER'), updateReminderStatus);

module.exports = router;

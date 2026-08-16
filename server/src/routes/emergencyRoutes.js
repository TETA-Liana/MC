const express = require('express');
const { createEmergency, listEmergencies, updateEmergencyStatus } = require('../controllers/emergencyController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('MOTHER'), createEmergency);
router.get('/', requireAuth, listEmergencies);
router.patch('/:id', requireAuth, requireRole('HOSPITAL', 'ADMIN'), updateEmergencyStatus);

module.exports = router;

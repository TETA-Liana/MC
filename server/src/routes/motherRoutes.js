const express = require('express');
const { getProfile, updateProfile, listPatientsForHospital } = require('../controllers/motherController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', requireAuth, requireRole('MOTHER'), getProfile);
router.put('/profile', requireAuth, requireRole('MOTHER'), updateProfile);
router.get('/patients', requireAuth, requireRole('HOSPITAL'), listPatientsForHospital);

module.exports = router;

const express = require('express');
const { addDoctor, listDoctors, updateDoctor, deleteDoctor } = require('../controllers/hospitalController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, requireRole('HOSPITAL'), addDoctor);
router.get('/', requireAuth, requireRole('HOSPITAL'), listDoctors);
router.put('/:id', requireAuth, requireRole('HOSPITAL'), updateDoctor);
router.delete('/:id', requireAuth, requireRole('HOSPITAL'), deleteDoctor);

module.exports = router;

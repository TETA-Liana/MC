const express = require('express');
const {
  listHospitals, getHospital, getMyHospital, updateMyHospital, getDashboardStats,
} = require('../controllers/hospitalController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', listHospitals); // public directory
router.get('/me', requireAuth, requireRole('HOSPITAL'), getMyHospital);
router.put('/me', requireAuth, requireRole('HOSPITAL'), updateMyHospital);
router.get('/me/stats', requireAuth, requireRole('HOSPITAL'), getDashboardStats);
router.get('/:id', getHospital); // public detail page

module.exports = router;

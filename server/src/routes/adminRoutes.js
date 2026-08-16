const express = require('express');
const {
  listMothers, listHospitals, updateHospitalStatus, toggleUserActive, getAnalytics,
  createAnnouncement, listAnnouncements, deleteAnnouncement,
} = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN'));

router.get('/mothers', listMothers);
router.get('/hospitals', listHospitals);
router.patch('/hospitals/:id/status', updateHospitalStatus);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.get('/analytics', getAnalytics);
router.post('/announcements', createAnnouncement);
router.get('/announcements', listAnnouncements);
router.delete('/announcements/:id', deleteAnnouncement);

module.exports = router;

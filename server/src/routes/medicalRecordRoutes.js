const express = require('express');
const { uploadRecord, listRecords, exportRecordsPDF } = require('../controllers/medicalRecordController');
const { requireAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, requireRole('HOSPITAL'), upload.single('file'), uploadRecord);
router.get('/', requireAuth, listRecords);
router.get('/export/pdf', requireAuth, requireRole('MOTHER'), exportRecordsPDF);
router.get('/export/pdf/:motherId', requireAuth, requireRole('HOSPITAL', 'ADMIN'), exportRecordsPDF);

module.exports = router;

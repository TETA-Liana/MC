const prisma = require('../utils/prisma');
const { streamMedicalRecordsPDF } = require('../utils/pdf');

// Hospital uploads a medical record for one of its patients
async function uploadRecord(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const { motherId, title, description } = req.body;
    if (!motherId || !title) return res.status(400).json({ message: 'motherId and title are required' });
    if (!req.file) return res.status(400).json({ message: 'file is required' });

    const mother = await prisma.motherProfile.findUnique({ where: { id: motherId } });
    if (!mother) return res.status(404).json({ message: 'Mother not found' });

    const record = await prisma.medicalRecord.create({
      data: {
        motherId,
        hospitalId: hospital.id,
        title,
        description,
        fileUrl: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
      },
    });

    res.status(201).json({ record });
  } catch (err) {
    next(err);
  }
}

async function listRecords(req, res, next) {
  try {
    let motherId;
    if (req.user.role === 'MOTHER') {
      const profile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
      motherId = profile.id;
    } else {
      motherId = req.query.motherId;
      if (!motherId) return res.status(400).json({ message: 'motherId query param is required' });
    }

    const records = await prisma.medicalRecord.findMany({
      where: { motherId },
      include: { hospital: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ records });
  } catch (err) {
    next(err);
  }
}

// Exports a mother's medical records as a downloadable PDF
async function exportRecordsPDF(req, res, next) {
  try {
    let motherId;
    if (req.user.role === 'MOTHER') {
      const profile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
      motherId = profile.id;
    } else {
      motherId = req.params.motherId;
    }

    const mother = await prisma.motherProfile.findUnique({
      where: { id: motherId },
      include: { user: { select: { fullName: true } } },
    });
    if (!mother) return res.status(404).json({ message: 'Mother not found' });

    const records = await prisma.medicalRecord.findMany({
      where: { motherId },
      include: { hospital: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });

    streamMedicalRecordsPDF(res, { mother, records });
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadRecord, listRecords, exportRecordsPDF };

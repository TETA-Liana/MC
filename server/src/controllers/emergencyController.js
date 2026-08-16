const prisma = require('../utils/prisma');
const { sendEmail } = require('../utils/email');

// Mother triggers an SOS request, optionally with geolocation
async function createEmergency(req, res, next) {
  try {
    const profile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id }, include: { hospital: true } });
    if (!profile) return res.status(404).json({ message: 'Mother profile not found' });

    const { message, latitude, longitude } = req.body;

    const emergency = await prisma.emergencyRequest.create({
      data: {
        motherId: profile.id,
        userId: req.user.id,
        hospitalId: profile.hospitalId || null,
        message,
        latitude,
        longitude,
      },
    });

    if (profile.hospital) {
      const hospitalUser = await prisma.user.findUnique({ where: { id: profile.hospital.userId } });
      sendEmail({
        to: hospitalUser.email,
        subject: '🚨 MamaLink Emergency SOS Request',
        html: `<p><strong>${req.user.fullName}</strong> has triggered an emergency SOS.</p><p>${message || ''}</p>`,
      });
    }

    res.status(201).json({ emergency });
  } catch (err) {
    next(err);
  }
}

async function listEmergencies(req, res, next) {
  try {
    if (req.user.role === 'MOTHER') {
      const profile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
      const emergencies = await prisma.emergencyRequest.findMany({
        where: { motherId: profile.id },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ emergencies });
    }

    if (req.user.role === 'HOSPITAL') {
      const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
      const emergencies = await prisma.emergencyRequest.findMany({
        where: { hospitalId: hospital.id },
        include: { mother: { include: { user: { select: { fullName: true, phone: true } } } } },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ emergencies });
    }

    const emergencies = await prisma.emergencyRequest.findMany({
      include: { mother: { include: { user: { select: { fullName: true } } } }, hospital: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ emergencies });
  } catch (err) {
    next(err);
  }
}

// Hospital acknowledges / resolves an emergency
async function updateEmergencyStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['OPEN', 'ACKNOWLEDGED', 'RESOLVED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const emergency = await prisma.emergencyRequest.update({ where: { id: req.params.id }, data: { status } });
    res.json({ emergency });
  } catch (err) {
    next(err);
  }
}

module.exports = { createEmergency, listEmergencies, updateEmergencyStatus };

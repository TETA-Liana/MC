const prisma = require('../utils/prisma');
const { calculateDueDate, calculateCurrentWeek, trimesterForWeek } = require('../utils/pregnancy');

async function getProfile(req, res, next) {
  try {
    const profile = await prisma.motherProfile.findUnique({
      where: { userId: req.user.id },
      include: { user: { select: { id: true, fullName: true, email: true, phone: true } }, hospital: true },
    });
    if (!profile) return res.status(404).json({ message: 'Mother profile not found' });

    const currentWeek = calculateCurrentWeek(profile.lastMenstrualDate);
    res.json({
      profile: {
        ...profile,
        currentWeek,
        trimester: trimesterForWeek(currentWeek),
        weeksRemaining: Math.max(0, 40 - currentWeek),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const {
      dateOfBirth, bloodGroup, address, emergencyContactName, emergencyContactPhone,
      lastMenstrualDate, gravida, para, highRisk, hospitalId,
    } = req.body;

    const dueDate = lastMenstrualDate ? calculateDueDate(lastMenstrualDate) : undefined;
    const currentWeek = lastMenstrualDate ? calculateCurrentWeek(lastMenstrualDate) : undefined;

    const profile = await prisma.motherProfile.update({
      where: { userId: req.user.id },
      data: {
        ...(dateOfBirth !== undefined && { dateOfBirth: new Date(dateOfBirth) }),
        ...(bloodGroup !== undefined && { bloodGroup }),
        ...(address !== undefined && { address }),
        ...(emergencyContactName !== undefined && { emergencyContactName }),
        ...(emergencyContactPhone !== undefined && { emergencyContactPhone }),
        ...(lastMenstrualDate !== undefined && { lastMenstrualDate: new Date(lastMenstrualDate), dueDate, currentWeek }),
        ...(gravida !== undefined && { gravida }),
        ...(para !== undefined && { para }),
        ...(highRisk !== undefined && { highRisk }),
        ...(hospitalId !== undefined && { hospitalId }),
      },
    });

    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

// Used by hospital dashboards to list their patients
async function listPatientsForHospital(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const mothers = await prisma.motherProfile.findMany({
      where: { hospitalId: hospital.id },
      include: { user: { select: { id: true, fullName: true, email: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ mothers });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, listPatientsForHospital };

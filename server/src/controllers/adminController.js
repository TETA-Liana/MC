const prisma = require('../utils/prisma');
const { sendEmail } = require('../utils/email');

async function listMothers(req, res, next) {
  try {
    const mothers = await prisma.motherProfile.findMany({
      include: { user: { select: { id: true, fullName: true, email: true, phone: true, isActive: true } }, hospital: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ mothers });
  } catch (err) {
    next(err);
  }
}

async function listHospitals(req, res, next) {
  try {
    const { status } = req.query;
    const hospitals = await prisma.hospital.findMany({
      where: { ...(status && { status }) },
      include: { user: { select: { id: true, fullName: true, email: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ hospitals });
  } catch (err) {
    next(err);
  }
}

// Approve, reject, or suspend a hospital application
async function updateHospitalStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const hospital = await prisma.hospital.update({
      where: { id: req.params.id },
      data: { status },
      include: { user: true },
    });

    sendEmail({
      to: hospital.user.email,
      subject: `MamaLink: Hospital application ${status}`,
      html: `<p>Hi ${hospital.user.fullName}, your hospital "${hospital.name}" application status is now: <strong>${status}</strong>.</p>`,
    });

    res.json({ hospital });
  } catch (err) {
    next(err);
  }
}

async function toggleUserActive(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const updated = await prisma.user.update({ where: { id: req.params.id }, data: { isActive: !user.isActive } });
    const { password, ...safeUser } = updated;
    res.json({ user: safeUser });
  } catch (err) {
    next(err);
  }
}

// Aggregate platform analytics: registrations, appointments, deliveries (completed pregnancies)
async function getAnalytics(req, res, next) {
  try {
    const [
      totalMothers, totalHospitals, approvedHospitals, pendingHospitals,
      totalAppointments, pendingAppointments, completedAppointments,
      openEmergencies, totalMessages,
    ] = await Promise.all([
      prisma.motherProfile.count(),
      prisma.hospital.count(),
      prisma.hospital.count({ where: { status: 'APPROVED' } }),
      prisma.hospital.count({ where: { status: 'PENDING' } }),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: 'PENDING' } }),
      prisma.appointment.count({ where: { status: 'COMPLETED' } }),
      prisma.emergencyRequest.count({ where: { status: { in: ['OPEN', 'ACKNOWLEDGED'] } } }),
      prisma.message.count(),
    ]);

    // Registrations over the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const recentMothers = await prisma.motherProfile.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });
    const registrationsByMonth = {};
    recentMothers.forEach((m) => {
      const key = `${m.createdAt.getFullYear()}-${String(m.createdAt.getMonth() + 1).padStart(2, '0')}`;
      registrationsByMonth[key] = (registrationsByMonth[key] || 0) + 1;
    });

    res.json({
      analytics: {
        totalMothers, totalHospitals, approvedHospitals, pendingHospitals,
        totalAppointments, pendingAppointments, completedAppointments,
        openEmergencies, totalMessages, registrationsByMonth,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function createAnnouncement(req, res, next) {
  try {
    const { title, body, audience } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'title and body are required' });
    const announcement = await prisma.announcement.create({
      data: { title, body, audience: audience || 'ALL' },
    });
    res.status(201).json({ announcement });
  } catch (err) {
    next(err);
  }
}

async function listAnnouncements(req, res, next) {
  try {
    const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
}

async function deleteAnnouncement(req, res, next) {
  try {
    await prisma.announcement.delete({ where: { id: req.params.id } });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listMothers, listHospitals, updateHospitalStatus, toggleUserActive, getAnalytics,
  createAnnouncement, listAnnouncements, deleteAnnouncement,
};

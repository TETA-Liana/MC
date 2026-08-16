const prisma = require('../utils/prisma');
const { sendEmail, appointmentConfirmationEmail } = require('../utils/email');

// Mothers book an appointment with a hospital (and optionally a specific doctor)
async function bookAppointment(req, res, next) {
  try {
    const motherProfile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
    if (!motherProfile) return res.status(404).json({ message: 'Mother profile not found' });

    const { hospitalId, doctorId, date, reason } = req.body;
    if (!hospitalId || !date) return res.status(400).json({ message: 'hospitalId and date are required' });

    const hospital = await prisma.hospital.findUnique({ where: { id: hospitalId } });
    if (!hospital || hospital.status !== 'APPROVED') {
      return res.status(400).json({ message: 'Hospital not available for booking' });
    }

    const appointment = await prisma.appointment.create({
      data: { motherId: motherProfile.id, hospitalId, doctorId, date: new Date(date), reason },
      include: { hospital: true },
    });

    res.status(201).json({ appointment });
  } catch (err) {
    next(err);
  }
}

// Lists appointments scoped to the caller's role
async function listAppointments(req, res, next) {
  try {
    const { status } = req.query;

    if (req.user.role === 'MOTHER') {
      const motherProfile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
      const appointments = await prisma.appointment.findMany({
        where: { motherId: motherProfile.id, ...(status && { status }) },
        include: { hospital: true, doctor: true },
        orderBy: { date: 'desc' },
      });
      return res.json({ appointments });
    }

    if (req.user.role === 'HOSPITAL') {
      const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
      const appointments = await prisma.appointment.findMany({
        where: { hospitalId: hospital.id, ...(status && { status }) },
        include: { mother: { include: { user: { select: { fullName: true, email: true, phone: true } } } }, doctor: true },
        orderBy: { date: 'desc' },
      });
      return res.json({ appointments });
    }

    // ADMIN: view all
    const appointments = await prisma.appointment.findMany({
      where: { ...(status && { status }) },
      include: { hospital: true, mother: { include: { user: { select: { fullName: true } } } } },
      orderBy: { date: 'desc' },
    });
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
}

// Hospital approves/rejects/completes an appointment
async function updateAppointmentStatus(req, res, next) {
  try {
    const { status, notes } = req.body;
    const allowed = ['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'];
    if (!allowed.includes(status)) return res.status(400).json({ message: `status must be one of ${allowed.join(', ')}` });

    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: { hospital: true, mother: { include: { user: true } } },
    });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (req.user.role === 'HOSPITAL' && appointment.hospital.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not your hospital appointment' });
    }
    if (req.user.role === 'MOTHER' && status !== 'CANCELLED') {
      return res.status(403).json({ message: 'Mothers may only cancel appointments' });
    }

    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status, ...(notes !== undefined && { notes }) },
    });

    const email = appointmentConfirmationEmail({
      motherName: appointment.mother.user.fullName,
      hospitalName: appointment.hospital.name,
      date: appointment.date,
      status,
    });
    sendEmail({ to: appointment.mother.user.email, ...email });

    res.json({ appointment: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { bookAppointment, listAppointments, updateAppointmentStatus };

const prisma = require('../utils/prisma');

// Public hospital directory - search & list approved hospitals
async function listHospitals(req, res, next) {
  try {
    const { search, city } = req.query;
    const hospitals = await prisma.hospital.findMany({
      where: {
        status: 'APPROVED',
        ...(city && { city: { equals: city, mode: 'insensitive' } }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { city: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      select: {
        id: true, name: true, address: true, city: true, phone: true,
        description: true, latitude: true, longitude: true,
        _count: { select: { doctors: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json({ hospitals });
  } catch (err) {
    next(err);
  }
}

async function getHospital(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({
      where: { id: req.params.id },
      include: { doctors: true },
    });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    res.json({ hospital });
  } catch (err) {
    next(err);
  }
}

async function getMyHospital(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({
      where: { userId: req.user.id },
      include: { doctors: true },
    });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    res.json({ hospital });
  } catch (err) {
    next(err);
  }
}

async function updateMyHospital(req, res, next) {
  try {
    const { name, address, city, phone, description, latitude, longitude } = req.body;
    const hospital = await prisma.hospital.update({
      where: { userId: req.user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(phone !== undefined && { phone }),
        ...(description !== undefined && { description }),
        ...(latitude !== undefined && { latitude }),
        ...(longitude !== undefined && { longitude }),
      },
    });
    res.json({ hospital });
  } catch (err) {
    next(err);
  }
}

// Dashboard statistics for the hospital's own dashboard
async function getDashboardStats(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const [patientCount, pendingAppointments, upcomingAppointments, openEmergencies, doctorCount] = await Promise.all([
      prisma.motherProfile.count({ where: { hospitalId: hospital.id } }),
      prisma.appointment.count({ where: { hospitalId: hospital.id, status: 'PENDING' } }),
      prisma.appointment.count({ where: { hospitalId: hospital.id, status: 'APPROVED', date: { gte: new Date() } } }),
      prisma.emergencyRequest.count({ where: { hospitalId: hospital.id, status: { in: ['OPEN', 'ACKNOWLEDGED'] } } }),
      prisma.doctor.count({ where: { hospitalId: hospital.id } }),
    ]);

    res.json({ stats: { patientCount, pendingAppointments, upcomingAppointments, openEmergencies, doctorCount } });
  } catch (err) {
    next(err);
  }
}

// Doctors management
async function addDoctor(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const { fullName, specialty, phone, email } = req.body;
    if (!fullName) return res.status(400).json({ message: 'fullName is required' });

    const doctor = await prisma.doctor.create({
      data: { hospitalId: hospital.id, fullName, specialty, phone, email },
    });
    res.status(201).json({ doctor });
  } catch (err) {
    next(err);
  }
}

async function listDoctors(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });
    const doctors = await prisma.doctor.findMany({ where: { hospitalId: hospital.id }, orderBy: { fullName: 'asc' } });
    res.json({ doctors });
  } catch (err) {
    next(err);
  }
}

async function updateDoctor(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!doctor || doctor.hospitalId !== hospital.id) return res.status(404).json({ message: 'Doctor not found' });

    const { fullName, specialty, phone, email } = req.body;
    const updated = await prisma.doctor.update({
      where: { id: req.params.id },
      data: {
        ...(fullName !== undefined && { fullName }),
        ...(specialty !== undefined && { specialty }),
        ...(phone !== undefined && { phone }),
        ...(email !== undefined && { email }),
      },
    });
    res.json({ doctor: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteDoctor(req, res, next) {
  try {
    const hospital = await prisma.hospital.findUnique({ where: { userId: req.user.id } });
    const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!doctor || doctor.hospitalId !== hospital.id) return res.status(404).json({ message: 'Doctor not found' });

    await prisma.doctor.delete({ where: { id: req.params.id } });
    res.json({ message: 'Doctor removed' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listHospitals, getHospital, getMyHospital, updateMyHospital, getDashboardStats,
  addDoctor, listDoctors, updateDoctor, deleteDoctor,
};

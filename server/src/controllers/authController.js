const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');
const { signToken } = require('../utils/jwt');
const { generatePatientQRCode } = require('../utils/qrcode');
const { sendEmail } = require('../utils/email');

// Registers a new user. Mothers get a MotherProfile immediately.
// Hospitals get a Hospital record that starts PENDING until an admin approves it.
async function register(req, res, next) {
  try {
    const { email, password, fullName, phone, role, hospital } = req.body;

    if (!email || !password || !fullName || !role) {
      return res.status(400).json({ message: 'email, password, fullName and role are required' });
    }
    if (!['MOTHER', 'HOSPITAL', 'ADMIN'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (role === 'ADMIN') {
      return res.status(403).json({ message: 'Admin accounts cannot self-register' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, fullName, phone, role },
    });

    if (role === 'MOTHER') {
      const motherProfile = await prisma.motherProfile.create({
        data: { userId: user.id },
      });
      const qrCode = await generatePatientQRCode({ motherId: motherProfile.id, fullName });
      await prisma.motherProfile.update({ where: { id: motherProfile.id }, data: { qrCode } });
    }

    if (role === 'HOSPITAL') {
      if (!hospital || !hospital.name || !hospital.address || !hospital.city) {
        return res.status(400).json({ message: 'hospital.name, hospital.address and hospital.city are required' });
      }
      await prisma.hospital.create({
        data: {
          userId: user.id,
          name: hospital.name,
          address: hospital.address,
          city: hospital.city,
          phone: hospital.phone,
          description: hospital.description,
          licenseNo: hospital.licenseNo,
        },
      });
    }

    sendEmail({
      to: email,
      subject: 'Welcome to MamaLink',
      html: `<p>Hi ${fullName}, welcome to MamaLink! ${role === 'HOSPITAL' ? 'Your hospital account is pending admin approval.' : 'Your account is ready.'}</p>`,
    });

    const token = signToken({ id: user.id, role: user.role });
    const { password: _pw, ...safeUser } = user;
    res.status(201).json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password are required' });

    const user = await prisma.user.findUnique({
      where: { email },
      include: { hospital: true },
    });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });

    if (user.role === 'HOSPITAL' && user.hospital?.status !== 'APPROVED') {
      return res.status(403).json({ message: `Hospital account status: ${user.hospital?.status}. Await admin approval.` });
    }

    const token = signToken({ id: user.id, role: user.role });
    const { password: _pw, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { motherProfile: true, hospital: true, doctor: true },
    });
    const { password, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };

const prisma = require('../utils/prisma');
const { sendEmail } = require('../utils/email');

// Hospitals (or system jobs) create care reminders for a mother
async function createReminder(req, res, next) {
  try {
    const { motherId, title, message, dueAt } = req.body;
    if (!motherId || !title || !dueAt) return res.status(400).json({ message: 'motherId, title and dueAt are required' });

    const reminder = await prisma.reminder.create({
      data: { motherId, title, message, dueAt: new Date(dueAt) },
    });

    const mother = await prisma.motherProfile.findUnique({ where: { id: motherId }, include: { user: true } });
    if (mother) {
      sendEmail({
        to: mother.user.email,
        subject: `MamaLink Reminder: ${title}`,
        html: `<p>Hi ${mother.user.fullName},</p><p>${message}</p><p>Due: ${new Date(dueAt).toLocaleString()}</p>`,
      });
    }

    res.status(201).json({ reminder });
  } catch (err) {
    next(err);
  }
}

async function listMyReminders(req, res, next) {
  try {
    const profile = await prisma.motherProfile.findUnique({ where: { userId: req.user.id } });
    if (!profile) return res.status(404).json({ message: 'Mother profile not found' });

    const reminders = await prisma.reminder.findMany({
      where: { motherId: profile.id },
      orderBy: { dueAt: 'asc' },
    });
    res.json({ reminders });
  } catch (err) {
    next(err);
  }
}

async function updateReminderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['PENDING', 'SENT', 'DISMISSED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const reminder = await prisma.reminder.update({ where: { id: req.params.id }, data: { status } });
    res.json({ reminder });
  } catch (err) {
    next(err);
  }
}

module.exports = { createReminder, listMyReminders, updateReminderStatus };

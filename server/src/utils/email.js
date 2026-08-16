const nodemailer = require('nodemailer');

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  try {
    if (!process.env.SMTP_HOST) {
      console.log(`[email:skip - no SMTP configured] to=${to} subject=${subject}`);
      return { skipped: true };
    }
    const info = await getTransporter().sendMail({
      from: process.env.SMTP_FROM || 'MamaLink <no-reply@mamalink.app>',
      to,
      subject,
      html,
      text,
    });
    return info;
  } catch (err) {
    console.error('Email send failed:', err.message);
    return { error: err.message };
  }
}

function appointmentConfirmationEmail({ motherName, hospitalName, date, status }) {
  return {
    subject: `MamaLink: Appointment ${status}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#EC4899;">MamaLink</h2>
        <p>Hi ${motherName},</p>
        <p>Your appointment with <strong>${hospitalName}</strong> on
        <strong>${new Date(date).toLocaleString()}</strong> has been
        <strong style="color:#0EA5E9;">${status}</strong>.</p>
        <p>Thank you for using MamaLink to care for you and your baby.</p>
      </div>
    `,
  };
}

module.exports = { sendEmail, appointmentConfirmationEmail };

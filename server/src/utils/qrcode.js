const QRCode = require('qrcode');

// Generates a base64 data-URL QR code encoding a patient identification payload.
async function generatePatientQRCode({ motherId, fullName }) {
  const payload = JSON.stringify({ type: 'MAMALINK_PATIENT', motherId, fullName });
  return QRCode.toDataURL(payload, { margin: 1, width: 300 });
}

module.exports = { generatePatientQRCode };

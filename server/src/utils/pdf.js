const PDFDocument = require('pdfkit');

// Streams a PDF export of a mother's medical records directly to an HTTP response.
function streamMedicalRecordsPDF(res, { mother, records }) {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="medical-records-${mother.id}.pdf"`);
  doc.pipe(res);

  doc.fillColor('#EC4899').fontSize(22).text('MamaLink - Medical Records', { align: 'left' });
  doc.moveDown(0.5);
  doc.fillColor('#111827').fontSize(12);
  doc.text(`Patient: ${mother.user?.fullName || ''}`);
  doc.text(`Blood Group: ${mother.bloodGroup || 'N/A'}`);
  doc.text(`Due Date: ${mother.dueDate ? new Date(mother.dueDate).toDateString() : 'N/A'}`);
  doc.text(`Current Week: ${mother.currentWeek ?? 'N/A'}`);
  doc.moveDown();
  doc.fillColor('#0EA5E9').fontSize(16).text('Records', { underline: true });
  doc.moveDown(0.5);

  records.forEach((r, i) => {
    doc.fillColor('#111827').fontSize(13).text(`${i + 1}. ${r.title}`);
    doc.fontSize(10).fillColor('#4B5563');
    doc.text(`Hospital: ${r.hospital?.name || ''}`);
    doc.text(`Date: ${new Date(r.createdAt).toDateString()}`);
    if (r.description) doc.text(`Notes: ${r.description}`);
    doc.moveDown(0.75);
  });

  doc.end();
}

module.exports = { streamMedicalRecordsPDF };

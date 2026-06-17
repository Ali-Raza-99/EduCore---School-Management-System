// PDF Receipt generator using jsPDF
import jsPDF from 'jspdf';

/**
 * Generate a professional fee receipt PDF and trigger download.
 * @param {Object} fee - Fee record
 * @param {Object} student - Student record
 */
export function generateFeeReceipt(fee, student = {}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // --- Background header ---
  doc.setFillColor(26, 35, 126); // primary color
  doc.rect(0, 0, pageW, 40, 'F');

  // School name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('EduCore School', pageW / 2, 16, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Fee Payment Receipt', pageW / 2, 24, { align: 'center' });

  // Receipt number tag
  doc.setFillColor(0, 172, 193);
  doc.roundedRect(pageW - 55, 28, 50, 10, 2, 2, 'F');
  doc.setFontSize(8);
  doc.text(`Receipt: ${fee.receiptNo || 'N/A'}`, pageW - 30, 34.5, { align: 'center' });

  // --- Body ---
  doc.setTextColor(26, 26, 46);
  let y = 52;
  const left = 12;
  const colW = 90;

  const addRow = (label, value) => {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(85, 85, 119);
    doc.text(label, left, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(26, 26, 46);
    doc.text(String(value || '—'), left + colW, y);
    y += 8;
  };

  // Divider
  doc.setDrawColor(230, 230, 245);
  doc.setLineWidth(0.3);

  addRow('Student Name:', fee.studentName || student.name || '—');
  addRow('Father Name:', fee.fatherName || student.fatherName || '—');
  addRow('Class / Section:', `${fee.class || ''}  ${fee.section || ''}`.trim() || '—');
  addRow('Month / Year:', `${fee.month || ''} ${fee.year || ''}`);
  addRow('Base Fee:', `PKR ${(fee.amount || 0).toLocaleString()}`);
  addRow('Late Fee:', `PKR ${(fee.lateFee || 0).toLocaleString()}`);

  // Total row
  y += 2;
  doc.setFillColor(240, 242, 245);
  doc.rect(left - 2, y - 5, pageW - (left * 2) + 4, 10, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 35, 126);
  doc.text('Total Amount:', left, y + 1.5);
  doc.text(`PKR ${(fee.totalAmount || 0).toLocaleString()}`, left + colW, y + 1.5);
  y += 14;

  // Payment status badge
  const statusColor = fee.status === 'paid' ? [46, 125, 50] : [198, 40, 40];
  doc.setFillColor(...statusColor);
  doc.roundedRect(left - 2, y - 5, 30, 9, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(fee.status === 'paid' ? 'PAID' : 'UNPAID', left + 13, y + 0.5, { align: 'center' });

  if (fee.paidAt) {
    const paidDate = fee.paidAt?.toDate
      ? fee.paidAt.toDate().toLocaleDateString('en-PK')
      : 'N/A';
    doc.setTextColor(85, 85, 119);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`Paid on: ${paidDate}`, left + 35, y + 0.5);
  }

  // Footer
  y = pageH - 16;
  doc.setDrawColor(230, 230, 245);
  doc.line(left, y, pageW - left, y);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(150, 150, 170);
  doc.text('This is a computer-generated receipt. No signature is required.', pageW / 2, y + 5, {
    align: 'center',
  });
  doc.text(`Generated: ${new Date().toLocaleString('en-PK')}`, pageW / 2, y + 10, {
    align: 'center',
  });

  doc.save(`Receipt_${fee.receiptNo || 'fee'}.pdf`);
}

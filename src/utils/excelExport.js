// Excel export utility using SheetJS
import * as XLSX from 'xlsx';

/**
 * Export an array of objects to an Excel file.
 * @param {Array} data - Array of row objects
 * @param {string} filename - Output filename (without extension)
 * @param {string} sheetName - Sheet tab name
 */
export function exportToExcel(data, filename = 'export', sheetName = 'Sheet1') {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

/** Format fee records for Excel export */
export function formatFeesForExport(fees) {
  return fees.map((f) => ({
    'Receipt No': f.receiptNo || '—',
    'Student Name': f.studentName || '—',
    'Father Name': f.fatherName || '—',
    Class: f.class || '—',
    Section: f.section || '—',
    Month: f.month || '—',
    Year: f.year || '—',
    'Base Amount (PKR)': f.amount || 0,
    'Late Fee (PKR)': f.lateFee || 0,
    'Total (PKR)': f.totalAmount || 0,
    Status: f.status === 'paid' ? 'Paid' : 'Unpaid',
    'Paid On': f.paidAt?.toDate ? f.paidAt.toDate().toLocaleDateString('en-PK') : '—',
  }));
}

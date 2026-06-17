// Fee Firestore service
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

const COL = 'fees';

/** Generate monthly fee records for all students */
export async function generateMonthlyFees(students, month, year, baseAmount) {
  const promises = students.map((s, i) =>
    addDoc(collection(db, COL), {
      studentId: s.id,
      studentName: s.name,
      fatherName: s.fatherName || '',
      class: s.class || '',
      section: s.section || '',
      month,
      year,
      amount: baseAmount,
      lateFee: 0,
      totalAmount: baseAmount,
      status: 'unpaid',
      receiptNo: null,
      paidAt: null,
      createdAt: serverTimestamp(),
    })
  );
  return Promise.all(promises);
}

/** Fetch all fee records */
export async function getFees() {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Fetch fees filtered by month/year */
export async function getFeesByMonth(month, year) {
  const q = query(
    collection(db, COL),
    where('month', '==', month),
    where('year', '==', year),
    orderBy('studentName')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Mark a fee as paid and calculate late fee if applicable */
export async function markFeePaid(id, lateFee = 0) {
  const receiptNo = `RCP-${Date.now()}`;
  const today = new Date();
  const isLate = today.getDate() > 10; // After 10th = late fee applies
  return updateDoc(doc(db, COL, id), {
    status: 'paid',
    lateFee: isLate ? lateFee : 0,
    totalAmount: isLate ? lateFee + 0 : 0, // will be set with actual amounts
    paidAt: serverTimestamp(),
    receiptNo,
    updatedAt: serverTimestamp(),
  });
}

/** Mark a fee as paid with full amounts */
export async function markFeePaidFull(id, { amount, lateFee }) {
  const receiptNo = `RCP-${Date.now()}`;
  return updateDoc(doc(db, COL, id), {
    status: 'paid',
    lateFee,
    totalAmount: amount + lateFee,
    paidAt: serverTimestamp(),
    receiptNo,
    updatedAt: serverTimestamp(),
  });
}

/** Get aggregated fee stats */
export async function getFeeStats() {
  const fees = await getFees();
  const paid = fees.filter((f) => f.status === 'paid');
  const unpaid = fees.filter((f) => f.status === 'unpaid');
  const totalCollected = paid.reduce((sum, f) => sum + (f.totalAmount || 0), 0);
  const totalPending = unpaid.reduce((sum, f) => sum + (f.totalAmount || f.amount || 0), 0);
  return { totalCollected, totalPending, paidCount: paid.length, unpaidCount: unpaid.length, fees };
}

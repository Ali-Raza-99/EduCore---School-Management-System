// Fee Management Page — generation, status, late fees, PDF receipts, Excel export
import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Skeleton,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  PictureAsPdf as PdfIcon,
  Download as DownloadIcon,
  CheckCircle as PaidIcon,
  HourglassEmpty as UnpaidIcon,
  AttachMoney as MoneyIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  getFees,
  generateMonthlyFees,
  markFeePaidFull,
  getFeeStats,
} from '../../services/feeService';
import { getStudents } from '../../services/studentService';
import { generateFeeReceipt } from '../../utils/pdfGenerator';
import { exportToExcel, formatFeesForExport } from '../../utils/excelExport';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RCTooltip,
  ResponsiveContainer,
} from 'recharts';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1];
const LATE_FEE_AMOUNT = 200; // PKR

// ── Generate Fees Dialog ─────────────────────────────────────────────────────
function GenerateDialog({ open, onClose, onGenerate }) {
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [year, setYear] = useState(CURRENT_YEAR);
  const [amount, setAmount] = useState(3000);
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    await onGenerate(month, year, Number(amount));
    setLoading(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <MoneyIcon color="primary" />
        <Typography variant="h6" fontWeight={700}>Generate Monthly Fees</Typography>
        <IconButton onClick={onClose} sx={{ ml: 'auto' }} size="small"><CloseIcon /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
          This will generate fee records for <strong>all enrolled students</strong> for the selected month.
        </Alert>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Month</InputLabel>
              <Select label="Month" value={month} onChange={(e) => setMonth(e.target.value)}>
                {MONTHS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Year</InputLabel>
              <Select label="Year" value={year} onChange={(e) => setYear(e.target.value)}>
                {YEARS.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Fee Amount (PKR)"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start">PKR</InputAdornment> }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">Cancel</Button>
        <Button onClick={handle} variant="contained" disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}>
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Mark Paid Dialog ─────────────────────────────────────────────────────────
function MarkPaidDialog({ open, onClose, fee, onConfirm }) {
  const isLate = new Date().getDate() > 10;
  const lateFee = isLate ? LATE_FEE_AMOUNT : 0;
  const total = (fee?.amount || 0) + lateFee;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle fontWeight={700}>Mark Fee as Paid</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        {fee && (
          <Box>
            <Typography variant="body2" mb={1.5}>
              Student: <strong>{fee.studentName}</strong>
            </Typography>
            <Typography variant="body2" mb={1.5}>
              Period: <strong>{fee.month} {fee.year}</strong>
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Base Fee:</Typography>
              <Typography variant="body2" fontWeight={600}>PKR {fee.amount?.toLocaleString()}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Late Fee:</Typography>
              <Typography variant="body2" fontWeight={600} color={isLate ? 'error.main' : 'text.secondary'}>
                PKR {lateFee.toLocaleString()} {isLate && '(After 10th)'}
              </Typography>
            </Box>
            <Divider sx={{ mb: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="subtitle2" fontWeight={700}>Total:</Typography>
              <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                PKR {total.toLocaleString()}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">Cancel</Button>
        <Button
          onClick={() => onConfirm(fee, { amount: fee?.amount || 0, lateFee })}
          variant="contained"
          color="success"
          startIcon={<PaidIcon />}
        >
          Confirm Payment — PKR {total.toLocaleString()}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Main Fees Page ────────────────────────────────────────────────────────────
export default function FeesPage() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalCollected: 0, totalPending: 0 });
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [markPaidTarget, setMarkPaidTarget] = useState(null);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  const fetchFees = useCallback(async () => {
    setLoading(true);
    try {
      const feeStats = await getFeeStats();
      setFees(feeStats.fees);
      setStats({ totalCollected: feeStats.totalCollected, totalPending: feeStats.totalPending });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFees(); }, [fetchFees]);

  const handleGenerate = async (month, year, amount) => {
    try {
      const students = await getStudents();
      if (students.length === 0) {
        setSnack({ open: true, msg: 'No students found to generate fees for.', severity: 'warning' });
        return;
      }
      await generateMonthlyFees(students, month, year, amount);
      setSnack({ open: true, msg: `Fees generated for ${students.length} students — ${month} ${year}`, severity: 'success' });
      fetchFees();
    } catch (err) {
      setSnack({ open: true, msg: 'Failed to generate fees.', severity: 'error' });
    }
  };

  const handleMarkPaid = async (fee, { amount, lateFee }) => {
    try {
      await markFeePaidFull(fee.id, { amount, lateFee });
      setMarkPaidTarget(null);
      setSnack({ open: true, msg: 'Fee marked as paid!', severity: 'success' });
      fetchFees();
    } catch {
      setSnack({ open: true, msg: 'Failed to update fee.', severity: 'error' });
    }
  };

  const handleExport = () => {
    const exportData = formatFeesForExport(fees);
    exportToExcel(exportData, `EduCore_Fees_${new Date().toLocaleDateString('en-PK').replaceAll('/', '-')}`, 'Fees');
    setSnack({ open: true, msg: 'Excel file exported!', severity: 'info' });
  };

  const filtered = fees.filter((f) => {
    const q = search.toLowerCase();
    const matchSearch = !q || f.studentName?.toLowerCase().includes(q) || f.receiptNo?.toLowerCase().includes(q);
    const matchStatus = !filterStatus || f.status === filterStatus;
    const matchMonth = !filterMonth || f.month === filterMonth;
    return matchSearch && matchStatus && matchMonth;
  });
  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const collectRate = stats.totalCollected + stats.totalPending > 0
    ? Math.round((stats.totalCollected / (stats.totalCollected + stats.totalPending)) * 100)
    : 0;

  // chart data
  const monthlyChartData = MONTHS.slice(0, 6).map((m) => {
    const mFees = fees.filter((f) => f.month === m);
    return {
      month: m.slice(0, 3),
      collected: mFees.filter((f) => f.status === 'paid').reduce((s, f) => s + (f.totalAmount || 0), 0),
      pending: mFees.filter((f) => f.status === 'unpaid').reduce((s, f) => s + (f.amount || 0), 0),
    };
  });

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary.main">Fee Management</Typography>
          <Typography variant="body2" color="text.secondary">{fees.length} total fee records</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            id="export-excel-btn"
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExport}
            sx={{ borderRadius: 2.5 }}
          >
            Export Excel
          </Button>
          <Button
            id="generate-fees-btn"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setGenerateOpen(true)}
            sx={{ borderRadius: 2.5 }}
          >
            Generate Fees
          </Button>
        </Box>
      </Box>

      {/* Stats row */}
      <Grid container spacing={2.5} mb={3}>
        {[
          {
            label: 'Total Collected',
            value: `PKR ${stats.totalCollected.toLocaleString()}`,
            gradient: 'linear-gradient(135deg, #1b5e20, #2e7d32)',
            icon: <PaidIcon sx={{ color: '#fff', fontSize: 26 }} />,
          },
          {
            label: 'Total Pending',
            value: `PKR ${stats.totalPending.toLocaleString()}`,
            gradient: 'linear-gradient(135deg, #bf360c, #e64a19)',
            icon: <UnpaidIcon sx={{ color: '#fff', fontSize: 26 }} />,
          },
          {
            label: 'Collection Rate',
            value: `${collectRate}%`,
            gradient: 'linear-gradient(135deg, #1a237e, #283593)',
            icon: <MoneyIcon sx={{ color: '#fff', fontSize: 26 }} />,
          },
        ].map((s) => (
          <Grid item xs={12} sm={4} key={s.label}>
            <Card sx={{ background: s.gradient, color: '#fff', position: 'relative', overflow: 'hidden' }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2.5 }}>
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.85, fontWeight: 500 }}>{s.label}</Typography>
                  <Typography variant="h5" fontWeight={800}>{s.value}</Typography>
                </Box>
                <Box sx={{ bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 2, p: 1 }}>
                  {s.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Mini chart + collection rate */}
      <Grid container spacing={2.5} mb={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={700} mb={0.5}>Monthly Collection</Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
              Collected vs Pending (Jan–Jun)
            </Typography>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyChartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#777' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#777' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}K`} />
                <RCTooltip formatter={(v) => `PKR ${v.toLocaleString()}`} />
                <Bar dataKey="collected" name="Collected" fill="#1a237e" radius={[3, 3, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#ef9a9a" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Fee Summary</Typography>
            {[
              { label: 'Paid Records', value: fees.filter((f) => f.status === 'paid').length, color: '#2e7d32' },
              { label: 'Unpaid Records', value: fees.filter((f) => f.status === 'unpaid').length, color: '#c62828' },
            ].map((item) => (
              <Box key={item.label} sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                  <Typography variant="body2" fontWeight={700} color={item.color}>{item.value}</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={fees.length > 0 ? (item.value / fees.length) * 100 : 0}
                  sx={{ borderRadius: 4, height: 7, '& .MuiLinearProgress-bar': { bgcolor: item.color, borderRadius: 4 }, bgcolor: 'rgba(0,0,0,0.06)' }}
                />
              </Box>
            ))}
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ py: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            id="fee-search"
            placeholder="Search by student name or receipt…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} /></InputAdornment> }}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="unpaid">Unpaid</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>Month</InputLabel>
            <Select label="Month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
              <MenuItem value="">All Months</MenuItem>
              {MONTHS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Month / Year</TableCell>
                <TableCell>Base Fee</TableCell>
                <TableCell>Late Fee</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Receipt No</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  )
                : paginated.length === 0
                ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No fee records found.</Typography>
                      </TableCell>
                    </TableRow>
                  )
                : paginated.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{f.studentName}</Typography>
                        <Typography variant="caption" color="text.secondary">{f.fatherName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={`Class ${f.class}`} size="small" sx={{ bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{f.month} {f.year}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">PKR {(f.amount || 0).toLocaleString()}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color={f.lateFee > 0 ? 'error.main' : 'text.secondary'}>
                          PKR {(f.lateFee || 0).toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={700}>
                          PKR {(f.totalAmount || f.amount || 0).toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={f.status === 'paid' ? 'Paid' : 'Unpaid'}
                          color={f.status === 'paid' ? 'success' : 'error'}
                          size="small"
                          icon={f.status === 'paid' ? <PaidIcon fontSize="small" /> : <UnpaidIcon fontSize="small" />}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" fontFamily="monospace" color="secondary.main">
                          {f.receiptNo || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {f.status === 'unpaid' && (
                          <Tooltip title="Mark as Paid">
                            <IconButton size="small" onClick={() => setMarkPaidTarget(f)} sx={{ color: 'success.main' }}>
                              <PaidIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {f.status === 'paid' && (
                          <Tooltip title="Download Receipt PDF">
                            <IconButton size="small" onClick={() => generateFeeReceipt(f)} sx={{ color: 'primary.main' }}>
                              <PdfIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={filtered.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Card>

      <GenerateDialog open={generateOpen} onClose={() => setGenerateOpen(false)} onGenerate={handleGenerate} />
      <MarkPaidDialog
        open={Boolean(markPaidTarget)}
        onClose={() => setMarkPaidTarget(null)}
        fee={markPaidTarget}
        onConfirm={handleMarkPaid}
      />

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} sx={{ borderRadius: 2, fontWeight: 600 }} onClose={() => setSnack((s) => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

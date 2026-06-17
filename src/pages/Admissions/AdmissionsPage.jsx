// Admissions Page — application list with status management
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';
import { getAdmissions, updateAdmissionStatus } from '../../services/admissionService';
import { addStudent } from '../../services/studentService';
import { generateStudentId } from '../../utils/generateId';

const STATUS_COLORS = { pending: 'warning', approved: 'success', rejected: 'error' };
const STATUS_ICONS = { pending: <PendingIcon fontSize="small" />, approved: <ApproveIcon fontSize="small" />, rejected: <RejectIcon fontSize="small" /> };

// ── Admission Detail Dialog ─────────────────────────────────────────────────
function DetailDialog({ open, onClose, admission, onStatusChange }) {
  if (!admission) return null;
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight={700}>Admission Application</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar src={admission.imageUrl} sx={{ width: 60, height: 60, bgcolor: '#e8eaf6', color: '#1a237e', fontSize: '1.5rem', fontWeight: 700 }}>
            {admission.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700}>{admission.name}</Typography>
            <Typography variant="body2" color="text.secondary">{admission.applicationId}</Typography>
          </Box>
          <Chip label={admission.status} color={STATUS_COLORS[admission.status]} size="small" sx={{ ml: 'auto', fontWeight: 700, textTransform: 'capitalize' }} />
        </Box>
        <Divider sx={{ mb: 2 }} />
        {[
          ['Father Name', admission.fatherName],
          ['Email', admission.email],
          ['Phone', admission.phone],
          ['Applied Class', `Class ${admission.class}`],
          ['Address', admission.address],
        ].map(([label, val]) => (
          <Box key={label} sx={{ display: 'flex', mb: 1.5 }}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 130 }}>{label}:</Typography>
            <Typography variant="body2" fontWeight={600}>{val || '—'}</Typography>
          </Box>
        ))}
        {admission.documents?.length > 0 && (
          <Box mt={2}>
            <Typography variant="subtitle2" fontWeight={700} mb={1}>Documents</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {admission.documents.map((url, i) => (
                <Chip
                  key={i}
                  label={`Document ${i + 1}`}
                  component="a"
                  href={url}
                  target="_blank"
                  clickable
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">Close</Button>
        {admission.status === 'pending' && (
          <>
            <Button
              onClick={() => onStatusChange(admission, 'rejected')}
              variant="outlined"
              color="error"
              startIcon={<RejectIcon />}
            >
              Reject
            </Button>
            <Button
              onClick={() => onStatusChange(admission, 'approved')}
              variant="contained"
              color="success"
              startIcon={<ApproveIcon />}
            >
              Approve & Enroll
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

// ── Main Admissions Page ─────────────────────────────────────────────────────
export default function AdmissionsPage() {
  const navigate = useNavigate();
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [detail, setDetail] = useState(null);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  const fetchAdmissions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdmissions();
      setAdmissions(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAdmissions(); }, [fetchAdmissions]);

  const filtered = admissions.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch = !q || a.name?.toLowerCase().includes(q) || a.applicationId?.toLowerCase().includes(q);
    const matchStatus = !filterStatus || a.status === filterStatus;
    return matchSearch && matchStatus;
  });
  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleStatusChange = async (admission, newStatus) => {
    try {
      await updateAdmissionStatus(admission.id, newStatus);
      // If approved → auto-create student
      if (newStatus === 'approved') {
        await addStudent({
          name: admission.name,
          fatherName: admission.fatherName,
          email: admission.email,
          phone: admission.phone,
          address: admission.address,
          class: admission.class,
          section: '',
          imageUrl: admission.imageUrl || '',
          studentId: generateStudentId(),
          parentPhone: '',
          parentEmail: '',
        });
      }
      setSnack({
        open: true,
        msg: newStatus === 'approved' ? 'Application approved & student enrolled!' : 'Application rejected.',
        severity: newStatus === 'approved' ? 'success' : 'info',
      });
      setDetail(null);
      fetchAdmissions();
    } catch (err) {
      setSnack({ open: true, msg: 'Operation failed. Please try again.', severity: 'error' });
    }
  };

  const counts = {
    all: admissions.length,
    pending: admissions.filter((a) => a.status === 'pending').length,
    approved: admissions.filter((a) => a.status === 'approved').length,
    rejected: admissions.filter((a) => a.status === 'rejected').length,
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary.main">Admissions</Typography>
          <Typography variant="body2" color="text.secondary">
            {counts.pending} pending · {counts.approved} approved · {counts.rejected} rejected
          </Typography>
        </Box>
        <Button
          id="new-admission-btn"
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/admissions/new')}
          sx={{ borderRadius: 2.5 }}
        >
          New Application
        </Button>
      </Box>

      {/* Stat chips */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, flexWrap: 'wrap' }}>
        {['all', 'pending', 'approved', 'rejected'].map((s) => (
          <Chip
            key={s}
            label={`${s.charAt(0).toUpperCase() + s.slice(1)}: ${counts[s]}`}
            onClick={() => setFilterStatus(s === 'all' ? '' : s)}
            color={filterStatus === s || (s === 'all' && !filterStatus) ? 'primary' : 'default'}
            variant={filterStatus === s || (s === 'all' && !filterStatus) ? 'filled' : 'outlined'}
            sx={{ fontWeight: 700, cursor: 'pointer' }}
          />
        ))}
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ py: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            id="admission-search"
            placeholder="Search by name or application ID…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} /></InputAdornment> }}
            sx={{ flex: 1, minWidth: 220 }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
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
                <TableCell>Applicant</TableCell>
                <TableCell>Application ID</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Date Applied</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  )
                : paginated.length === 0
                ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No applications found.</Typography>
                      </TableCell>
                    </TableRow>
                  )
                : paginated.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar src={a.imageUrl} sx={{ width: 34, height: 34, bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 700, fontSize: '0.85rem' }}>
                            {a.name?.[0]?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{a.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{a.fatherName}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace" color="secondary.main" fontWeight={600}>
                          {a.applicationId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={`Class ${a.class}`} size="small" sx={{ bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{a.phone}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {a.createdAt?.toDate
                            ? a.createdAt.toDate().toLocaleDateString('en-PK')
                            : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={a.status}
                          color={STATUS_COLORS[a.status]}
                          size="small"
                          icon={STATUS_ICONS[a.status]}
                          sx={{ fontWeight: 700, textTransform: 'capitalize' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Details">
                          <IconButton size="small" onClick={() => setDetail(a)} sx={{ color: 'primary.main' }}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {a.status === 'pending' && (
                          <>
                            <Tooltip title="Approve">
                              <IconButton size="small" onClick={() => handleStatusChange(a, 'approved')} sx={{ color: 'success.main' }}>
                                <ApproveIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                              <IconButton size="small" onClick={() => handleStatusChange(a, 'rejected')} sx={{ color: 'error.main' }}>
                                <RejectIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </>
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
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Card>

      <DetailDialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        admission={detail}
        onStatusChange={handleStatusChange}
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

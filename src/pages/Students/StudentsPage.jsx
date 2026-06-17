// Students Page — searchable, filterable table with Add/Edit Student dialogs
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
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  Snackbar,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
  FilterList as FilterIcon,
  PersonAdd as PersonAddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { getStudents, addStudent, updateStudent, deleteStudent } from '../../services/studentService';
import { uploadToCloudinary } from '../../services/cloudinary';
import { generateStudentId } from '../../utils/generateId';

const CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const SECTIONS = ['A', 'B', 'C', 'D'];
const EMPTY_FORM = {
  name: '', fatherName: '', email: '', phone: '', address: '',
  class: '', section: '', parentPhone: '', parentEmail: '', imageUrl: '',
  studentId: '',
};

// ── Student Form Dialog ─────────────────────────────────────────────────────
function StudentDialog({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const isEdit = Boolean(initial?.id);

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY_FORM, ...initial } : { ...EMPTY_FORM, studentId: generateStudentId() });
      setImagePreview(initial?.imageUrl || '');
      setImageFile(null);
      setErrors({});
    }
  }, [open, initial]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.fatherName.trim()) e.fatherName = 'Father name is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.class) e.class = 'Class is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      let imageUrl = form.imageUrl;
      if (imageFile) {
        setUploading(true);
        imageUrl = await uploadToCloudinary(imageFile, 'students');
        setUploading(false);
      }
      await onSave({ ...form, imageUrl });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
        <PersonAddIcon color="primary" />
        <Typography variant="h6" fontWeight={700}>
          {isEdit ? 'Edit Student' : 'Add New Student'}
        </Typography>
        <IconButton onClick={onClose} sx={{ ml: 'auto' }} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Grid container spacing={2.5}>
          {/* Photo upload */}
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={imagePreview}
                sx={{ width: 90, height: 90, bgcolor: '#e8eaf6', fontSize: '2rem', fontWeight: 700, color: '#1a237e' }}
              >
                {form.name?.[0]?.toUpperCase() || '?'}
              </Avatar>
              <label htmlFor="student-photo-upload">
                <input
                  id="student-photo-upload"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImage}
                />
                <Tooltip title="Upload photo">
                  <IconButton
                    component="span"
                    size="small"
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: -4,
                      bgcolor: 'primary.main',
                      color: '#fff',
                      width: 26,
                      height: 26,
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    {uploading ? <CircularProgress size={12} color="inherit" /> : <UploadIcon sx={{ fontSize: 14 }} />}
                  </IconButton>
                </Tooltip>
              </label>
            </Box>
          </Grid>

          {/* Student ID (readonly) */}
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Student ID" value={form.studentId} inputProps={{ readOnly: true }}
              sx={{ '& input': { color: 'primary.main', fontWeight: 700 } }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Student Name *" value={form.name} onChange={set('name')}
              error={!!errors.name} helperText={errors.name} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Father Name *" value={form.fatherName} onChange={set('fatherName')}
              error={!!errors.fatherName} helperText={errors.fatherName} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Email" type="email" value={form.email} onChange={set('email')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Phone *" value={form.phone} onChange={set('phone')}
              error={!!errors.phone} helperText={errors.phone} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth size="small" error={!!errors.class}>
              <InputLabel>Class *</InputLabel>
              <Select label="Class *" value={form.class} onChange={set('class')}>
                {CLASSES.map((c) => <MenuItem key={c} value={c}>Class {c}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Section</InputLabel>
              <Select label="Section" value={form.section} onChange={set('section')}>
                {SECTIONS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Address" value={form.address} onChange={set('address')} multiline rows={2} />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" mb={1}>
              Parent / Guardian Info
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Parent Phone" value={form.parentPhone} onChange={set('parentPhone')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Parent Email" type="email" value={form.parentEmail} onChange={set('parentEmail')} />
          </Grid>
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ p: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {isEdit ? 'Update Student' : 'Add Student'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Delete Confirm Dialog ────────────────────────────────────────────────────
function DeleteDialog({ open, onClose, onConfirm, name }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle fontWeight={700}>Confirm Delete</DialogTitle>
      <DialogContent>
        <Typography>
          Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">Cancel</Button>
        <Button onClick={onConfirm} variant="contained" color="error">Delete</Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Main Students Page ────────────────────────────────────────────────────────
export default function StudentsPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.name?.toLowerCase().includes(q) || s.studentId?.toLowerCase().includes(q) || s.fatherName?.toLowerCase().includes(q);
    const matchClass = !filterClass || s.class === filterClass;
    return matchSearch && matchClass;
  });

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleSave = async (data) => {
    if (data.id) {
      const { id, ...rest } = data;
      await updateStudent(id, rest);
      setSnack({ open: true, msg: 'Student updated successfully!', severity: 'success' });
    } else {
      await addStudent(data);
      setSnack({ open: true, msg: 'Student added successfully!', severity: 'success' });
    }
    fetchStudents();
  };

  const handleDelete = async () => {
    try {
      await deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
      setSnack({ open: true, msg: 'Student deleted.', severity: 'info' });
      fetchStudents();
    } catch (err) {
      setSnack({ open: true, msg: 'Error deleting student.', severity: 'error' });
    }
  };

  return (
    <Box>
      {/* Header row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary.main">Students</Typography>
          <Typography variant="body2" color="text.secondary">
            {loading ? 'Loading...' : `${students.length} total students registered`}
          </Typography>
        </Box>
        <Button
          id="add-student-btn"
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => { setEditStudent(null); setDialogOpen(true); }}
          sx={{ borderRadius: 2.5 }}
        >
          Add Student
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ py: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            id="student-search"
            placeholder="Search by name, ID, or father name…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} /></InputAdornment> }}
            sx={{ flex: 1, minWidth: 220 }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Filter by Class</InputLabel>
            <Select label="Filter by Class" value={filterClass} onChange={(e) => { setFilterClass(e.target.value); setPage(0); }}>
              <MenuItem value="">All Classes</MenuItem>
              {CLASSES.map((c) => <MenuItem key={c} value={c}>Class {c}</MenuItem>)}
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
                <TableCell>Student ID</TableCell>
                <TableCell>Class / Section</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Father Name</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  )
                : paginated.length === 0
                ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <Typography color="text.secondary">No students found.</Typography>
                      </TableCell>
                    </TableRow>
                  )
                : paginated.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar src={s.imageUrl} sx={{ width: 36, height: 36, bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 700, fontSize: '0.9rem' }}>
                            {s.name?.[0]?.toUpperCase()}
                          </Avatar>
                          <Typography variant="body2" fontWeight={600}>{s.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontFamily="monospace" color="primary.main" fontWeight={600}>
                          {s.studentId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={`Class ${s.class} ${s.section || ''}`} size="small" sx={{ bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 600 }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{s.phone || '—'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{s.fatherName || '—'}</Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View">
                          <IconButton size="small" onClick={() => navigate(`/students/${s.id}`)} sx={{ color: 'primary.main' }}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton size="small" onClick={() => { setEditStudent(s); setDialogOpen(true); }} sx={{ color: 'secondary.main' }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => setDeleteTarget(s)} sx={{ color: 'error.main' }}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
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

      <StudentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        initial={editStudent}
      />
      <DeleteDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        name={deleteTarget?.name}
      />

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} sx={{ borderRadius: 2, fontWeight: 600 }} onClose={() => setSnack((s) => ({ ...s, open: false }))}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

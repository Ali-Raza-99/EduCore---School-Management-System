// Admission Form Page — multi-step online admission form with Cloudinary uploads
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Grid,
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
  Tooltip,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ArrowForward as NextIcon,
  CloudUpload as UploadIcon,
  CheckCircle as CheckIcon,
  Close as CloseIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { submitAdmission } from '../../services/admissionService';
import { uploadToCloudinary } from '../../services/cloudinary';
import { generateApplicationId } from '../../utils/generateId';

const CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const STEPS = ['Personal Info', 'Academic Info', 'Documents', 'Review & Submit'];

const EMPTY = {
  name: '', fatherName: '', email: '', phone: '', address: '',
  class: '', parentPhone: '',
};

export default function AdmissionFormPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [docFiles, setDocFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState('');
  const [submitError, setSubmitError] = useState('');

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  const validateStep = () => {
    const e = {};
    if (activeStep === 0) {
      if (!form.name.trim()) e.name = 'Required';
      if (!form.fatherName.trim()) e.fatherName = 'Required';
      if (!form.phone.trim()) e.phone = 'Required';
    }
    if (activeStep === 1) {
      if (!form.class) e.class = 'Required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setActiveStep((s) => s + 1);
  };
  const handleBack = () => setActiveStep((s) => s - 1);

  const handlePhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const handleDocs = (e) => {
    const files = Array.from(e.target.files || []);
    setDocFiles((prev) => [...prev, ...files]);
  };

  const removeDoc = (i) => setDocFiles((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      let imageUrl = '';
      let documents = [];
      const total = (photoFile ? 1 : 0) + docFiles.length;
      let done = 0;

      if (photoFile) {
        imageUrl = await uploadToCloudinary(photoFile, 'admissions/photos');
        done++;
        setUploadProgress(Math.round((done / total) * 100));
      }

      for (const doc of docFiles) {
        const url = await uploadToCloudinary(doc, 'admissions/documents');
        documents.push(url);
        done++;
        setUploadProgress(Math.round((done / total) * 100));
      }

      const appId = generateApplicationId();
      await submitAdmission({ ...form, imageUrl, documents, applicationId: appId });
      setApplicationId(appId);
      setSubmitted(true);
    } catch (err) {
      setSubmitError('Submission failed. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Card sx={{ maxWidth: 440, width: '100%', textAlign: 'center', p: 4 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: 'success.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
              boxShadow: '0 8px 24px rgba(46,125,50,0.3)',
              animation: 'popIn 0.5s cubic-bezier(0.175,0.885,0.32,1.275)',
              '@keyframes popIn': {
                from: { transform: 'scale(0)' },
                to: { transform: 'scale(1)' },
              },
            }}
          >
            <CheckIcon sx={{ color: '#fff', fontSize: 40 }} />
          </Box>
          <Typography variant="h5" fontWeight={800} mb={1}>Application Submitted!</Typography>
          <Typography variant="body1" color="text.secondary" mb={2}>
            Your application has been received and is under review.
          </Typography>
          <Box sx={{ bgcolor: '#f0f2f5', borderRadius: 2, p: 2, mb: 3 }}>
            <Typography variant="caption" color="text.secondary" display="block">Application ID</Typography>
            <Typography variant="h6" fontWeight={800} color="primary.main" fontFamily="monospace">
              {applicationId}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" display="block" mb={2.5}>
            Please save this ID to track your application status.
          </Typography>
          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate('/admissions')}
            startIcon={<SchoolIcon />}
          >
            View All Applications
          </Button>
        </Card>
      </Box>
    );
  }

  // ── Form steps ──────────────────────────────────────────────────────────────
  const stepContent = [
    // Step 0 — Personal Info
    <Grid container spacing={2.5} key="step0">
      <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
        <Box sx={{ position: 'relative' }}>
          <Avatar src={photoPreview} sx={{ width: 80, height: 80, bgcolor: '#e8eaf6', color: '#1a237e', fontSize: '2rem' }}>
            {form.name?.[0]?.toUpperCase() || '?'}
          </Avatar>
          <label htmlFor="admission-photo">
            <input id="admission-photo" type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            <Tooltip title="Upload Photo">
              <IconButton component="span" size="small" sx={{ position: 'absolute', bottom: 0, right: -4, bgcolor: 'primary.main', color: '#fff', width: 26, height: 26, '&:hover': { bgcolor: 'primary.dark' } }}>
                <UploadIcon sx={{ fontSize: 13 }} />
              </IconButton>
            </Tooltip>
          </label>
        </Box>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Student Name *" value={form.name} onChange={set('name')} error={!!errors.name} helperText={errors.name} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Father Name *" value={form.fatherName} onChange={set('fatherName')} error={!!errors.fatherName} helperText={errors.fatherName} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Email" type="email" value={form.email} onChange={set('email')} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Phone *" value={form.phone} onChange={set('phone')} error={!!errors.phone} helperText={errors.phone} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField fullWidth label="Parent / Guardian Phone" value={form.parentPhone} onChange={set('parentPhone')} />
      </Grid>
      <Grid item xs={12}>
        <TextField fullWidth label="Address" value={form.address} onChange={set('address')} multiline rows={2} />
      </Grid>
    </Grid>,

    // Step 1 — Academic Info
    <Grid container spacing={2.5} key="step1">
      <Grid item xs={12}>
        <Alert severity="info" sx={{ borderRadius: 2, mb: 1 }}>
          Select the class you wish to be admitted to.
        </Alert>
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth size="small" error={!!errors.class}>
          <InputLabel>Applying for Class *</InputLabel>
          <Select label="Applying for Class *" value={form.class} onChange={set('class')}>
            {CLASSES.map((c) => <MenuItem key={c} value={c}>Class {c}</MenuItem>)}
          </Select>
          {errors.class && <Typography variant="caption" color="error" sx={{ pl: 1.5 }}>{errors.class}</Typography>}
        </FormControl>
      </Grid>
    </Grid>,

    // Step 2 — Documents
    <Box key="step2">
      <Alert severity="info" sx={{ borderRadius: 2, mb: 2.5 }}>
        Upload required documents (birth certificate, previous result, etc.)
      </Alert>
      <label htmlFor="admission-docs">
        <input
          id="admission-docs"
          type="file"
          accept="image/*,.pdf"
          multiple
          style={{ display: 'none' }}
          onChange={handleDocs}
        />
        <Box
          component="span"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            border: '2px dashed',
            borderColor: 'primary.light',
            borderRadius: 3,
            p: 4,
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': { borderColor: 'primary.main', bgcolor: 'rgba(26,35,126,0.03)' },
          }}
        >
          <UploadIcon sx={{ fontSize: 40, color: 'primary.light' }} />
          <Typography variant="body1" fontWeight={600} color="primary.main">
            Click to Upload Documents
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Images or PDF files accepted
          </Typography>
        </Box>
      </label>
      {docFiles.length > 0 && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {docFiles.map((f, i) => (
            <Chip
              key={i}
              label={f.name.length > 20 ? f.name.slice(0, 18) + '…' : f.name}
              onDelete={() => removeDoc(i)}
              color="primary"
              variant="outlined"
            />
          ))}
        </Box>
      )}
    </Box>,

    // Step 3 — Review & Submit
    <Box key="step3">
      <Typography variant="subtitle1" fontWeight={700} mb={2}>Please review your information before submitting.</Typography>
      <Card variant="outlined" sx={{ mb: 2, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={1.5}>
            {[
              ['Student Name', form.name],
              ['Father Name', form.fatherName],
              ['Email', form.email || '—'],
              ['Phone', form.phone],
              ['Class', form.class ? `Class ${form.class}` : '—'],
              ['Address', form.address || '—'],
              ['Documents', `${docFiles.length} file(s) attached`],
            ].map(([l, v]) => (
              <Grid item xs={12} sm={6} key={l}>
                <Box>
                  <Typography variant="caption" color="text.secondary">{l}</Typography>
                  <Typography variant="body2" fontWeight={600}>{v}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
      {submitError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{submitError}</Alert>}
      {submitting && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" mb={0.5} display="block">
            Uploading files… {uploadProgress}%
          </Typography>
          <LinearProgress variant="determinate" value={uploadProgress} sx={{ borderRadius: 2, height: 6 }} />
        </Box>
      )}
    </Box>,
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/admissions')} sx={{ color: 'text.secondary' }}>
          Back
        </Button>
        <Box>
          <Typography variant="h5" fontWeight={800} color="primary.main">Online Admission Form</Typography>
          <Typography variant="body2" color="text.secondary">Fill in all required fields to apply</Typography>
        </Box>
      </Box>

      <Card>
        <CardContent sx={{ p: { xs: 2, md: 4 } }}>
          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Content */}
          <Box sx={{ minHeight: 280 }}>
            {stepContent[activeStep]}
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Navigation */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
              variant="outlined"
              color="inherit"
              startIcon={<BackIcon />}
            >
              Back
            </Button>
            {activeStep < STEPS.length - 1 ? (
              <Button
                onClick={handleNext}
                variant="contained"
                endIcon={<NextIcon />}
              >
                Continue
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                variant="contained"
                color="success"
                disabled={submitting}
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <CheckIcon />}
              >
                {submitting ? 'Submitting…' : 'Submit Application'}
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

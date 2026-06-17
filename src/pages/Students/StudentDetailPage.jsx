// Student Detail Page — full profile view
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Grid,
  Chip,
  Button,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Badge as BadgeIcon,
} from '@mui/icons-material';
import { getStudentById } from '../../services/studentService';

function InfoRow({ icon, label, value }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
      <Box sx={{ color: 'primary.main', mt: 0.2 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={600}>
          {value || '—'}
        </Typography>
      </Box>
    </Box>
  );
}

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getStudentById(id)
      .then((data) => {
        if (!data) setError('Student not found.');
        else setStudent(data);
      })
      .catch(() => setError('Failed to load student.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Button startIcon={<BackIcon />} onClick={() => navigate('/students')} sx={{ mb: 2 }}>Back</Button>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Back button */}
      <Button
        startIcon={<BackIcon />}
        onClick={() => navigate('/students')}
        sx={{ mb: 2.5, color: 'text.secondary' }}
      >
        Back to Students
      </Button>

      <Grid container spacing={2.5}>
        {/* Profile card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', p: 3 }}>
            <Avatar
              src={student.imageUrl}
              sx={{
                width: 110,
                height: 110,
                mx: 'auto',
                mb: 2,
                bgcolor: '#e8eaf6',
                fontSize: '3rem',
                fontWeight: 700,
                color: '#1a237e',
                boxShadow: '0 4px 20px rgba(26,35,126,0.2)',
                border: '4px solid #fff',
              }}
            >
              {student.name?.[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="h6" fontWeight={800}>
              {student.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {student.fatherName ? `S/O ${student.fatherName}` : ''}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              <Chip
                icon={<SchoolIcon fontSize="small" />}
                label={`Class ${student.class} ${student.section || ''}`}
                color="primary"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Box
              sx={{
                bgcolor: 'primary.main',
                color: '#fff',
                borderRadius: 2,
                px: 2,
                py: 0.75,
                display: 'inline-block',
                fontFamily: 'monospace',
                fontWeight: 700,
                fontSize: '0.85rem',
                letterSpacing: '1px',
              }}
            >
              {student.studentId}
            </Box>
            <Box sx={{ mt: 2.5 }}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => navigate('/students')}
                sx={{ borderRadius: 2 }}
              >
                Edit Profile
              </Button>
            </Box>
          </Card>
        </Grid>

        {/* Info cards */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2.5}>
            {/* Personal info */}
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={1.5} color="primary.main">
                    Personal Information
                  </Typography>
                  <Divider sx={{ mb: 1.5 }} />
                  <Grid container spacing={1}>
                    <Grid item xs={12} sm={6}>
                      <InfoRow icon={<PersonIcon fontSize="small" />} label="Full Name" value={student.name} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <InfoRow icon={<BadgeIcon fontSize="small" />} label="Father Name" value={student.fatherName} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <InfoRow icon={<EmailIcon fontSize="small" />} label="Email" value={student.email} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <InfoRow icon={<PhoneIcon fontSize="small" />} label="Phone" value={student.phone} />
                    </Grid>
                    <Grid item xs={12}>
                      <InfoRow icon={<LocationIcon fontSize="small" />} label="Address" value={student.address} />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Academic info */}
            <Grid item xs={12} sm={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={1.5} color="primary.main">
                    Academic Info
                  </Typography>
                  <Divider sx={{ mb: 1.5 }} />
                  <InfoRow icon={<SchoolIcon fontSize="small" />} label="Class" value={student.class ? `Class ${student.class}` : '—'} />
                  <InfoRow icon={<SchoolIcon fontSize="small" />} label="Section" value={student.section || '—'} />
                  <InfoRow icon={<BadgeIcon fontSize="small" />} label="Student ID" value={student.studentId} />
                </CardContent>
              </Card>
            </Grid>

            {/* Parent info */}
            <Grid item xs={12} sm={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} mb={1.5} color="primary.main">
                    Parent / Guardian
                  </Typography>
                  <Divider sx={{ mb: 1.5 }} />
                  <InfoRow icon={<PersonIcon fontSize="small" />} label="Name" value={student.fatherName} />
                  <InfoRow icon={<PhoneIcon fontSize="small" />} label="Phone" value={student.parentPhone} />
                  <InfoRow icon={<EmailIcon fontSize="small" />} label="Email" value={student.parentEmail} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}

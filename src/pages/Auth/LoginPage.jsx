// Login Page with Firebase Authentication
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Divider,
  Chip,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  School as SchoolIcon,
  Email as EmailIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      const msg = {
        'auth/user-not-found': 'No account found with this email.',
        'auth/wrong-password': 'Incorrect password. Please try again.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/invalid-credential': 'Invalid credentials. Please check and retry.',
      }[err.code] || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0a0f3d 0%, #1a237e 50%, #0d47a1 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative circles */}
      {[
        { size: 500, top: -200, right: -150, opacity: 0.06 },
        { size: 300, bottom: -100, left: -80, opacity: 0.08 },
        { size: 200, top: '40%', left: '10%', opacity: 0.05 },
      ].map((c, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: c.size,
            height: c.size,
            borderRadius: '50%',
            background: 'rgba(255,255,255)',
            opacity: c.opacity,
            top: c.top,
            bottom: c.bottom,
            left: c.left,
            right: c.right,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Animated rings */}
      <Box
        sx={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.05)',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          animation: 'pulse 6s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { transform: 'translate(-50%,-50%) scale(1)' },
            '50%': { transform: 'translate(-50%,-50%) scale(1.05)' },
          },
        }}
      />

      <Card
        sx={{
          width: '100%',
          maxWidth: 440,
          mx: 2,
          borderRadius: 4,
          boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(20px)',
          animation: 'slideUp 0.5s ease-out',
          '@keyframes slideUp': {
            from: { opacity: 0, transform: 'translateY(24px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
          },
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 3.5 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '18px',
                background: 'linear-gradient(135deg, #1a237e, #283593)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(26,35,126,0.35)',
                mb: 2,
              }}
            >
              <SchoolIcon sx={{ color: '#fff', fontSize: 34 }} />
            </Box>
            <Typography variant="h5" fontWeight={800} color="primary.main">
              EduCore
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              School Management System
            </Typography>
          </Box>

          <Divider sx={{ mb: 3 }}>
            <Chip label="Sign In" size="small" sx={{ fontWeight: 600, color: 'text.secondary' }} />
          </Divider>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              id="email-input"
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{ mb: 2.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              autoComplete="email"
            />

            <TextField
              id="password-input"
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((s) => !s)} edge="end" size="small">
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              autoComplete="current-password"
            />

            <Button
              id="login-btn"
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.4,
                fontSize: '1rem',
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
                boxShadow: '0 6px 20px rgba(26,35,126,0.35)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)',
                  boxShadow: '0 8px 24px rgba(26,35,126,0.45)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" display="block" align="center" mt={5}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: '#1a237e', textDecoration: 'none', fontWeight: 600 }}>
              Sign Up
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

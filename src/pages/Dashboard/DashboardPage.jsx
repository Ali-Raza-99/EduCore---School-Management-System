// Dashboard Page with stats cards, charts, and recent activity
import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Paper,
} from '@mui/material';
import {
  People as PeopleIcon,
  AccountBalance as FeesIcon,
  HourglassEmpty as PendingIcon,
  Assignment as AdmissionIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { getStudents } from '../../services/studentService';
import { getAdmissions } from '../../services/admissionService';
import { getFeeStats } from '../../services/feeService';
import { useAuth } from '../../contexts/AuthContext';

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, gradient, trend, trendValue, loading }) {
  return (
    <Card
      sx={{
        background: gradient,
        color: '#fff',
        borderRadius: 3,
        overflow: 'hidden',
        position: 'relative',
        cursor: 'default',
        '&::after': {
          content: '""',
          position: 'absolute',
          top: -30,
          right: -20,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          bottom: -40,
          right: 30,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.06)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5, position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          {trend && (
            <Chip
              icon={trend === 'up' ? <TrendingUpIcon fontSize="small" /> : <TrendingDownIcon fontSize="small" />}
              label={trendValue}
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.7rem',
                '& .MuiChip-icon': { color: '#fff' },
              }}
            />
          )}
        </Box>
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', height: 60 }}>
            <CircularProgress size={24} sx={{ color: 'rgba(255,255,255,0.8)' }} />
          </Box>
        ) : (
          <>
            <Typography variant="h4" fontWeight={800} lineHeight={1.2}>
              {value}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5, fontWeight: 500 }}>
              {label}
            </Typography>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ── Monthly fee chart data (mock for now, replace with real data) ──────────
const monthlyData = [
  { month: 'Jan', collected: 85000, pending: 15000 },
  { month: 'Feb', collected: 92000, pending: 8000 },
  { month: 'Mar', collected: 78000, pending: 22000 },
  { month: 'Apr', collected: 96000, pending: 4000 },
  { month: 'May', collected: 88000, pending: 12000 },
  { month: 'Jun', collected: 102000, pending: 6000 },
];

const admissionData = [
  { month: 'Jan', applications: 12, approved: 9 },
  { month: 'Feb', applications: 18, approved: 14 },
  { month: 'Mar', applications: 25, approved: 20 },
  { month: 'Apr', applications: 16, approved: 13 },
  { month: 'May', applications: 22, approved: 18 },
  { month: 'Jun', applications: 30, approved: 24 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Paper sx={{ p: 1.5, borderRadius: 2, boxShadow: 3, minWidth: 150 }}>
        <Typography variant="caption" fontWeight={700} color="text.secondary">
          {label}
        </Typography>
        {payload.map((p) => (
          <Box key={p.name} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 0.5 }}>
            <Typography variant="caption" sx={{ color: p.fill || p.stroke }}>
              {p.name}
            </Typography>
            <Typography variant="caption" fontWeight={700}>
              {typeof p.value === 'number' && p.value > 1000
                ? `PKR ${p.value.toLocaleString()}`
                : p.value}
            </Typography>
          </Box>
        ))}
      </Paper>
    );
  }
  return null;
};

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { role, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCollected: 0,
    totalPending: 0,
    recentAdmissions: 0,
  });
  const [recentAdmissions, setRecentAdmissions] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [students, admissions, feeStats] = await Promise.all([
          getStudents(),
          getAdmissions(),
          getFeeStats(),
        ]);
        setStats({
          totalStudents: students.length,
          totalCollected: feeStats.totalCollected,
          totalPending: feeStats.totalPending,
          recentAdmissions: admissions.filter((a) => a.status === 'pending').length,
        });
        setRecentAdmissions(admissions.slice(0, 5));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const statCards = [
    {
      label: 'Total Students',
      value: loading ? '—' : stats.totalStudents.toLocaleString(),
      icon: <PeopleIcon sx={{ color: '#fff', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
      trend: 'up',
      trendValue: '+12%',
    },
    {
      label: 'Monthly Collection',
      value: loading ? '—' : `PKR ${stats.totalCollected.toLocaleString()}`,
      icon: <FeesIcon sx={{ color: '#fff', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #00838f 0%, #00acc1 100%)',
      trend: 'up',
      trendValue: '+8%',
    },
    {
      label: 'Pending Fees',
      value: loading ? '—' : `PKR ${stats.totalPending.toLocaleString()}`,
      icon: <PendingIcon sx={{ color: '#fff', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #e65100 0%, #f57c00 100%)',
      trend: 'down',
      trendValue: '-5%',
    },
    {
      label: 'Pending Admissions',
      value: loading ? '—' : stats.recentAdmissions.toLocaleString(),
      icon: <AdmissionIcon sx={{ color: '#fff', fontSize: 24 }} />,
      gradient: 'linear-gradient(135deg, #4527a0 0%, #7b1fa2 100%)',
      trend: 'up',
      trendValue: '+3',
    },
  ];

  if (role === 'student') {
    return (
      <Box sx={{ p: 4, textAlign: 'center', mt: 8, bgcolor: 'white', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', mx: 'auto', mb: 3 }}>
          {user?.email?.[0]?.toUpperCase()}
        </Avatar>
        <Typography variant="h4" fontWeight={800} mb={2} color="primary.main">
          Welcome to the Student Portal
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Hello, {user?.email}! Your dashboard is currently being prepared. Check back soon for updates.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Stat cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {statCards.map((card) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={card.label}>
            <StatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Charts row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* Fee collection area chart */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={0.5}>
              Fee Collection Overview
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2.5}>
              Monthly collected vs pending — PKR
            </Typography>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1a237e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#1a237e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pendingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f57c00" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f57c00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#777' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#777' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="collected" name="Collected" stroke="#1a237e" strokeWidth={2.5} fill="url(#collectedGrad)" />
                <Area type="monotone" dataKey="pending" name="Pending" stroke="#f57c00" strokeWidth={2} fill="url(#pendingGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Grid>

        {/* Admissions bar chart */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} mb={0.5}>
              Admissions
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2.5}>
              Applications vs approved
            </Typography>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={admissionData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#777' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#777' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="applications" name="Applications" fill="#c5cae9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#1a237e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Admissions list */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Recent Admissions
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : recentAdmissions.length === 0 ? (
                <Typography color="text.secondary" variant="body2">
                  No admissions yet.
                </Typography>
              ) : (
                <List disablePadding>
                  {recentAdmissions.map((a, i) => (
                    <React.Fragment key={a.id}>
                      {i > 0 && <Divider component="li" />}
                      <ListItem disableGutters sx={{ py: 1 }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: '#e8eaf6', color: '#1a237e', fontWeight: 700 }}>
                            {a.name?.[0]?.toUpperCase() || '?'}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" fontWeight={600}>
                              {a.name}
                            </Typography>
                          }
                          secondary={`Class ${a.class} · ${a.applicationId || 'N/A'}`}
                        />
                        <Chip
                          label={a.status}
                          size="small"
                          color={
                            a.status === 'approved'
                              ? 'success'
                              : a.status === 'rejected'
                              ? 'error'
                              : 'warning'
                          }
                          sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                        />
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick summary */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                System Summary
              </Typography>
              {[
                { label: 'Fee Collection Rate', value: '87%', color: '#2e7d32' },
                { label: 'Admission Approval Rate', value: '80%', color: '#1a237e' },
                { label: 'Students with Pending Fees', value: `${stats.totalStudents > 0 ? Math.round((stats.totalPending / (stats.totalCollected + stats.totalPending || 1)) * 100) : 0}%`, color: '#f57c00' },
              ].map((item) => (
                <Box key={item.label} sx={{ mb: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">
                      {item.label}
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color={item.color}>
                      {item.value}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: 'rgba(0,0,0,0.06)',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        height: '100%',
                        width: item.value,
                        borderRadius: 4,
                        bgcolor: item.color,
                        transition: 'width 1s ease',
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

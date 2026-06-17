// Top navigation bar
import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Box,
  Divider,
  ListItemIcon,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  AccountCircle as AccountCircleIcon,
  Circle as CircleIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/students/': 'Student Detail',
  '/admissions': 'Admissions',
  '/admissions/new': 'New Admission',
  '/fees': 'Fee Management',
};

const DRAWER_WIDTH = 260;
const MINI_WIDTH = 72;

export default function TopBar({ onDrawerToggle, sidebarWidth, isMobile }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchor, setNotifAnchor] = useState(null);

  const pageTitle = Object.entries(pageTitles).find(([key]) =>
    location.pathname.startsWith(key)
  )?.[1] || 'EduCore';

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate('/login');
  };

  const notifications = [
    { id: 1, text: 'New admission request received', time: '2 min ago', read: false },
    { id: 2, text: 'Monthly fees generated for Class 5', time: '1 hr ago', read: false },
    { id: 3, text: 'Fee payment received from Ahmed Ali', time: '3 hr ago', read: true },
  ];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        width: `calc(100% - ${sidebarWidth}px)`,
        ml: `${sidebarWidth}px`,
        transition: 'width 0.28s cubic-bezier(0.4,0,0.6,1), margin 0.28s cubic-bezier(0.4,0,0.6,1)',
        bgcolor: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        color: 'text.primary',
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 2, md: 3 } }}>
        {/* Mobile menu toggle */}
        {isMobile && (
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={onDrawerToggle}
            sx={{ mr: 2, color: '#1a237e' }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Page title */}
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e', lineHeight: 1.2 }}>
            {pageTitle}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>
            {new Date().toLocaleDateString('en-PK', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* Role chip */}
        <Chip
          label={role?.toUpperCase() || 'USER'}
          size="small"
          sx={{
            mr: { xs: 0.5, md: 1.5 },
            bgcolor: role === 'admin' ? 'primary.main' : 'secondary.main',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.68rem',
            letterSpacing: '0.5px',
            display: { xs: 'none', sm: 'flex' }
          }}
        />

        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton
            id="notifications-btn"
            onClick={(e) => setNotifAnchor(e.currentTarget)}
            sx={{ mr: { xs: 0.5, md: 1 } }}
          >
            <Badge badgeContent={unreadCount} color="error" max={9}>
              <NotificationsIcon sx={{ color: '#1a237e' }} />
            </Badge>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={() => setNotifAnchor(null)}
          PaperProps={{
            sx: {
              width: { xs: 280, sm: 340 },
              borderRadius: 3,
              mt: 1.5,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              border: '1px solid rgba(0,0,0,0.06)',
            },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2.5, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" fontWeight={700}>Notifications</Typography>
            <Chip label={`${unreadCount} new`} size="small" color="error" />
          </Box>
          <Divider />
          {notifications.map((n) => (
            <MenuItem
              key={n.id}
              onClick={() => setNotifAnchor(null)}
              sx={{ py: 1.5, px: 2.5, alignItems: 'flex-start', gap: 1.5 }}
            >
              <CircleIcon
                sx={{ fontSize: 8, mt: 0.8, flexShrink: 0, color: n.read ? 'transparent' : 'secondary.main' }}
              />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: n.read ? 400 : 600 }}>
                  {n.text}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {n.time}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Menu>

        {/* Profile */}
        <Tooltip title="Profile">
          <IconButton
            id="profile-btn"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: '#1a237e',
                fontSize: '0.9rem',
                fontWeight: 700,
              }}
            >
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          PaperProps={{
            sx: {
              width: 220,
              borderRadius: 3,
              mt: 1.5,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              border: '1px solid rgba(0,0,0,0.06)',
            },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2.5, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {user?.email}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
              {role}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" color="error" />
            </ListItemIcon>
            Sign Out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

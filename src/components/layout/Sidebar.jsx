// Sidebar navigation component
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  IconButton,
  Tooltip,
  Avatar,
  Collapse,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Assignment as AdmissionIcon,
  AccountBalance as FeesIcon,
  ChevronLeft as ChevronLeftIcon,
  School as SchoolIcon,
  BarChart as ReportsIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const DRAWER_WIDTH = 260;
const MINI_WIDTH = 72;

const navItems = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['admin', 'accountant'] },
  { label: 'Students', icon: <PeopleIcon />, path: '/students', roles: ['admin'] },
  { label: 'Admissions', icon: <AdmissionIcon />, path: '/admissions', roles: ['admin'] },
  { label: 'Fees', icon: <FeesIcon />, path: '/fees', roles: ['admin', 'accountant'] },
];

export default function Sidebar({ isMobile, mobileOpen, desktopOpen, onToggle, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { role, user } = useAuth();

  const filtered = navItems.filter((item) => item.roles.includes(role));

  const drawerProps = isMobile
    ? {
        variant: 'temporary',
        open: mobileOpen,
        onClose: onClose,
        ModalProps: { keepMounted: true }, // Better open performance on mobile.
      }
    : {
        variant: 'permanent',
        open: desktopOpen,
      };

  const currentWidth = isMobile ? DRAWER_WIDTH : (desktopOpen ? DRAWER_WIDTH : MINI_WIDTH);
  const isOpen = isMobile ? mobileOpen : desktopOpen;

  return (
    <Drawer
      {...drawerProps}
      sx={{
        width: currentWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        '& .MuiDrawer-paper': {
          width: currentWidth,
          overflowX: 'hidden',
          transition: 'width 0.28s cubic-bezier(0.4,0,0.6,1)',
          background: 'linear-gradient(180deg, #1a237e 0%, #0d1558 60%, #0a1045 100%)',
          border: 'none',
          boxShadow: '4px 0 24px rgba(0,0,0,0.18)',
        },
      }}
    >
      {/* Logo / Brand */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: isOpen ? 2.5 : 1.5,
          py: 2.5,
          gap: 1.5,
          minHeight: 68,
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #00acc1, #0097a7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(0,172,193,0.4)',
          }}
        >
          <SchoolIcon sx={{ color: '#fff', fontSize: 22 }} />
        </Box>
        {isOpen && (
          <Box>
            <Typography
              variant="subtitle1"
              sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.1, fontSize: '1.05rem' }}
            >
              EduCore
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.68rem' }}>
              School Management
            </Typography>
          </Box>
        )}
        {isOpen && (
          <IconButton
            onClick={onToggle}
            size="small"
            sx={{ ml: 'auto', color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}
          >
            <ChevronLeftIcon />
          </IconButton>
        )}
        {!isOpen && (
          <IconButton
            onClick={onToggle}
            size="small"
            sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' }, position: 'absolute', right: 8 }}
          >
            <MenuIcon />
          </IconButton>
        )}
      </Box>

      {/* Role badge */}
      {isOpen && (
        <Box sx={{ px: 2.5, py: 1.5 }}>
          <Box
            sx={{
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 2,
              px: 1.5,
              py: 0.75,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Avatar sx={{ width: 28, height: 28, bgcolor: '#00acc1', fontSize: '0.75rem' }}>
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </Avatar>
            <Box>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', display: 'block', lineHeight: 1 }}>
                Logged in as
              </Typography>
              <Typography variant="caption" sx={{ color: '#fff', fontWeight: 700, textTransform: 'capitalize' }}>
                {role || 'User'}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}

      {/* Navigation */}
      <List sx={{ px: 1, mt: 0.5, flex: 1 }}>
        {filtered.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <Tooltip key={item.path} title={!isOpen ? item.label : ''} placement="right">
              <ListItemButton
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) onClose(); // Auto close on mobile
                }}
                sx={{
                  borderRadius: '10px',
                  mb: 0.5,
                  px: isOpen ? 2 : 1.5,
                  py: 1.1,
                  background: active
                    ? 'linear-gradient(90deg, rgba(0,172,193,0.25) 0%, rgba(0,172,193,0.08) 100%)'
                    : 'transparent',
                  borderLeft: active ? '3px solid #00acc1' : '3px solid transparent',
                  '&:hover': {
                    background: active
                      ? 'linear-gradient(90deg, rgba(0,172,193,0.30) 0%, rgba(0,172,193,0.10) 100%)'
                      : 'rgba(255,255,255,0.06)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: isOpen ? 38 : 'unset',
                    color: '#fff',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {isOpen && (
                  <ListItemText
                    primary={item.label}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.875rem',
                        fontWeight: active ? 700 : 500,
                        color: '#fff',
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      {/* Footer */}
      {isOpen && (
        <Box sx={{ px: 2.5, py: 2, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.68rem' }}>
            © 2024 EduCore v1.0
          </Typography>
        </Box>
      )}
    </Drawer>
  );
}

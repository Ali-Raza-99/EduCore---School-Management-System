// MainLayout — wraps Sidebar + TopBar + page content
import React, { useState } from 'react';
import { Box, Toolbar, useMediaQuery, useTheme } from '@mui/material';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const DRAWER_WIDTH = 260;
const MINI_WIDTH = 72;

export default function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // On mobile, the sidebar is hidden by default. On desktop, it's open (full width).
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setDesktopOpen(!desktopOpen);
    }
  };

  const sidebarWidth = isMobile ? 0 : (desktopOpen ? DRAWER_WIDTH : MINI_WIDTH);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar 
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        desktopOpen={desktopOpen}
        onToggle={handleDrawerToggle}
        onClose={() => setMobileOpen(false)}
      />
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          transition: 'margin-left 0.28s cubic-bezier(0.4,0,0.6,1)',
          display: 'flex',
          flexDirection: 'column',
          width: `calc(100% - ${sidebarWidth}px)`,
        }}
      >
        <TopBar 
          onDrawerToggle={handleDrawerToggle} 
          sidebarWidth={sidebarWidth} 
          isMobile={isMobile}
        />
        {/* Offset for sticky TopBar */}
        <Toolbar sx={{ minHeight: 64 }} />
        <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, maxWidth: '100%' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

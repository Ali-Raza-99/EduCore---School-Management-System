// Custom Material UI theme for EduCore School Management System
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1a237e',      // Deep Indigo
      light: '#534bae',
      dark: '#000051',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#00acc1',      // Cyan / Teal
      light: '#5ddef4',
      dark: '#007c91',
      contrastText: '#ffffff',
    },
    success: {
      main: '#2e7d32',
      light: '#60ad5e',
      dark: '#005005',
    },
    warning: {
      main: '#f57c00',
      light: '#ffad42',
      dark: '#bb4d00',
    },
    error: {
      main: '#c62828',
      light: '#ff5f52',
      dark: '#8e0000',
    },
    info: {
      main: '#0277bd',
      light: '#58a5f0',
      dark: '#004c8c',
    },
    background: {
      default: '#f0f2f5',
      paper: '#ffffff',
    },
    text: {
      primary: '#1a1a2e',
      secondary: '#555577',
    },
    divider: 'rgba(0,0,0,0.08)',
  },

  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.5px' },
    h2: { fontWeight: 700, letterSpacing: '-0.3px' },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500 },
    body1: { lineHeight: 1.65 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.2px' },
  },

  shape: {
    borderRadius: 12,
  },

  // MUI requires exactly 25 shadow values (index 0–24)
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.06)',
    '0 2px 6px rgba(0,0,0,0.08)',
    '0 4px 12px rgba(0,0,0,0.10)',
    '0 6px 16px rgba(0,0,0,0.10)',
    '0 8px 20px rgba(0,0,0,0.12)',
    '0 10px 24px rgba(0,0,0,0.12)',
    '0 12px 28px rgba(0,0,0,0.14)',
    '0 14px 32px rgba(0,0,0,0.14)',
    '0 16px 36px rgba(0,0,0,0.16)',
    '0 18px 40px rgba(0,0,0,0.16)',
    '0 20px 44px rgba(0,0,0,0.18)',
    '0 22px 48px rgba(0,0,0,0.18)',
    '0 24px 52px rgba(0,0,0,0.20)',
    '0 26px 56px rgba(0,0,0,0.20)',
    '0 28px 60px rgba(0,0,0,0.22)',
    '0 30px 64px rgba(0,0,0,0.22)',
    '0 32px 68px rgba(0,0,0,0.24)',
    '0 34px 72px rgba(0,0,0,0.24)',
    '0 36px 76px rgba(0,0,0,0.26)',
    '0 38px 80px rgba(0,0,0,0.26)',
    '0 40px 84px rgba(0,0,0,0.28)',
    '0 42px 88px rgba(0,0,0,0.28)',
    '0 44px 92px rgba(0,0,0,0.30)',
    '0 46px 96px rgba(0,0,0,0.30)',
  ],

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          scrollbarColor: '#c5cae9 transparent',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: '#c5cae9',
            borderRadius: 3,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 12px rgba(26,35,126,0.25)' },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #283593 0%, #1a237e 100%)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
          border: '1px solid rgba(0,0,0,0.04)',
          transition: 'box-shadow 0.25s ease, transform 0.25s ease',
          '&:hover': {
            boxShadow: '0 6px 24px rgba(26,35,126,0.12)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#f0f2f5',
            fontWeight: 700,
            color: '#1a237e',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: 'rgba(26,35,126,0.03)' },
          transition: 'background-color 0.15s ease',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 10, margin: '2px 8px' },
      },
    },
  },
});

export default theme;

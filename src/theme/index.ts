import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  direction: 'rtl',
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb', // Geometric Balance Blue-600
      light: '#3b82f6', // Bright Blue
      dark: '#1d4ed8', // Blue-700
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#0f172a', // Slate-900 (Geometric dark contrast)
      light: '#475569', // Slate-600
      dark: '#020617', // Slate-950
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc', // Slate-50 background for clean modern aesthetic
      paper: '#ffffff',
    },
    text: {
      primary: '#0f172a', // Slate-900 for high legibility
      secondary: '#475569', // Slate-600
    },
    divider: '#f1f5f9', // Slate-100 for crisp, clean geometric divisions
  },
  typography: {
    fontFamily: ['Cairo', 'Tajawal', 'system-ui', 'sans-serif'].join(','),
    h1: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 800,
    },
    h2: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 700,
    },
    h3: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 700,
    },
    h4: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 600,
    },
    h5: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 600,
    },
    h6: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 600,
    },
    subtitle1: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 500,
    },
    subtitle2: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 500,
    },
    body1: {
      fontFamily: 'Tajawal, sans-serif',
      fontWeight: 400,
    },
    body2: {
      fontFamily: 'Tajawal, sans-serif',
      fontWeight: 400,
    },
    button: {
      fontFamily: 'Cairo, sans-serif',
      fontWeight: 600,
    },
    caption: {
      fontFamily: 'Tajawal, sans-serif',
    },
    overline: {
      fontFamily: 'Tajawal, sans-serif',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
          border: '1px solid #f1f5f9',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 16,
        },
      },
    },
  },
});

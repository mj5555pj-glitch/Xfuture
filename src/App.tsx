import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppProvider, useApp } from './context/AppContext';
import { RTLProvider } from './theme/RTLProvider';
import { theme } from './theme';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Leaderboard from './pages/Leaderboard';
import Statistics from './pages/Statistics';
import Login from './pages/Login';

function AppContent() {
  const { user, activeView } = useApp();

  // If user is not authenticated, show the login page
  if (!user) {
    return <Login />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <Employees />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'statistics':
        return <Statistics />;
      default:
        return user.role === 'viewer' ? <Leaderboard /> : <Dashboard />;
    }
  };

  return <Layout>{renderView()}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <RTLProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <AppContent />
        </ThemeProvider>
      </RTLProvider>
    </AppProvider>
  );
}

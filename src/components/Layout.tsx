import { useState } from 'react';
import { useApp, ActiveView } from '../context/AppContext';
import NotificationBell from './NotificationBell';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  useTheme,
  useMediaQuery,
  Container,
  Tooltip,
  Chip,
  Paper,
  BottomNavigation,
  BottomNavigationAction
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  Users,
  ClipboardList,
  Trophy,
  BarChart3,
  Settings as SettingsIcon,
  TrendingUp,
  LogOut
} from 'lucide-react';

const DRAWER_WIDTH = 260;

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout, activeView, setActiveView } = useApp();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Build the menu based on the user's role
  const allMenuItems = [
    { text: 'الرئيسية', view: 'dashboard' as ActiveView, icon: Home, roles: ['admin'], label: '🏠 الرئيسية' },
    { text: 'الموظفون', view: 'employees' as ActiveView, icon: Users, roles: ['admin'], label: '👥 الموظفون' },
    { text: 'التصنيفات', view: 'leaderboard' as ActiveView, icon: Trophy, roles: ['admin', 'viewer'], label: '🏆 التصنيفات' },
    { text: 'الإحصائيات', view: 'statistics' as ActiveView, icon: TrendingUp, roles: ['admin', 'viewer'], label: '📈 الإحصائيات' },
    { text: 'التقارير', view: 'reports' as ActiveView, icon: BarChart3, roles: ['admin'], label: '📊 التقارير' },
    { text: 'الإعدادات', view: 'settings' as ActiveView, icon: SettingsIcon, roles: ['admin'], label: '⚙️ الإعدادات' },
  ];

  const userRole = user?.role || 'viewer';
  const menuItems = allMenuItems.filter((item) => item.roles.includes(userRole));

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#1e293b', color: '#ffffff' }}>
      {/* Brand / Logo Section */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            bgcolor: 'primary.main',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
          }}
        >
          FX
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
            FutureX
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>
            إدارة الأداء الذكي
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: '#334155', mx: 2 }} />

      {/* Navigation List */}
      <List sx={{ px: 2, py: 3, flexGrow: 1 }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.view;
          return (
            <ListItem key={item.view} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                onClick={() => {
                  setActiveView(item.view);
                  if (isMobile) setMobileOpen(false);
                }}
                sx={{
                  borderRadius: '8px',
                  bgcolor: isActive ? 'primary.main' : 'transparent',
                  color: isActive ? '#ffffff' : '#cbd5e1',
                  py: 1.2,
                  px: 2,
                  '&:hover': {
                    bgcolor: isActive ? 'primary.dark' : 'rgba(255, 255, 255, 0.06)',
                    color: '#ffffff',
                    '& .MuiListItemIcon-root': {
                      color: '#ffffff',
                    }
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon 
                  sx={{ 
                    color: isActive ? '#ffffff' : '#94a3b8', 
                    minWidth: 36,
                    transition: 'color 0.2s ease'
                  }}
                >
                  <Icon size={20} />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography sx={{ fontSize: '0.95rem', fontWeight: isActive ? 700 : 500 }}>
                      {item.text}
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: '#334155', mx: 2 }} />

      {/* User profile footer */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, mt: 'auto', bgcolor: '#0f172a' }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 'bold', width: 40, height: 40 }}>
          {userRole === 'admin' ? 'مد' : 'زب'}
        </Avatar>
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {user?.name || 'مستخدم فيوتشر إكس'}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', display: 'block' }}>
            {userRole === 'admin' ? 'مدير النظام' : 'متابع التقييمات'}
          </Typography>
        </Box>
        <Tooltip title="تسجيل الخروج" placement="top">
          <IconButton 
            onClick={logout} 
            size="small" 
            sx={{ 
              color: '#f87171', 
              '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#f87171' } 
            }}
          >
            <LogOut size={18} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mr: { md: `${DRAWER_WIDTH}px` },
          ml: 0,
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 0, ml: 2, display: { md: 'none' } }}
          >
            <MenuIcon size={24} />
          </IconButton>

          <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.primary' }}>
            <TrendingUp size={22} className="text-blue-600" />
            منصة FutureX لقياس الأداء
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <NotificationBell />
            <Chip 
              label={userRole === 'admin' ? 'صلاحية مدير' : 'صلاحية متابع'} 
              color={userRole === 'admin' ? 'primary' : 'default'} 
              size="small" 
              sx={{ fontWeight: 'bold' }} 
            />
            <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.light', color: 'white', fontSize: '0.85rem', fontWeight: 'bold' }}>
              {userRole === 'admin' ? 'مد' : 'زب'}
            </Avatar>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Responsive Drawer Navigation */}
      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        {/* Mobile drawer (temporary) */}
        <Drawer
          variant="temporary"
          anchor="right"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderLeft: 'none', borderRight: '1px solid #1e293b', bgcolor: '#1e293b' },
          }}
        >
          {drawerContent}
        </Drawer>

        {/* Desktop permanent drawer */}
        <Drawer
          variant="permanent"
          anchor="right"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderLeft: '1px solid #334155', borderRight: 'none', bgcolor: '#1e293b' },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Pane */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 1.5, sm: 3, md: 4 },
          pb: { xs: '80px', sm: '100px', md: '40px' }, // Extra padding on mobile to accommodate BottomNavigation
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: '64px',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        <Container maxWidth="lg" disableGutters>
          {children}
        </Container>
      </Box>

      {/* Bottom Navigation Bar */}
      <Paper 
        sx={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          zIndex: 1000, 
          borderTop: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
          display: { xs: 'block', md: 'none' } // Hidden on desktop, visible on mobile
        }} 
        elevation={3}
      >
        <BottomNavigation
          showLabels
          value={menuItems.findIndex(item => item.view === activeView)}
          onChange={(event, newValue) => {
            if (newValue >= 0 && newValue < menuItems.length) {
              setActiveView(menuItems[newValue].view);
            }
          }}
          sx={{
            height: 64,
            bgcolor: 'background.paper',
            '& .Mui-selected': {
              color: 'primary.main',
              fontWeight: 'bold',
              '& .MuiBottomNavigationAction-label': {
                fontSize: '0.8rem',
              }
            }
          }}
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <BottomNavigationAction
                key={item.view}
                label={item.text}
                icon={<Icon size={20} />}
                sx={{
                  color: 'text.secondary',
                  minWidth: 'auto',
                  px: 1,
                  py: 1,
                  '& .MuiBottomNavigationAction-label': {
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    mt: 0.5
                  }
                }}
              />
            );
          })}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

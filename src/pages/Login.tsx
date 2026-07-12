import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Button, 
  InputAdornment, 
  IconButton, 
  Alert, 
  Grid, 
  Paper,
  Divider,
  Chip
} from '@mui/material';
import { User, Lock, Eye, EyeOff, TrendingUp, ShieldAlert, BadgeHelp, CheckCircle2 } from 'lucide-react';

export default function Login() {
  const { login, adminUsername, adminPassword } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password.trim()) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور.');
      return;
    }

    // Standard logins as requested
    const lowerUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (lowerUser === adminUsername.toLowerCase() && cleanPass === adminPassword) {
      setSuccess('تم تسجيل الدخول بنجاح كمدير للنظام...');
      setTimeout(() => {
        login(adminUsername, 'admin');
      }, 1000);
    } else if (lowerUser === 'viewer' && cleanPass === 'viewer123') {
      setSuccess('تم تسجيل الدخول بنجاح كمتابع...');
      setTimeout(() => {
        login('viewer', 'viewer');
      }, 1000);
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة. يرجى استخدام الحسابات التجريبية الموضحة أدناه.');
    }
  };

  const handleFillDemo = (userType: 'admin' | 'viewer') => {
    if (userType === 'admin') {
      setUsername(adminUsername);
      setPassword(adminPassword);
    } else {
      setUsername('viewer');
      setPassword('viewer123');
    }
    setError('');
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        bgcolor: '#f8fafc',
        backgroundImage: 'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.03) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(37, 99, 235, 0.03) 0%, transparent 40%)',
        p: 2,
        dir: 'rtl'
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 460 }}>
        {/* Brand Header */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4, textAlign: 'center' }}>
          <Box 
            sx={{ 
              width: 56, 
              height: 56, 
              bgcolor: 'primary.main', 
              borderRadius: '16px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: 'white', 
              mb: 2,
              boxShadow: '0 8px 16px rgba(37, 99, 235, 0.25)',
            }}
          >
            <TrendingUp size={30} />
          </Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: 'primary.main', letterSpacing: '-0.5px' }}>
            FutureX
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 600, mt: 0.5 }}>
            نظام إدارة أداء الموظفين • Employee Performance
          </Typography>
        </Box>

        {/* Main Card */}
        <Card 
          sx={{ 
            borderRadius: '16px', 
            boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.08)',
            border: '1px solid #f1f5f9',
            overflow: 'visible'
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, color: '#0f172a' }}>
              تسجيل الدخول
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              الرجاء إدخال بيانات الاعتماد للوصول إلى المنصة.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '8px', fontWeight: 600 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: '8px', fontWeight: 600 }}>
                {success}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  label="اسم المستخدم"
                  variant="outlined"
                  fullWidth
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="مثال: admin"
                  autoFocus
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <User size={18} className="text-slate-400" />
                        </InputAdornment>
                      ),
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '10px',
                    }
                  }}
                />

                <TextField
                  label="كلمة المرور"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock size={18} className="text-slate-400" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={handleTogglePassword} edge="end">
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '10px',
                    }
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '1rem',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                    '&:hover': {
                      boxShadow: '0 6px 16px rgba(37, 99, 235, 0.3)',
                    },
                    mt: 1
                  }}
                >
                  دخول آمن للمنصة
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>

        {/* Demo Credentials Quick-Select Panel */}
        <Paper 
          sx={{ 
            mt: 3, 
            p: 2.5, 
            borderRadius: '12px', 
            border: '1px dashed #cbd5e1', 
            bgcolor: '#f8fafc',
            boxShadow: 'none'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <BadgeHelp size={16} className="text-blue-600" />
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b' }}>
              بيانات الدخول التجريبية السريعة:
            </Typography>
          </Box>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button 
                variant="outlined" 
                size="small"
                fullWidth
                onClick={() => handleFillDemo('admin')}
                sx={{ 
                  borderRadius: '8px', 
                  py: 1,
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  borderColor: '#e2e8f0',
                  color: '#334155',
                  bgcolor: 'white',
                  '&:hover': {
                    bgcolor: '#f1f5f9',
                    borderColor: 'primary.main',
                  }
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main' }}>
                  حساب المدير (Admin)
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.5 }}>
                  المستخدم: {adminUsername} / الباسورد: {adminPassword}
                </Typography>
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button 
                variant="outlined" 
                size="small"
                fullWidth
                onClick={() => handleFillDemo('viewer')}
                sx={{ 
                  borderRadius: '8px', 
                  py: 1,
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  borderColor: '#e2e8f0',
                  color: '#334155',
                  bgcolor: 'white',
                  '&:hover': {
                    bgcolor: '#f1f5f9',
                    borderColor: 'primary.main',
                  }
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                  حساب المتابع (Viewer)
                </Typography>
                <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.5 }}>
                  المستخدم: viewer / الباسورد: viewer123
                </Typography>
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Footer text */}
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mt: 4, color: 'text.secondary', fontWeight: 500 }}>
          FutureX © {new Date().getFullYear()} • جميع الحقوق محفوظة
        </Typography>
      </Box>
    </Box>
  );
}

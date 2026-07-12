import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Avatar, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Chip, 
  useTheme, 
  LinearProgress,
  Divider
} from '@mui/material';
import { 
  Trophy, 
  Medal, 
  Crown, 
  Star, 
  TrendingUp, 
  Award, 
  Calendar,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeEmployeeStats } from '../utils/ranking';

export default function Leaderboard() {
  const { tasks, employees, setSelectedEmployeeId, setActiveView } = useApp();
  const theme = useTheme();

  // Compute all live stats
  const stats = computeEmployeeStats(tasks, employees);

  // Sort overall
  const sortedOverall = [...stats].sort((a, b) => b.totalPoints - a.totalPoints);

  // Find Employee of the Day, Week, Month
  const employeeOfTheDay = [...stats].sort((a, b) => b.dailyPoints - a.dailyPoints || b.totalPoints - a.totalPoints)[0];
  const employeeOfTheWeek = [...stats].sort((a, b) => b.weeklyPoints - a.weeklyPoints || b.totalPoints - a.totalPoints)[0];
  const employeeOfTheMonth = [...stats].sort((a, b) => b.monthlyPoints - a.monthlyPoints || b.totalPoints - a.totalPoints)[0];

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', bgcolor: '#fef3c7', border: '2px solid #f59e0b', color: '#d97706', mx: 'auto' }}>
            <Crown size={18} />
          </Box>
        );
      case 2:
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', bgcolor: '#f1f5f9', border: '2px solid #cbd5e1', color: '#475569', mx: 'auto' }}>
            <Medal size={18} />
          </Box>
        );
      case 3:
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', bgcolor: '#ffedd5', border: '2px solid #f97316', color: '#ea580c', mx: 'auto' }}>
            <Award size={18} />
          </Box>
        );
      default:
        return (
          <Typography sx={{ fontWeight: 700, color: 'text.secondary', width: 36, textAlign: 'center', mx: 'auto' }}>
            {rank}
          </Typography>
        );
    }
  };

  const handleViewProfile = (id: string) => {
    setSelectedEmployeeId(id);
    setActiveView('employees');
  };

  return (
    <Box sx={{ p: { xs: 0.5, sm: 2, md: 3 }, pb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 900, fontSize: { xs: '1.75rem', sm: '2.25rem' } }}>
          لوحة الصدارة والتميز التنافسي
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
          تحديث مباشر وفوري لترتيب الفرسان المتميزين بناءً على مجموع النقاط المستحقة للمهام المنجزة.
        </Typography>
      </Box>

      {/* Podium Grid for Champions of Day / Week / Month */}
      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 3, md: 5 } }}>
        
        {/* Champion of the Day */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            onClick={() => employeeOfTheDay && handleViewProfile(employeeOfTheDay.employeeId)}
            sx={{ 
              position: 'relative', 
              overflow: 'hidden', 
              border: '1px solid #f1f5f9',
              boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
              cursor: 'pointer',
              '&:hover': { transform: 'scale(1.02)', borderColor: 'primary.main' },
              transition: 'all 0.2s'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                left: 12, 
                bgcolor: '#eff6ff', 
                color: 'primary.main', 
                px: 2, 
                py: 0.5, 
                borderRadius: '20px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: 0.5,
                fontSize: '0.75rem',
                fontWeight: 'bold'
              }}
            >
              <Star size={14} className="fill-blue-500" />
              فارس اليوم
            </Box>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  width: { xs: 64, sm: 76 }, 
                  height: { xs: 64, sm: 76 }, 
                  bgcolor: 'primary.light', 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold',
                  mb: 2,
                  border: '4px solid white',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
                }}
              >
                {employeeOfTheDay ? employeeOfTheDay.avatar : '??'}
              </Avatar>

              <Typography variant="h6" sx={{ fontWeight: 800, mt: 1, mb: 0.5, fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                {employeeOfTheDay ? employeeOfTheDay.name : 'لا يوجد'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                {employeeOfTheDay ? employeeOfTheDay.dept : 'لا يوجد مهام اليوم'}
              </Typography>
              <Chip 
                label={`نقاط اليوم: ${employeeOfTheDay ? employeeOfTheDay.dailyPoints : 0} ن`} 
                size="small" 
                color="primary"
                sx={{ fontWeight: 700 }} 
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Champion of the Week */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            onClick={() => employeeOfTheWeek && handleViewProfile(employeeOfTheWeek.employeeId)}
            sx={{ 
              position: 'relative', 
              overflow: 'hidden', 
              border: `2px solid ${theme.palette.primary.main}`,
              boxShadow: '0 10px 25px rgba(37, 99, 235, 0.12)',
              transform: { md: 'scale(1.03)' },
              zIndex: 2,
              cursor: 'pointer',
              '&:hover': { transform: { md: 'scale(1.05)' } },
              transition: 'all 0.2s'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                left: 12, 
                bgcolor: '#fef3c7', 
                color: '#b45309', 
                px: 2, 
                py: 0.5, 
                borderRadius: '20px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: 0.5,
                fontSize: '0.75rem',
                fontWeight: 'bold'
              }}
            >
              <Crown size={14} className="fill-amber-500" />
              فارس الأسبوع
            </Box>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  width: { xs: 72, sm: 86 }, 
                  height: { xs: 72, sm: 86 }, 
                  bgcolor: 'primary.main', 
                  fontSize: '1.8rem', 
                  fontWeight: 'bold',
                  mb: 2,
                  border: '4px solid white',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
                }}
              >
                {employeeOfTheWeek ? employeeOfTheWeek.avatar : '??'}
              </Avatar>

              <Typography variant="h6" sx={{ fontWeight: 900, mt: 1, mb: 0.5, fontSize: { xs: '1.15rem', sm: '1.25rem' } }}>
                {employeeOfTheWeek ? employeeOfTheWeek.name : 'لا يوجد'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                {employeeOfTheWeek ? employeeOfTheWeek.dept : 'لا يوجد مهام هذا الأسبوع'}
              </Typography>
              <Chip 
                label={`نقاط الأسبوع: ${employeeOfTheWeek ? employeeOfTheWeek.weeklyPoints : 0} ن`} 
                size="small" 
                color="secondary"
                sx={{ fontWeight: 800, bgcolor: 'secondary.main', color: 'white' }} 
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Champion of the Month */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            onClick={() => employeeOfTheMonth && handleViewProfile(employeeOfTheMonth.employeeId)}
            sx={{ 
              position: 'relative', 
              overflow: 'hidden', 
              border: '1px solid #f1f5f9',
              boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
              cursor: 'pointer',
              '&:hover': { transform: 'scale(1.02)', borderColor: 'primary.main' },
              transition: 'all 0.2s'
            }}
          >
            <Box 
              sx={{ 
                position: 'absolute', 
                top: 12, 
                left: 12, 
                bgcolor: '#fdf2f8', 
                color: '#db2777', 
                px: 2, 
                py: 0.5, 
                borderRadius: '20px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: 0.5,
                fontSize: '0.75rem',
                fontWeight: 'bold'
              }}
            >
              <Trophy size={14} />
              فارس الشهر
            </Box>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Avatar 
                sx={{ 
                  width: { xs: 64, sm: 76 }, 
                  height: { xs: 64, sm: 76 }, 
                  bgcolor: 'primary.light', 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold',
                  mb: 2,
                  border: '4px solid white',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
                }}
              >
                {employeeOfTheMonth ? employeeOfTheMonth.avatar : '??'}
              </Avatar>

              <Typography variant="h6" sx={{ fontWeight: 800, mt: 1, mb: 0.5, fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                {employeeOfTheMonth ? employeeOfTheMonth.name : 'لا يوجد'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                {employeeOfTheMonth ? employeeOfTheMonth.dept : 'لا يوجد مهام هذا الشهر'}
              </Typography>
              <Chip 
                label={`نقاط الشهر: ${employeeOfTheMonth ? employeeOfTheMonth.monthlyPoints : 0} ن`} 
                size="small" 
                color="success"
                sx={{ fontWeight: 700 }} 
              />
            </CardContent>
          </Card>
        </Grid>

      </Grid>

      {/* Main Leaderboard Table */}
      <Paper sx={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
        <Box sx={{ p: { xs: 2, sm: 3 }, borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            <Sparkles className="text-yellow-500 fill-yellow-500" size={20} />
            قائمة الترتيب العام والأداء
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main', bgcolor: '#f0fdf4', px: 1.5, py: 0.5, borderRadius: '8px' }}>
            <TrendingUp size={16} />
            <Typography variant="caption" sx={{ fontWeight: 800 }}>محدث تلقائياً</Typography>
          </Box>
        </Box>
        
        {/* Desktop View Table: Shown only on md up */}
        <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
          <Table sx={{ minWidth: 600 }}>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell align="center" sx={{ fontWeight: 700, color: '#475569' }}>الترتيب</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>الموظف</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>الفريق / القسم</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: '#475569' }}>المهام المكتملة</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>معدل النقاط المستحقة</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedOverall.map((emp, idx) => (
                <TableRow 
                  key={emp.employeeId} 
                  hover 
                  onClick={() => handleViewProfile(emp.employeeId)}
                  sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell align="center" sx={{ py: 2 }}>
                    {getRankBadge(idx + 1)}
                  </TableCell>
                  <TableCell align="right" sx={{ py: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.light', color: 'white', width: 40, height: 40, fontSize: '0.9rem', fontWeight: 'bold' }}>
                        {emp.avatar}
                      </Avatar>
                      <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>{emp.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ py: 2, fontWeight: 600, color: 'text.secondary' }}>
                    {emp.dept}
                  </TableCell>
                  <TableCell align="center" sx={{ py: 2, fontWeight: 700, color: '#334155' }}>
                    {emp.completedTasks} مهمة
                  </TableCell>
                  <TableCell align="right" sx={{ py: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'flex-start' }}>
                      <Typography sx={{ fontWeight: 900, color: 'primary.main', minWidth: 40 }}>{emp.totalPoints} ن</Typography>
                      <Box sx={{ width: 120, display: { xs: 'none', sm: 'block' } }}>
                        {/* Scale linear progress relative to the highest overall points scorer */}
                        <LinearProgress 
                          variant="determinate" 
                          value={sortedOverall[0]?.totalPoints ? (emp.totalPoints / sortedOverall[0].totalPoints) * 100 : 0} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 3, 
                            bgcolor: '#f1f5f9',
                            '& .MuiLinearProgress-bar': { borderRadius: 3 }
                          }} 
                        />
                      </Box>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Mobile View Cards: Shown only on xs/sm screen widths instead of a wide overflowing table */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5, p: 2, bgcolor: '#f8fafc' }}>
          {sortedOverall.map((emp, idx) => (
            <Card 
              key={emp.employeeId} 
              onClick={() => handleViewProfile(emp.employeeId)}
              sx={{ 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0', 
                boxShadow: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': { borderColor: 'primary.main', bgcolor: '#f1f5f9' }
              }}
            >
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ minWidth: 36, display: 'flex', justifyContent: 'center' }}>
                      {getRankBadge(idx + 1)}
                    </Box>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'white', width: 36, height: 36, fontSize: '0.8rem', fontWeight: 'bold' }}>
                      {emp.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                        {emp.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {emp.dept}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip 
                    label={`${emp.totalPoints} ن`} 
                    color="primary" 
                    size="small" 
                    sx={{ fontWeight: 800, fontSize: '0.75rem' }} 
                  />
                </Box>
                <Divider sx={{ borderStyle: 'dashed', my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>المهام المنجزة:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 800, color: '#334155' }}>{emp.completedTasks} مهمة</Typography>
                </Box>
              </CardContent>
            </Card>
          ))}
          {sortedOverall.length === 0 && (
            <Typography variant="body2" align="center" color="text.secondary" sx={{ py: 3 }}>
              لا يوجد موظفون مسجلون.
            </Typography>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

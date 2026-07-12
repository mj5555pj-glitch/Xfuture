import { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Avatar, 
  Button, 
  Chip, 
  Divider, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import { 
  ArrowRight, 
  CheckCircle2, 
  Trophy, 
  Clock, 
  Calendar,
  Sparkles,
  Zap,
  Star,
  Users,
  Filter
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeEmployeeStats, isToday, isThisWeek, isThisMonth } from '../utils/ranking';

type DateFilter = 'today' | 'week' | 'month' | 'all';

export default function Employees() {
  const { tasks, employees, selectedEmployeeId, setSelectedEmployeeId } = useApp();
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  // Compute stats for all employees
  const employeeStats = computeEmployeeStats(tasks, employees);

  // Filter tasks for the selected employee
  const selectedEmp = employees.find(e => e.id === selectedEmployeeId);
  const selectedEmpStats = employeeStats.find(e => e.employeeId === selectedEmployeeId);

  // Find tasks belonging to selected employee, filtered by selected date range (sorted newest first)
  const rawEmployeeTasks = tasks
    .filter(t => t.employeeId === selectedEmployeeId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  
  const filteredTasks = rawEmployeeTasks.filter(task => {
    if (dateFilter === 'today') return isToday(task.date);
    if (dateFilter === 'week') return isThisWeek(task.date);
    if (dateFilter === 'month') return isThisMonth(task.date);
    return true; // 'all'
  });

  const handleDateFilterChange = (
    event: React.MouseEvent<HTMLElement>,
    newFilter: DateFilter | null,
  ) => {
    if (newFilter !== null) {
      setDateFilter(newFilter);
    }
  };

  // Rendering Employee Profile View
  if (selectedEmployeeId && selectedEmp && selectedEmpStats) {
    return (
      <Box sx={{ p: { xs: 0.5, sm: 2, md: 3 }, pb: 6 }}>
        {/* Back Button */}
        <Button 
          variant="outlined" 
          startIcon={<ArrowRight size={18} />} 
          onClick={() => {
            setSelectedEmployeeId(null);
            setDateFilter('all');
          }}
          sx={{ mb: 4, borderRadius: '10px', fontWeight: 800, width: { xs: '100%', sm: 'auto' } }}
        >
          العودة لقائمة الموظفين
        </Button>

        {/* Profile Header Card */}
        <Card sx={{ mb: 4, borderRadius: '20px', border: '1px solid #f1f5f9', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Grid container spacing={3} sx={{ alignItems: 'center', textAlign: { xs: 'center', md: 'right' } }}>
              <Grid size={{ xs: 12, md: 'auto' }} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Avatar 
                  sx={{ 
                    width: 90, 
                    height: 90, 
                    bgcolor: 'primary.main', 
                    fontSize: '2rem', 
                    fontWeight: 'bold',
                    boxShadow: '0 8px 16px rgba(37, 99, 235, 0.2)'
                  }}
                >
                  {selectedEmpStats.avatar}
                </Avatar>
              </Grid>
              
              <Grid size={{ xs: 12, md: 8 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: { xs: 'center', md: 'flex-start' } }}>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#0f172a' }}>
                    {selectedEmpStats.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {selectedEmpStats.dept}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5, justifyContent: 'center' }}>
                    <Chip label={`المهام المنجزة: ${selectedEmpStats.completedTasks}`} color="primary" size="small" sx={{ fontWeight: 700 }} />
                    <Chip label={`النقاط الكلية: ${selectedEmpStats.totalPoints} نقطة`} color="success" size="small" sx={{ fontWeight: 700 }} />
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Rank Badges Grid */}
        <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: 4 }}>
          {[
            { label: 'الترتيب اليومي', rank: selectedEmpStats.dailyRank, color: '#3b82f6', bg: '#eff6ff' },
            { label: 'الترتيب الأسبوعي', rank: selectedEmpStats.weeklyRank, color: '#8b5cf6', bg: '#f5f3ff' },
            { label: 'الترتيب الشهري', rank: selectedEmpStats.monthlyRank, color: '#ec4899', bg: '#fdf2f8' },
            { label: 'الترتيب العام', rank: selectedEmpStats.overallRank, color: '#f59e0b', bg: '#fef3c7' }
          ].map((item, idx) => (
            <Grid size={{ xs: 6, sm: 3 }} key={idx}>
              <Paper 
                sx={{ 
                  p: { xs: 2, sm: 2.5 }, 
                  textAlign: 'center', 
                  borderRadius: '16px', 
                  bgcolor: item.bg,
                  border: '1px solid rgba(0,0,0,0.02)',
                  boxShadow: 'none'
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#475569', display: 'block', mb: 1 }}>
                  {item.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, color: item.color, fontSize: { xs: '1.1rem', sm: '1.35rem', md: '1.5rem' } }}>
                  المركز {item.rank}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Detailed Tasks Table */}
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: { xs: 'stretch', sm: 'center' }, 
              mb: 3, 
              flexDirection: { xs: 'column', sm: 'row' }, 
              gap: 2 
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              <Clock size={20} className="text-blue-600" />
              سجل مهام وتقييمات الموظف
            </Typography>

            {/* Date Filtering Toggle */}
            <ToggleButtonGroup
              value={dateFilter}
              exclusive
              onChange={handleDateFilterChange}
              size="small"
              sx={{ 
                bgcolor: '#f8fafc', 
                borderRadius: '10px', 
                p: 0.5,
                width: { xs: '100%', sm: 'auto' },
                display: 'flex',
                '& .MuiToggleButton-root': {
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 700,
                  flex: { xs: 1, sm: 'initial' },
                  px: { xs: 1, sm: 2 },
                  py: 0.6,
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    '&:hover': {
                      bgcolor: 'primary.dark'
                    }
                  }
                }
              }}
            >
              <ToggleButton value="today">اليوم</ToggleButton>
              <ToggleButton value="week">الأسبوع</ToggleButton>
              <ToggleButton value="month">الشهر</ToggleButton>
              <ToggleButton value="all">الكل</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Desktop View Table: Shown only on md up */}
          <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>تاريخ المهمة</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>نوع المهمة</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>وقت البدء</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>وقت الانتهاء</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>مدة العمل الفعلي</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>مدة التوقف</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>النقاط المكتسبة</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell align="right" sx={{ fontWeight: 700, py: 2 }}>{task.date}</TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Chip label={task.taskType} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2, fontWeight: 600 }}>{task.startTime || '—'}</TableCell>
                    <TableCell align="right" sx={{ py: 2, fontWeight: 600 }}>{task.endTime || '—'}</TableCell>
                    <TableCell align="right" sx={{ py: 2, fontWeight: 600, color: 'emerald.main' }}>{task.durationText || '—'}</TableCell>
                    <TableCell align="right" sx={{ py: 2, fontWeight: 600, color: 'text.secondary' }}>{task.pauseDurationText || 'بدون توقف'}</TableCell>
                    <TableCell align="right" sx={{ py: 2, fontWeight: 800, color: 'success.main' }}>
                      +{task.score} نقطة
                    </TableCell>
                  </TableRow>
                ))}
                {filteredTasks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      لا يوجد أي مهام تطابق هذا الفلتر الزمني.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Mobile View Cards: Shown only on xs/sm screens instead of the wide table */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5 }}>
            {filteredTasks.map((task) => (
              <Box 
                key={task.id}
                sx={{ 
                  p: 2, 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  bgcolor: '#f8fafc',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569' }}>
                    📅 {task.date}
                  </Typography>
                  <Chip label={task.taskType} size="small" variant="outlined" sx={{ fontWeight: 700, fontSize: '0.75rem' }} />
                </Box>
                
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>وقت العمل:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{task.startTime || '—'} - {task.endTime || '—'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>العمل الفعلي:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'emerald.main', fontSize: '0.8rem' }}>{task.durationText || '—'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>التوقف:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.8rem' }}>{task.pauseDurationText || 'بدون توقف'}</Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>النقاط المكتسبة:</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main', fontSize: '0.8rem' }}>+{task.score} نقطة</Typography>
                  </Grid>
                </Grid>
              </Box>
            ))}
            {filteredTasks.length === 0 && (
              <Typography variant="body2" align="center" color="text.secondary" sx={{ py: 3 }}>
                لا يوجد أي مهام تطابق هذا الفلتر الزمني.
              </Typography>
            )}
          </Box>
        </Paper>
      </Box>
    );
  }

  // Rendering Employee List View
  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 900 }}>
          كادر الموظفين والإنتاجية
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          استعرض قائمة الموظفين وإجمالي النقاط والمهام المكتملة، وانقر على الموظف لعرض تقرير أدائه المفصل وترتيباته التنافسية.
        </Typography>
      </Box>

      {/* Employees Grid */}
      <Grid container spacing={3}>
        {employeeStats.map((emp) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={emp.employeeId}>
            <Card 
              onClick={() => setSelectedEmployeeId(emp.employeeId)}
              sx={{ 
                cursor: 'pointer', 
                borderRadius: '16px', 
                border: '1px solid #f1f5f9',
                boxShadow: 'none',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 10px 20px rgba(0,0,0,0.03)',
                  borderColor: 'primary.main'
                },
                transition: 'all 0.2s ease-in-out',
                height: '100%'
              }}
            >
              <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', textLocale: 'center' }}>
                <Avatar 
                  sx={{ 
                    width: 64, 
                    height: 64, 
                    bgcolor: 'primary.light', 
                    fontSize: '1.4rem', 
                    fontWeight: 'bold', 
                    mb: 2,
                    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.1)'
                  }}
                >
                  {emp.avatar}
                </Avatar>

                <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', mb: 0.5 }}>
                  {emp.name}
                </Typography>
                
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 2 }}>
                  {emp.dept}
                </Typography>

                <Divider sx={{ width: '100%', my: 1.5 }} />

                <Grid container sx={{ width: '100%', textAlign: 'center' }}>
                  <Grid size={{ xs: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      النقاط الكلية
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      {emp.totalPoints}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 6 }} sx={{ borderRight: '1px solid #f1f5f9' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      المهام المنجزة
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 900, color: '#334155' }}>
                      {emp.completedTasks}
                    </Typography>
                  </Grid>
                </Grid>

                <Button 
                  variant="text" 
                  color="primary" 
                  size="small" 
                  sx={{ mt: 2.5, fontWeight: 800, width: '100%' }}
                >
                  عرض ملف الأداء بالتفصيل
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

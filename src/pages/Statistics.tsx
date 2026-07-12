import { useMemo } from 'react';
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
  Divider,
  Chip,
  useTheme,
  LinearProgress,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import {
  TrendingUp,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  Users,
  Activity,
  Wrench,
  Settings,
  Download,
  Network,
  MousePointerClick,
  Truck,
  HelpCircle,
  Trophy,
  BarChart3,
  Timer
} from 'lucide-react';
import { useApp, Task, Employee } from '../context/AppContext';
import { isToday, isThisWeek, isThisMonth } from '../utils/ranking';

export default function Statistics() {
  const { tasks, employees, activeLiveTasks } = useApp();
  const theme = useTheme();

  // Task type mappings and visual styles
  const taskTypeConfig = {
    'تنصيب': {
      label: 'تنصيب وتركيب',
      color: '#10b981', // Emerald
      bgColor: '#ecfdf5',
      icon: Wrench,
    },
    'صيانة': {
      label: 'صيانة ميدانية',
      color: '#f59e0b', // Amber
      bgColor: '#fffbeb',
      icon: Settings,
    },
    'سحب': {
      label: 'سحب وإلغاء',
      color: '#8b5cf6', // Purple
      bgColor: '#f5f3ff',
      icon: Download,
    },
    'منافذ': {
      label: 'تفعيل منافذ',
      color: '#3b82f6', // Blue
      bgColor: '#eff6ff',
      icon: Network,
    },
    'كلك': {
      label: 'تسليم كلك',
      color: '#06b6d4', // Cyan
      bgColor: '#ecfeff',
      icon: MousePointerClick,
    },
    'دلفري': {
      label: 'توصيل ودلفري',
      color: '#f43f5e', // Rose
      bgColor: '#fff1f2',
      icon: Truck,
    },
    'دعم': {
      label: 'دعم وتنسيق',
      color: '#64748b', // Slate
      bgColor: '#f8fafc',
      icon: HelpCircle,
    }
  };

  // Reusable helper to find the best employee for a given period of tasks
  const getBestEmployeeForTasks = (periodTasks: Task[]) => {
    if (periodTasks.length === 0) return null;
    const pointsMap: Record<string, number> = {};
    
    periodTasks.forEach(t => {
      pointsMap[t.employeeId] = (pointsMap[t.employeeId] || 0) + t.score;
    });

    let bestId = '';
    let maxPoints = -1;
    Object.entries(pointsMap).forEach(([empId, points]) => {
      if (points > maxPoints) {
        maxPoints = points;
        bestId = empId;
      }
    });

    if (!bestId) return null;
    const emp = employees.find(e => e.id === bestId);
    return emp ? { ...emp, points: maxPoints } : null;
  };

  // Helper to format average task duration elegantly
  const formatDuration = (minutes: number) => {
    if (minutes <= 0) return '—';
    if (minutes < 60) {
      return `${Math.round(minutes)} دقيقة`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    if (mins === 0) {
      return `${hours} ${hours === 1 ? 'ساعة' : hours === 2 ? 'ساعتين' : 'ساعات'}`;
    }
    return `${hours} ${hours === 1 ? 'ساعة' : hours === 2 ? 'ساعتين' : 'ساعات'} و ${mins} د`;
  };

  // Memoized dynamic calculations
  const statsData = useMemo(() => {
    // Today
    const todayTasks = tasks.filter(t => isToday(t.date));
    const todayPoints = todayTasks.reduce((sum, t) => sum + t.score, 0);
    const todayBestEmp = getBestEmployeeForTasks(todayTasks);
    const runningTasksCount = activeLiveTasks.length;

    // Weekly
    const weeklyTasks = tasks.filter(t => isThisWeek(t.date));
    const weeklyPoints = weeklyTasks.reduce((sum, t) => sum + t.score, 0);
    const weeklyBestEmp = getBestEmployeeForTasks(weeklyTasks);

    // Monthly
    const monthlyTasks = tasks.filter(t => isThisMonth(t.date));
    const monthlyPoints = monthlyTasks.reduce((sum, t) => sum + t.score, 0);
    const monthlyBestEmp = getBestEmployeeForTasks(monthlyTasks);

    // Task type statistics
    const completedTasksByType = {
      'تنصيب': tasks.filter(t => t.taskType === 'تنصيب').length,
      'صيانة': tasks.filter(t => t.taskType === 'صيانة').length,
      'سحب': tasks.filter(t => t.taskType === 'سحب').length,
      'منافذ': tasks.filter(t => t.taskType === 'منافذ').length,
      'كلك': tasks.filter(t => t.taskType === 'كلك').length,
      'دلفري': tasks.filter(t => t.taskType === 'دلفري').length,
      'دعم': tasks.filter(t => t.taskType === 'دعم').length,
    };

    // Employee specific statistics sorted by points
    const employeeStatsList = employees.map(emp => {
      const empTasks = tasks.filter(t => t.employeeId === emp.id);
      const totalPoints = empTasks.reduce((sum, t) => sum + t.score, 0);
      const completedTasksCount = empTasks.length;

      // Avg duration
      const tasksWithDuration = empTasks.filter(t => typeof t.durationMinutes === 'number');
      const totalDuration = tasksWithDuration.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
      const avgDurationMinutes = tasksWithDuration.length > 0 ? totalDuration / tasksWithDuration.length : 0;

      return {
        ...emp,
        totalPoints,
        completedTasksCount,
        avgDurationMinutes
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name));

    return {
      today: {
        completed: todayTasks.length,
        running: runningTasksCount,
        points: todayPoints,
        bestEmployee: todayBestEmp
      },
      weekly: {
        completed: weeklyTasks.length,
        points: weeklyPoints,
        bestEmployee: weeklyBestEmp
      },
      monthly: {
        completed: monthlyTasks.length,
        points: monthlyPoints,
        bestEmployee: monthlyBestEmp
      },
      taskTypes: completedTasksByType,
      employeesStats: employeeStatsList
    };
  }, [tasks, employees, activeLiveTasks]);

  const totalTasksAllTime = tasks.length || 1; // prevent division by zero

  return (
    <Box sx={{ pb: 6 }}>
      {/* Page Title & Header */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ color: 'primary.main', fontWeight: 900, fontSize: { xs: '1.75rem', md: '2.25rem' } }}
        >
          لوحة الإحصائيات العامة
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          تحليل شامل للأداء الميداني الذكي، ومقارنة تفصيلية لإحصائيات المهام اليومية، الأسبوعية، والشهرية، وتقييم أداء الفنيين.
        </Typography>
      </Box>

      {/* ====================================================================== */}
      {/* PERIODIC STATISTICS (TODAY, WEEKLY, MONTHLY) */}
      {/* ====================================================================== */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        {/* Card 1: Today's Statistics */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              borderRadius: '16px', 
              border: '1px solid #e2e8f0', 
              boxShadow: 'none',
              height: '100%',
              background: 'linear-gradient(to bottom, #ffffff, #fcfdfd)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', bgcolor: 'primary.main' }} />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 850, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Calendar size={18} className="text-blue-600" />
                  إحصائيات اليوم
                </Typography>
                <Chip label="اليوم" size="small" color="primary" variant="outlined" sx={{ fontWeight: 800, borderRadius: '6px' }} />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>المهام المكتملة اليوم:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 900, color: '#0f172a' }}>{statsData.today.completed}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>المهام الجارية حالياً:</Typography>
                  <Chip 
                    label={`${statsData.today.running} جارية`} 
                    size="small" 
                    color={statsData.today.running > 0 ? 'success' : 'default'} 
                    sx={{ fontWeight: 800, borderRadius: '8px' }} 
                  />
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>إجمالي نقاط اليوم:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: 'primary.main' }}>
                    {statsData.today.points} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>نقطة</span>
                  </Typography>
                </Box>

                <Divider sx={{ my: 1 }} />

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 1.5 }}>
                    فني اليوم المتميز:
                  </Typography>
                  {statsData.today.bestEmployee ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1, bgcolor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                      <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.85rem', fontWeight: 'bold' }}>
                        {statsData.today.bestEmployee.avatar}
                      </Avatar>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {statsData.today.bestEmployee.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {statsData.today.bestEmployee.dept}
                        </Typography>
                      </Box>
                      <Chip 
                        icon={<Award size={12} />} 
                        label={`${statsData.today.bestEmployee.points} ن`} 
                        size="small" 
                        color="primary" 
                        sx={{ fontWeight: 800 }} 
                      />
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', color: '#94a3b8', textAlign: 'center', py: 1 }}>
                      لا يوجد مهام مسجلة اليوم
                    </Typography>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 2: Weekly Statistics */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              borderRadius: '16px', 
              border: '1px solid #e2e8f0', 
              boxShadow: 'none',
              height: '100%',
              background: 'linear-gradient(to bottom, #ffffff, #fcfdfd)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', bgcolor: 'secondary.main' }} />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 850, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TrendingUp size={18} className="text-amber-500" />
                  الإحصائيات الأسبوعية
                </Typography>
                <Chip label="آخر 7 أيام" size="small" color="secondary" variant="outlined" sx={{ fontWeight: 800, borderRadius: '6px' }} />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>المهام المكتملة هذا الأسبوع:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 900, color: '#0f172a' }}>{statsData.weekly.completed}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>إجمالي نقاط الأسبوع:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: 'secondary.main' }}>
                    {statsData.weekly.points} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>نقطة</span>
                  </Typography>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 1.5 }}>
                    فني الأسبوع المتميز:
                  </Typography>
                  {statsData.weekly.bestEmployee ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1, bgcolor: '#fffbeb', borderRadius: '12px', border: '1px solid #fde68a' }}>
                      <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36, fontSize: '0.85rem', fontWeight: 'bold' }}>
                        {statsData.weekly.bestEmployee.avatar}
                      </Avatar>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {statsData.weekly.bestEmployee.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {statsData.weekly.bestEmployee.dept}
                        </Typography>
                      </Box>
                      <Chip 
                        icon={<Trophy size={12} />} 
                        label={`${statsData.weekly.bestEmployee.points} ن`} 
                        size="small" 
                        color="secondary" 
                        sx={{ fontWeight: 800 }} 
                      />
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', color: '#94a3b8', textAlign: 'center', py: 1 }}>
                      لا يوجد مهام هذا الأسبوع
                    </Typography>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Card 3: Monthly Statistics */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card 
            sx={{ 
              borderRadius: '16px', 
              border: '1px solid #e2e8f0', 
              boxShadow: 'none',
              height: '100%',
              background: 'linear-gradient(to bottom, #ffffff, #fcfdfd)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', bgcolor: '#8b5cf6' }} />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 850, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BarChart3 size={18} className="text-violet-600" />
                  الإحصائيات الشهرية
                </Typography>
                <Chip label="الشهر الحالي" size="small" sx={{ fontWeight: 800, borderRadius: '6px', color: '#8b5cf6', borderColor: '#c084fc' }} variant="outlined" />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>المهام المكتملة هذا الشهر:</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 900, color: '#0f172a' }}>{statsData.monthly.completed}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>إجمالي نقاط الشهر:</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: '#8b5cf6' }}>
                    {statsData.monthly.points} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>نقطة</span>
                  </Typography>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 1.5 }}>
                    فني الشهر المتميز:
                  </Typography>
                  {statsData.monthly.bestEmployee ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1, bgcolor: '#f5f3ff', borderRadius: '12px', border: '1px solid #ddd6fe' }}>
                      <Avatar sx={{ bgcolor: '#8b5cf6', width: 36, height: 36, fontSize: '0.85rem', fontWeight: 'bold' }}>
                        {statsData.monthly.bestEmployee.avatar}
                      </Avatar>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 800, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                          {statsData.monthly.bestEmployee.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {statsData.monthly.bestEmployee.dept}
                        </Typography>
                      </Box>
                      <Chip 
                        icon={<Award size={12} style={{ color: 'white' }} />} 
                        label={`${statsData.monthly.bestEmployee.points} ن`} 
                        size="small" 
                        sx={{ fontWeight: 800, bgcolor: '#8b5cf6', color: 'white', '& .MuiChip-icon': { color: 'white' } }} 
                      />
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', color: '#94a3b8', textAlign: 'center', py: 1 }}>
                      لا يوجد مهام هذا الشهر
                    </Typography>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ====================================================================== */}
      {/* TASK STATISTICS SECTION */}
      {/* ====================================================================== */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 3, display: 'flex', alignItems: 'center', gap: 1.2, color: '#0f172a' }}>
          <Activity size={22} className="text-blue-600" />
          إحصائيات مهام فئات العمل
        </Typography>

        <Grid container spacing={2.5}>
          {Object.entries(taskTypeConfig).map(([type, config]) => {
            const count = statsData.taskTypes[type as keyof typeof statsData.taskTypes] || 0;
            const percentage = Math.round((count / totalTasksAllTime) * 100);
            const IconComponent = config.icon;

            return (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={type} sx={{ flexGrow: { md: 1 } }}>
                <Paper 
                  sx={{ 
                    p: 2.5, 
                    borderRadius: '16px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: 'none',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '140px'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {config.label}
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 900, color: '#0f172a' }}>
                        {count}
                      </Typography>
                    </Box>
                    <Avatar 
                      sx={{ 
                        bgcolor: config.bgColor, 
                        color: config.color, 
                        width: 44, 
                        height: 44,
                        border: `1px solid ${config.color}20`
                      }}
                    >
                      <IconComponent size={22} />
                    </Avatar>
                  </Box>

                  {/* Dynamic distribution progress bar */}
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>نسبة التوزيع</Typography>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: config.color }}>{percentage}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={percentage} 
                      sx={{ 
                        height: 6, 
                        borderRadius: 3, 
                        bgcolor: '#f1f5f9',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: config.color,
                          borderRadius: 3
                        }
                      }} 
                    />
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* ====================================================================== */}
      {/* EMPLOYEE STATISTICS SECTION */}
      {/* ====================================================================== */}
      <Paper 
        sx={{ 
          p: { xs: 2.5, md: 4 }, 
          borderRadius: '16px', 
          border: '1px solid #e2e8f0', 
          boxShadow: 'none' 
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Users size={24} className="text-blue-600" />
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0f172a' }}>
              إحصائيات الموظفين التفصيلية
            </Typography>
          </Box>
          <Chip 
            label={`إجمالي الكادر: ${employees.length} موظف`} 
            color="primary" 
            sx={{ fontWeight: 800, px: 1, height: '32px', borderRadius: '8px' }} 
          />
        </Box>

        {/* Desktop View Table - Hidden on Mobile */}
        <TableContainer 
          sx={{ 
            display: { xs: 'none', md: 'block' }, 
            border: '1px solid #f1f5f9', 
            borderRadius: '12px' 
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 850, width: '80px', textAlign: 'center' }}>الترتيب</TableCell>
                <TableCell sx={{ fontWeight: 850 }}>الفني / الموظف</TableCell>
                <TableCell sx={{ fontWeight: 850 }}>القسم</TableCell>
                <TableCell sx={{ fontWeight: 850, textAlign: 'center' }}>المهام المكتملة</TableCell>
                <TableCell sx={{ fontWeight: 850, textAlign: 'center' }}>متوسط مدة الإنجاز</TableCell>
                <TableCell sx={{ fontWeight: 850, textAlign: 'center' }}>إجمالي النقاط</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {statsData.employeesStats.map((emp, index) => {
                const isTop3 = index < 3;
                const medalColors = ['#fbbf24', '#cbd5e1', '#b45309']; // Gold, Silver, Bronze

                return (
                  <TableRow key={emp.id} hover>
                    <TableCell sx={{ textAlign: 'center' }}>
                      {isTop3 ? (
                        <Chip 
                          icon={<Trophy size={14} style={{ color: index === 0 ? '#b45309' : '#334155' }} />}
                          label={index + 1} 
                          size="small"
                          sx={{ 
                            fontWeight: 900, 
                            bgcolor: index === 0 ? '#fef3c7' : index === 1 ? '#f1f5f9' : '#ffedd5',
                            color: index === 0 ? '#b55309' : index === 1 ? '#475569' : '#c2410c',
                            border: `1px solid ${medalColors[index]}40`,
                            '& .MuiChip-icon': { color: 'inherit' }
                          }} 
                        />
                      ) : (
                        <Typography sx={{ fontWeight: 700, color: 'text.secondary' }}>{index + 1}</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 800, width: 38, height: 38, fontSize: '0.9rem' }}>
                          {emp.avatar}
                        </Avatar>
                        <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>{emp.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#475569' }}>{emp.dept}</TableCell>
                    <TableCell sx={{ textAlign: 'center', fontWeight: 800, color: '#0f172a' }}>
                      {emp.completedTasksCount}
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center', fontWeight: 600 }}>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                        <Timer size={14} className="text-slate-400" />
                        {formatDuration(emp.avgDurationMinutes)}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Chip 
                        label={`${emp.totalPoints} نقطة`} 
                        color="primary" 
                        variant={index === 0 ? 'filled' : 'outlined'}
                        sx={{ fontWeight: 900, px: 0.5 }} 
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
              {statsData.employeesStats.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">لا توجد بيانات موظفين لعرضها.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Mobile View Card List - Hidden on Desktop */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 2 }}>
          {statsData.employeesStats.map((emp, index) => {
            const isTop3 = index < 3;
            const medalColors = ['#fbbf24', '#cbd5e1', '#b45309'];

            return (
              <Box 
                key={emp.id}
                sx={{ 
                  p: 2, 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  bgcolor: '#f8fafc',
                  position: 'relative'
                }}
              >
                {/* Ranking Ribbon */}
                <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                  {isTop3 ? (
                    <Chip 
                      icon={<Trophy size={12} />}
                      label={`المركز ${index + 1}`} 
                      size="small"
                      sx={{ 
                        fontWeight: 900, 
                        bgcolor: index === 0 ? '#fef3c7' : index === 1 ? '#f1f5f9' : '#ffedd5',
                        color: index === 0 ? '#b55309' : index === 1 ? '#475569' : '#c2410c',
                        border: `1px solid ${medalColors[index]}50`,
                      }} 
                    />
                  ) : (
                    <Chip 
                      label={`#${index + 1}`} 
                      size="small" 
                      sx={{ fontWeight: 800, bgcolor: '#e2e8f0', color: '#475569' }} 
                    />
                  )}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 800, width: 44, height: 44 }}>
                    {emp.avatar}
                  </Avatar>
                  <Box sx={{ pr: 1 }}>
                    <Typography sx={{ fontWeight: 900, color: '#0f172a', fontSize: '1rem' }}>{emp.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>{emp.dept}</Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

                <Grid container spacing={2}>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>المهام</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a' }}>{emp.completedTasksCount} مهام</Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>النقاط</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 900, color: 'primary.main' }}>{emp.totalPoints} ن</Typography>
                  </Grid>
                  <Grid size={{ xs: 4 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>متوسط الوقت</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', display: 'block' }}>
                      {formatDuration(emp.avgDurationMinutes)}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
}

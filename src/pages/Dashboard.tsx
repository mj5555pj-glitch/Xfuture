import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  FormHelperText,
  Snackbar,
  Alert,
  Divider,
  Avatar,
  Chip
} from '@mui/material';
import { 
  Play, 
  Plus, 
  TrendingUp, 
  Trophy, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Zap,
  Award,
  Info,
  XCircle,
  History,
  Pause
} from 'lucide-react';
import { useApp, TaskType, ActiveLiveTask } from '../context/AppContext';
import { computeEmployeeStats, getTodayDateString } from '../utils/ranking';

export default function Dashboard() {
  const { 
    tasks, 
    employees, 
    addTask, 
    activeLiveTasks, 
    startLiveTask, 
    pauseLiveTask, 
    resumeLiveTask, 
    finishLiveTask, 
    cancelLiveTask,
    setActiveView, 
    setSelectedEmployeeId 
  } = useApp();
  
  // Tick state to force re-renders every second for active stopwatches
  const [tick, setTick] = useState<number>(0);

  // Add Live Task Form states
  const [liveEmpId, setLiveEmpId] = useState<string>('');
  const [liveTaskType, setLiveTaskType] = useState<TaskType | ''>('');
  const [liveFormErrors, setLiveFormErrors] = useState<Record<string, string>>({});

  // Previous Task Dialog state
  const [openPrevDialog, setOpenPrevDialog] = useState(false);
  
  // Previous Task Form states
  const [prevEmpId, setPrevEmpId] = useState<string>('');
  const [prevTaskType, setPrevTaskType] = useState<TaskType | ''>('');
  const [prevTaskDate, setPrevTaskDate] = useState<string>(getTodayDateString());
  const [prevStartTime, setPrevStartTime] = useState<string>('08:00');
  const [prevEndTime, setPrevEndTime] = useState<string>('10:00');
  const [prevFormErrors, setPrevFormErrors] = useState<Record<string, string>>({});
  
  // Snackbar/Notification state
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'info' });

  // Update live timer stopwatch tick
  useEffect(() => {
    if (activeLiveTasks.length === 0) {
      return;
    }

    const timerInterval = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [activeLiveTasks]);

  // Helper to format/get timer values
  const getTaskTimerValues = (task: ActiveLiveTask) => {
    const now = Date.now();
    
    // Calculate Active Work Time (ms)
    let workMs = task.accumulatedWorkMs;
    if (task.status === 'Running') {
      workMs += now - task.currentWorkSegmentStart;
    }
    
    // Calculate Total Pause Time (ms)
    let pauseMs = task.accumulatedPauseMs;
    if (task.status === 'Paused' && task.currentPauseSegmentStart) {
      pauseMs += now - task.currentPauseSegmentStart;
    }
    
    const formatTime = (totalMs: number) => {
      const totalSecs = Math.floor(totalMs / 1000);
      const hrs = Math.floor(totalSecs / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;
      
      const hrsStr = String(hrs).padStart(2, '0');
      const minsStr = String(mins).padStart(2, '0');
      const secsStr = String(secs).padStart(2, '0');
      return `${hrsStr}:${minsStr}:${secsStr}`;
    };
    
    return {
      workTime: formatTime(workMs),
      pauseTime: formatTime(pauseMs)
    };
  };

  // Handle Start New Live Task
  const handleStartLiveTask = () => {
    const errors: Record<string, string> = {};
    if (!liveEmpId) {
      errors.employee = 'الرجاء اختيار الموظف المسؤول أولاً';
    }
    if (!liveTaskType) {
      errors.taskType = 'الرجاء اختيار نوع المهمة أولاً';
    }

    if (Object.keys(errors).length > 0) {
      setLiveFormErrors(errors);
      return;
    }

    // Check if employee already has an active task running
    const isAlreadyWorking = activeLiveTasks.some(t => t.employeeId === liveEmpId);
    if (isAlreadyWorking) {
      setToast({
        open: true,
        message: '⚠️ هذا الموظف لديه مهمة نشطة جارية بالفعل حالياً!',
        severity: 'error'
      });
      return;
    }

    startLiveTask(liveEmpId, liveTaskType as TaskType);
    
    // Clear form inputs
    setLiveEmpId('');
    setLiveTaskType('');
    setLiveFormErrors({});

    setToast({
      open: true,
      message: '🟢 تم بدء المهمة بنجاح وبدأ احتساب الوقت المستغرق الآن!',
      severity: 'success'
    });
  };

  // Live Task Actions
  const handlePauseLiveTask = (id: string) => {
    pauseLiveTask(id);
    setToast({
      open: true,
      message: '⏸️ تم إيقاف مؤقت للمهمة وتفعيل عداد التوقف بنجاح.',
      severity: 'info'
    });
  };

  const handleResumeLiveTask = (id: string) => {
    resumeLiveTask(id);
    setToast({
      open: true,
      message: '▶️ تم استئناف العمل ومتابعة عداد وقت العمل الفعلي.',
      severity: 'success'
    });
  };

  const handleFinishLiveTask = (id: string) => {
    finishLiveTask(id);
    setToast({
      open: true,
      message: '✅ تم إنهاء المهمة وحساب المدة الفعلية وإضافة النقاط بنجاح!',
      severity: 'success'
    });
  };

  const handleCancelLiveTask = (id: string) => {
    cancelLiveTask(id);
    setToast({
      open: true,
      message: 'ℹ️ تم إلغاء المهمة وحذف التوقيتات بنجاح.',
      severity: 'info'
    });
  };

  // Handle Open Previous Task Dialog
  const handleOpenPrevDialog = () => {
    setPrevEmpId('');
    setPrevTaskType('');
    setPrevTaskDate(getTodayDateString());
    setPrevStartTime('08:00');
    setPrevEndTime('10:00');
    setPrevFormErrors({});
    setOpenPrevDialog(true);
  };

  // Handle Save Previous Task
  const handleSavePrevTask = () => {
    const errors: Record<string, string> = {};
    if (!prevEmpId) {
      errors.employee = 'الرجاء تحديد الموظف المسؤول';
    }
    if (!prevTaskType) {
      errors.taskType = 'الرجاء تحديد نوع المهمة';
    }
    if (!prevTaskDate) {
      errors.taskDate = 'الرجاء اختيار تاريخ المهمة';
    }
    if (!prevStartTime) {
      errors.startTime = 'الرجاء إدخال وقت البدء';
    }
    if (!prevEndTime) {
      errors.endTime = 'الرجاء إدخال وقت الانتهاء';
    }

    if (prevStartTime && prevEndTime) {
      const [sh, sm] = prevStartTime.split(':').map(Number);
      const [eh, em] = prevEndTime.split(':').map(Number);
      const startTotal = sh * 60 + sm;
      const endTotal = eh * 60 + em;
      
      if (startTotal === endTotal) {
        errors.endTime = 'وقت البدء ووقت الانتهاء متطابقان';
      }
    }

    if (Object.keys(errors).length > 0) {
      setPrevFormErrors(errors);
      return;
    }

    const emp = employees.find(e => e.id === prevEmpId);
    if (!emp) return;

    // Add previous task
    addTask({
      employeeId: emp.id,
      employeeName: emp.name,
      taskType: prevTaskType as TaskType,
      date: prevTaskDate,
      startTime: prevStartTime,
      endTime: prevEndTime,
      priority: 'عادية',
      status: 'مكتملة',
      score: 0
    });

    setToast({
      open: true,
      message: '🔵 تم حفظ المهمة السابقة بنجاح وتحديث لوحة الصدارة والتقارير!',
      severity: 'success'
    });

    setOpenPrevDialog(false);
  };

  // Compute stats and totals
  const stats = computeEmployeeStats(tasks, employees);
  const totalTasks = tasks.length;
  const totalPoints = tasks.reduce((sum, t) => sum + t.score, 0);
  const topPerformer = [...stats].sort((a, b) => b.totalPoints - a.totalPoints)[0];

  const handleViewProfile = (id: string) => {
    setSelectedEmployeeId(id);
    setActiveView('employees');
  };

  return (
    <Box sx={{ pb: 6, direction: 'rtl' }}>
      {/* Header section */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 900 }}>
            منصة FutureX لإسناد المهام وقياس الأداء
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            تكليف الموظفين الميدانيين والمكتبيين، ومتابعة الإنتاجية المباشرة واحتساب التقييم بدقة.
          </Typography>
        </Box>
        <Chip 
          label={`تاريخ اليوم: ${getTodayDateString()}`} 
          color="primary" 
          variant="outlined" 
          sx={{ fontWeight: 'bold', fontSize: '0.9rem', borderRadius: '8px' }} 
        />
      </Box>

      {/* Stats Cards Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ border: '1px solid #e2e8f0', boxShadow: 'none', borderRadius: '16px' }}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#eff6ff', color: 'primary.main', display: 'flex' }}>
                <CheckCircle2 size={26} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5 }}>
                  إجمالي المهام المنجزة
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.primary' }}>
                  {totalTasks} مهمة
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card sx={{ border: '1px solid #e2e8f0', boxShadow: 'none', borderRadius: '16px' }}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#fffbeb', color: '#b45309', display: 'flex' }}>
                <Zap size={26} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5 }}>
                  مجموع نقاط الموظفين
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.primary' }}>
                  {totalPoints.toLocaleString()} نقطة
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ border: '1px solid #e2e8f0', boxShadow: 'none', borderRadius: '16px' }}>
            <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ p: 2, borderRadius: '12px', bgcolor: '#f0fdf4', color: '#15803d', display: 'flex' }}>
                <Trophy size={26} />
              </Box>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5 }}>
                  فارس التقييم المتصدر
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {topPerformer ? topPerformer.name : 'لا يوجد'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Task Controller Panel */}
      <Paper sx={{ p: 4, mb: 5, borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: 'none' }}>
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#1e293b' }}>
          <Clock size={22} className="text-blue-600" />
          لوحة التحكم وإسناد التقييمات
        </Typography>

        <Grid container spacing={4}>
          {/* Section 1: Start Live Task */}
          <Grid size={{ xs: 12, md: 8 }} sx={{ borderLeft: { md: '1px solid #e2e8f0' }, pl: { md: 4 } }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, color: '#334155' }}>
              🟢 إطلاق مهمة حية ومباشرة (Live Stopwatch)
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Grid container spacing={2}>
                {/* Select Employee */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth error={!!liveFormErrors.employee}>
                    <InputLabel id="live-employee-label" sx={{ fontWeight: 700 }}>الموظف الميداني (مطلوب)</InputLabel>
                    <Select
                      labelId="live-employee-label"
                      value={liveEmpId}
                      label="الموظف الميداني (مطلوب)"
                      onChange={(e) => {
                        setLiveEmpId(e.target.value);
                        if (liveFormErrors.employee) setLiveFormErrors(prev => ({ ...prev, employee: '' }));
                      }}
                      sx={{ borderRadius: '12px' }}
                    >
                      {employees.map((emp) => (
                        <MenuItem key={emp.id} value={emp.id}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem', bgcolor: 'primary.light' }}>{emp.avatar}</Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{emp.name}</Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>{liveFormErrors.employee || 'يرجى اختيار الموظف المسؤول يدوياً'}</FormHelperText>
                  </FormControl>
                </Grid>

                {/* Select Task Type */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth error={!!liveFormErrors.taskType}>
                    <InputLabel id="live-tasktype-label" sx={{ fontWeight: 700 }}>نوع المهمة (مطلوب)</InputLabel>
                    <Select
                      labelId="live-tasktype-label"
                      value={liveTaskType}
                      label="نوع المهمة (مطلوب)"
                      onChange={(e) => {
                        setLiveTaskType(e.target.value as TaskType);
                        if (liveFormErrors.taskType) setLiveFormErrors(prev => ({ ...prev, taskType: '' }));
                      }}
                      sx={{ borderRadius: '12px' }}
                    >
                      <MenuItem value="تنصيب">تنصيب (Installation)</MenuItem>
                      <MenuItem value="صيانة">صيانة (Maintenance)</MenuItem>
                      <MenuItem value="سحب">سحب (Withdrawal)</MenuItem>
                      <MenuItem value="منافذ">منافذ (Ports)</MenuItem>
                      <MenuItem value="كلك">كلك (Click)</MenuItem>
                      <MenuItem value="دلفري">دلفري (Delivery)</MenuItem>
                      <MenuItem value="دعم">دعم (Support)</MenuItem>
                    </Select>
                    <FormHelperText>{liveFormErrors.taskType || 'يرجى تحديد نوع العمل المنجز'}</FormHelperText>
                  </FormControl>
                </Grid>
              </Grid>

              <Button 
                variant="contained" 
                color="success"
                onClick={handleStartLiveTask}
                startIcon={<Play size={18} />}
                sx={{ 
                  bgcolor: '#16a34a', 
                  color: 'white', 
                  fontWeight: 900, 
                  py: 1.5, 
                  borderRadius: '12px',
                  '&:hover': { bgcolor: '#15803d' },
                  alignSelf: 'flex-start',
                  px: 4
                }}
              >
                البدء بمهمة جديدة الآن 🟢
              </Button>
            </Box>
          </Grid>

          {/* Section 2: Add Previous Task */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', pr: { md: 2 } }}>
            <Box sx={{ textLocale: 'center', p: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1, color: '#334155' }}>
                🔵 تسجيل عمل منجز سابقاً
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontWeight: 500, lineHeight: 1.6 }}>
                هل قام الموظف بأداء مهمة مسبقة ولم تسجل بالوقت الفعلي؟ أضف تفاصيلها وتوقيتاتها يدوياً وسيتكفل النظام ببرمجة النقاط والتقارير.
              </Typography>
              <Button 
                variant="outlined" 
                color="primary"
                onClick={handleOpenPrevDialog}
                startIcon={<Plus size={18} />}
                fullWidth
                sx={{ 
                  fontWeight: 900, 
                  py: 1.5, 
                  borderRadius: '12px',
                  borderWidth: '2px',
                  '&:hover': { borderWidth: '2px' }
                }}
              >
                إضافة مهمة سابقة 🔵
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Active Tasks Section - "المهام الجارية" */}
      <Box sx={{ mb: 5 }}>
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#0f172a' }}>
          <Clock size={22} className="text-emerald-600 animate-pulse" />
          المهام الجارية
        </Typography>

        {activeLiveTasks.length > 0 ? (
          <Grid container spacing={3}>
            {activeLiveTasks.map((task) => {
              const timers = getTaskTimerValues(task);
              const isPaused = task.status === 'Paused';
              
              return (
                <Grid key={task.id} size={{ xs: 12, md: 6, lg: 4 }}>
                  <Paper 
                    sx={{ 
                      p: 3, 
                      borderRadius: '16px', 
                      background: isPaused 
                        ? 'linear-gradient(135deg, #64748b 0%, #475569 100%)' // Slate for Paused
                        : 'linear-gradient(135deg, #10b981 0%, #059669 100%)', // Emerald for Running
                      color: 'white',
                      boxShadow: isPaused 
                        ? '0 6px 16px rgba(100, 116, 139, 0.15)'
                        : '0 8px 24px rgba(16, 185, 129, 0.2)',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {/* Decorative bg element */}
                    <Box 
                      sx={{ 
                        position: 'absolute', 
                        top: '-20%', 
                        right: '-5%', 
                        width: '120px', 
                        height: '120px', 
                        borderRadius: '50%', 
                        background: 'rgba(255, 255, 255, 0.05)',
                        pointerEvents: 'none'
                      }} 
                    />

                    {/* Header: Status with specific request badge */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box 
                          sx={{ 
                            width: 10, 
                            height: 10, 
                            bgcolor: isPaused ? '#f59e0b' : '#34d399', 
                            borderRadius: '50%', 
                            animation: isPaused ? 'none' : 'pulse 1.5s infinite',
                            '@keyframes pulse': {
                              '0%': { transform: 'scale(0.9)', opacity: 0.6 },
                              '50%': { transform: 'scale(1.2)', opacity: 1 },
                              '100%': { transform: 'scale(0.9)', opacity: 0.6 }
                            }
                          }} 
                        />
                        <Chip 
                          label={isPaused ? '🟡 Paused' : '🟢 Running'} 
                          size="small" 
                          sx={{ 
                            bgcolor: 'rgba(255, 255, 255, 0.25)', 
                            color: 'white', 
                            fontWeight: 'bold',
                            fontSize: '0.75rem'
                          }} 
                        />
                      </Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 700 }}>
                        وقت البدء: {task.startTime}
                      </Typography>
                    </Box>

                    {/* Card Content: Employee and Task Type */}
                    <Typography variant="h6" sx={{ fontWeight: 900, mb: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      اسم الموظف: {task.employeeName}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>
                        نوع العمل:
                      </Typography>
                      <Chip 
                        label={task.taskType} 
                        size="small" 
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.25)', color: 'white', fontWeight: 'bold' }} 
                      />
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)', my: 2 }} />

                    {/* Timer values display */}
                    <Grid container spacing={2} sx={{ mb: 2.5 }}>
                      <Grid size={{ xs: 12 }}>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', fontWeight: 700, display: 'block', mb: 0.5 }}>
                          ⏱️ عداد وقت العمل (Live Work Timer)
                        </Typography>
                        <Typography variant="h4" className="font-mono" sx={{ fontWeight: 900, color: '#ffffff', letterSpacing: '1px' }}>
                          {timers.workTime}
                        </Typography>
                      </Grid>
                    </Grid>

                    {/* Action Buttons Row */}
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {isPaused ? (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleResumeLiveTask(task.id)}
                            sx={{
                              bgcolor: 'white',
                              color: '#475569',
                              fontWeight: 800,
                              borderRadius: '8px',
                              px: 1.5,
                              '&:hover': { bgcolor: '#f1f5f9' }
                            }}
                          >
                            ▶ Resume
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handlePauseLiveTask(task.id)}
                            sx={{
                              bgcolor: 'rgba(255, 255, 255, 0.2)',
                              color: 'white',
                              fontWeight: 800,
                              borderRadius: '8px',
                              px: 1.5,
                              '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
                            }}
                          >
                            ⏸ Pause
                          </Button>
                        )}

                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleFinishLiveTask(task.id)}
                          sx={{
                            bgcolor: '#f59e0b',
                            color: 'white',
                            fontWeight: 800,
                            borderRadius: '8px',
                            px: 1.5,
                            '&:hover': { bgcolor: '#d97706' }
                          }}
                        >
                          ✅ Finish
                        </Button>
                      </Box>

                      <Button
                        variant="text"
                        size="small"
                        onClick={() => handleCancelLiveTask(task.id)}
                        sx={{ 
                          color: '#fca5a5', 
                          fontWeight: 700, 
                          minWidth: 'auto',
                          px: 1,
                          '&:hover': { bgcolor: 'rgba(254,226,226,0.1)' } 
                        }}
                      >
                        🗑 Delete Task
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Paper sx={{ py: 6, textAlign: 'center', border: '1px dashed #cbd5e1', borderRadius: '16px', bgcolor: 'transparent', boxShadow: 'none' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              لا توجد مهام جارية حالياً (No active tasks currently).
            </Typography>
          </Paper>
        )}
      </Box>

      {/* Main Grid: Latest Tasks & Top Performers */}
      <Grid container spacing={4}>
        {/* Latest Registered Tasks List */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 3, borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'none' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <History size={20} className="text-blue-600" />
                سجل التقييمات والمهام المنجزة
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {tasks.slice(0, 5).map((task) => (
                <Box 
                  key={task.id}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    p: 2, 
                    borderRadius: '12px', 
                    bgcolor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    flexWrap: { xs: 'wrap', sm: 'nowrap' },
                    gap: 2
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.light', color: 'white', fontWeight: 'bold' }}>
                      {task.employeeName.substring(0, 2)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a' }}>
                        {task.employeeName}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <Chip label={task.taskType} size="small" variant="outlined" sx={{ fontWeight: 700, height: 20, fontSize: '0.7rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {task.date} | {task.startTime} - {task.endTime}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: { xs: '100%', sm: 'auto' }, justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        المدة المستغرقة: {task.durationText || 'غير محددة'}
                      </Typography>
                    </Box>
                    <Chip 
                      label={`+${task.score} نقطة`} 
                      color="success" 
                      size="small" 
                      sx={{ fontWeight: 800, px: 0.5 }} 
                    />
                  </Box>
                </Box>
              ))}
              
              {tasks.length === 0 && (
                <Box sx={{ py: 6, textLocale: 'center', color: 'text.secondary' }}>
                  <Typography variant="body2" align="center">
                    لا يوجد مهام مسجلة حتى الآن. ابدأ بتكليف الموظفين أو إضافة مهمة سابقة من اللوحة أعلاه.
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Dynamic Leaderboard Standings */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 3, borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'none', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Award size={20} className="text-yellow-500 fill-yellow-500" />
                ترتيب التميز والإنتاجية الحالي
              </Typography>
              <Button 
                variant="text" 
                size="small" 
                onClick={() => setActiveView('leaderboard')}
                sx={{ fontWeight: 800 }}
              >
                عرض لوحة الصدارة كاملة
              </Button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {[...stats].sort((a, b) => b.totalPoints - a.totalPoints).slice(0, 5).map((item, idx) => (
                <Box 
                  key={item.employeeId}
                  onClick={() => handleViewProfile(item.employeeId)}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    p: 1.5,
                    borderRadius: '10px',
                    '&:hover': { bgcolor: '#f1f5f9', cursor: 'pointer' },
                    transition: 'background-color 0.2s'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.secondary', width: 20 }}>
                      #{idx + 1}
                    </Typography>
                    <Avatar sx={{ width: 36, height: 36, bgcolor: idx === 0 ? '#f59e0b' : 'primary.light', color: 'white', fontWeight: 'bold', fontSize: '0.8rem' }}>
                      {item.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#0f172a' }}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.completedTasks} مهمة مكتملة
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      {item.totalPoints} نقطة
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Add Previous Task Dialog */}
      <Dialog 
        open={openPrevDialog} 
        onClose={() => setOpenPrevDialog(false)}
        maxWidth="sm"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '20px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 900, fontSize: '1.25rem', pb: 1, textLocale: 'right' }}>
          🔵 تسجيل مهمة منجزة سابقاً يدوياً
        </DialogTitle>
        
        <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            سجل توقيتات الموظف السابقة بدقة، وسيقوم النظام تلقائياً باحتساب المدة الفاصلة وضرب معامل تقييم النقاط المعتمد.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {/* Required Field: Employee */}
            <FormControl fullWidth error={!!prevFormErrors.employee}>
              <InputLabel id="prev-employee-label" sx={{ fontWeight: 700 }}>الموظف المسؤول (مطلوب)</InputLabel>
              <Select
                labelId="prev-employee-label"
                value={prevEmpId}
                label="الموظف المسؤول (مطلوب)"
                onChange={(e) => {
                  setPrevEmpId(e.target.value);
                  if (prevFormErrors.employee) setPrevFormErrors(prev => ({ ...prev, employee: '' }));
                }}
                sx={{ borderRadius: '12px' }}
              >
                {employees.map((emp) => (
                  <MenuItem key={emp.id} value={emp.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', bgcolor: 'primary.light' }}>{emp.avatar}</Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{emp.name} — {emp.dept}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>{prevFormErrors.employee || 'الرجاء اختيار الموظف المسؤول يدوياً'}</FormHelperText>
            </FormControl>

            {/* Required Field: Task Type */}
            <FormControl fullWidth error={!!prevFormErrors.taskType}>
              <InputLabel id="prev-tasktype-label" sx={{ fontWeight: 700 }}>نوع المهمة (مطلوب)</InputLabel>
              <Select
                labelId="prev-tasktype-label"
                value={prevTaskType}
                label="نوع المهمة (مطلوب)"
                onChange={(e) => {
                  setPrevTaskType(e.target.value as TaskType);
                  if (prevFormErrors.taskType) setPrevFormErrors(prev => ({ ...prev, taskType: '' }));
                }}
                sx={{ borderRadius: '12px' }}
              >
                <MenuItem value="تنصيب">تنصيب (Installation)</MenuItem>
                <MenuItem value="صيانة">صيانة (Maintenance)</MenuItem>
                <MenuItem value="سحب">سحب (Withdrawal)</MenuItem>
                <MenuItem value="منافذ">منافذ (Ports)</MenuItem>
                <MenuItem value="كلك">كلك (Click)</MenuItem>
                <MenuItem value="دلفري">دلفري (Delivery)</MenuItem>
                <MenuItem value="دعم">دعم (Support)</MenuItem>
              </Select>
              <FormHelperText>{prevFormErrors.taskType || 'اختر نوع النشاط المنجز'}</FormHelperText>
            </FormControl>

            {/* Required Field: Task Date */}
            <TextField
              label="تاريخ المهمة (مطلوب)"
              type="date"
              variant="outlined"
              fullWidth
              value={prevTaskDate}
              onChange={(e) => {
                setPrevTaskDate(e.target.value);
                if (prevFormErrors.taskDate) setPrevFormErrors(prev => ({ ...prev, taskDate: '' }));
              }}
              error={!!prevFormErrors.taskDate}
              helperText={prevFormErrors.taskDate || 'أدخل تاريخ أداء المهمة'}
              slotProps={{
                inputLabel: { shrink: true }
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />

            {/* Start and End Times */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="وقت البدء (مطلوب)"
                  type="time"
                  variant="outlined"
                  fullWidth
                  value={prevStartTime}
                  onChange={(e) => {
                    setPrevStartTime(e.target.value);
                    if (prevFormErrors.startTime) setPrevFormErrors(prev => ({ ...prev, startTime: '' }));
                  }}
                  error={!!prevFormErrors.startTime}
                  helperText={prevFormErrors.startTime || 'أدخل توقيت بدء العمل'}
                  slotProps={{
                    inputLabel: { shrink: true }
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  label="وقت الانتهاء (مطلوب)"
                  type="time"
                  variant="outlined"
                  fullWidth
                  value={prevEndTime}
                  onChange={(e) => {
                    setPrevEndTime(e.target.value);
                    if (prevFormErrors.endTime) setPrevFormErrors(prev => ({ ...prev, endTime: '' }));
                  }}
                  error={!!prevFormErrors.endTime}
                  helperText={prevFormErrors.endTime || 'أدخل توقيت إنهاء العمل'}
                  slotProps={{
                    inputLabel: { shrink: true }
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                />
              </Grid>
            </Grid>

            {/* Info Legend Card on calculation */}
            <Box 
              sx={{ 
                p: 2, 
                bgcolor: '#f8fafc', 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0', 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: 1.5 
              }}
            >
              <Info size={18} className="text-blue-500 mt-0.5" />
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary', display: 'block', mb: 0.5 }}>
                  ملاحظة هامة:
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4 }}>
                  • سيقوم النظام بحساب الفارق الزمني بالدقائق وتطبيق المعامل المضاعف المخصص لنوع العمل المختار تلقائياً فور الحفظ.
                </Typography>
              </Box>
            </Box>

          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, display: 'flex', justifyContent: 'flex-start', gap: 1.5 }}>
          <Button 
            onClick={handleSavePrevTask} 
            variant="contained" 
            color="primary" 
            sx={{ borderRadius: '10px', fontWeight: 800, px: 4, py: 1.2 }}
          >
            حفظ المهمة واحتساب النقاط
          </Button>
          <Button 
            onClick={() => setOpenPrevDialog(false)} 
            variant="outlined" 
            color="inherit" 
            sx={{ borderRadius: '10px', fontWeight: 700, px: 3, py: 1.2 }}
          >
            إلغاء
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar alerts */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={() => setToast({ ...toast, open: false })} 
          severity={toast.severity} 
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 700 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

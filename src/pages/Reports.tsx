import { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  Divider, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Snackbar,
  Alert,
  Avatar
} from '@mui/material';
import { 
  FileSpreadsheet, 
  Calendar, 
  Users, 
  CheckCircle2, 
  TrendingUp, 
  Sparkles,
  Award,
  Clock,
  Briefcase
} from 'lucide-react';
import { useApp, Task, Employee } from '../context/AppContext';
import { computeEmployeeStats, isToday, isThisWeek, isThisMonth } from '../utils/ranking';

type ReportPeriod = 'daily' | 'weekly' | 'monthly';

export default function Reports() {
  const { tasks, employees } = useApp();
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [toastOpen, setToastOpen] = useState(false);

  const handlePeriodChange = (
    event: React.MouseEvent<HTMLElement>,
    newPeriod: ReportPeriod | null,
  ) => {
    if (newPeriod !== null) {
      setPeriod(newPeriod);
    }
  };

  // Filter tasks based on selected period
  const periodTasks = tasks.filter(task => {
    if (period === 'daily') return isToday(task.date);
    if (period === 'weekly') return isThisWeek(task.date);
    return isThisMonth(task.date); // 'monthly'
  });

  // Calculate dynamic stats for preview based on period tasks
  const stats = computeEmployeeStats(tasks, employees);

  // Group tasks by employee for the selected period
  const reportData = employees.map(emp => {
    const empTasks = periodTasks.filter(t => t.employeeId === emp.id);
    const totalPoints = empTasks.reduce((sum, t) => sum + t.score, 0);
    const completedTasks = empTasks.length;

    return {
      employeeName: emp.name,
      employeeDept: emp.dept,
      employeeAvatar: emp.avatar,
      totalPoints,
      completedTasks,
      tasks: empTasks
    };
  }).filter(data => data.completedTasks > 0); // Only show active employees in current report preview

  const getPeriodLabelArabic = () => {
    if (period === 'daily') return 'اليومي';
    if (period === 'weekly') return 'الأسبوعي';
    return 'الشهري';
  };

  // HTML Excel Export Function - High Fidelity Styling & Structuring
  const handleExportToExcel = () => {
    const reportTitle = `تقرير الأداء والإنتاجية ${getPeriodLabelArabic()} — FutureX`;
    const dateStr = new Date().toISOString().split('T')[0];
    
    // Group all tasks by employee for the selected period (even those with 0 tasks, so we have a full overview)
    const exportGroups = employees.map(emp => {
      const empTasks = periodTasks.filter(t => t.employeeId === emp.id);
      const totalPoints = empTasks.reduce((sum, t) => sum + t.score, 0);
      const completedTasks = empTasks.length;

      return {
        name: emp.name,
        dept: emp.dept,
        totalPoints,
        completedTasks,
        tasks: empTasks
      };
    });

    let excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
      <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; }
        .title-row { font-size: 16pt; font-weight: bold; background-color: #2563eb; color: #ffffff; text-align: center; height: 40px; }
        .meta-row { font-size: 11pt; font-weight: bold; background-color: #f8fafc; color: #475569; text-align: right; }
        .emp-section-header { font-size: 13pt; font-weight: bold; background-color: #0f172a; color: #ffffff; padding: 10px; }
        .emp-stat-label { background-color: #f1f5f9; font-weight: bold; color: #334155; }
        .emp-stat-value { font-weight: bold; color: #2563eb; }
        .table-header { background-color: #cbd5e1; font-weight: bold; color: #0f172a; text-align: center; }
        td, th { border: 1px solid #94a3b8; padding: 8px; text-align: right; }
        .task-row:nth-child(even) { background-color: #f8fafc; }
        .priority-urgent { color: #dc2626; font-weight: bold; }
        .score-cell { color: #16a34a; font-weight: bold; }
      </style>
      </head>
      <body>
        <table>
          <tr><td colspan="6" class="title-row">${reportTitle}</td></tr>
          <tr><td colspan="6" class="meta-row">تاريخ توليد التقرير: ${dateStr} | نظام FutureX الذكي</td></tr>
          <tr><td colspan="6"></td></tr>
    `;

    exportGroups.forEach(group => {
      // Employee Header Card
      excelHtml += `
        <tr><td colspan="6" class="emp-section-header">👤 الموظف: ${group.name} (${group.dept})</td></tr>
        <tr>
          <td colspan="2" class="emp-stat-label">إجمالي النقاط المستحقة:</td>
          <td class="emp-stat-value">${group.totalPoints} نقطة</td>
          <td colspan="2" class="emp-stat-label">المهام المكتملة في التقرير:</td>
          <td class="emp-stat-value">${group.completedTasks} مهمة</td>
        </tr>
      `;

      if (group.tasks.length > 0) {
        // Table headers for completed tasks
        excelHtml += `
          <tr class="table-header">
            <th style="width: 100px;">التاريخ</th>
            <th style="width: 120px;">نوع المهمة</th>
            <th style="width: 120px;">وقت البدء</th>
            <th style="width: 120px;">وقت الانتهاء</th>
            <th style="width: 150px;">مدة العمل الفعلي</th>
            <th style="width: 150px;">مدة التوقف</th>
            <th style="width: 100px;">النقاط</th>
          </tr>
        `;

        group.tasks.forEach(task => {
          excelHtml += `
            <tr class="task-row">
              <td>${task.date}</td>
              <td>${task.taskType}</td>
              <td>${task.startTime || '—'}</td>
              <td>${task.endTime || '—'}</td>
              <td>${task.durationText || '—'}</td>
              <td>${task.pauseDurationText || 'بدون توقف'}</td>
              <td class="score-cell">+${task.score}</td>
            </tr>
          `;
        });
      } else {
        excelHtml += `
          <tr><td colspan="7" style="text-align: center; color: #64748b; font-style: italic;">لا توجد أي مهام منجزة لهذا الموظف خلال الفترة المحددة.</td></tr>
        `;
      }

      // Empty rows spacing between employee sections
      excelHtml += `
        <tr><td colspan="6"></td></tr>
        <tr><td colspan="6"></td></tr>
      `;
    });

    excelHtml += `
        </table>
      </body>
      </html>
    `;

    // Download Blob Setup with Arabic Support BOM
    const blob = new Blob(['\ufeff' + excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FutureX_Report_${period}_${dateStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastOpen(true);
  };

  return (
    <Box sx={{ p: { xs: 0.5, sm: 2, md: 3 }, pb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'stretch', mb: { xs: 3, md: 4 }, flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 900, fontSize: { xs: '1.75rem', sm: '2.25rem' } }}>
            تقارير الأداء المتقدمة
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            أنشئ التقارير الدورية (اليومية، الأسبوعية، والشهرية) وصدّرها إلى ملفات Excel المهيأة والجاهزة للاستعمال الإداري والمالي.
          </Typography>
        </Box>
        
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<FileSpreadsheet size={18} />}
          onClick={handleExportToExcel}
          sx={{ borderRadius: '10px', fontWeight: 800, px: 3, py: 1.2, alignSelf: { xs: 'stretch', md: 'center' } }}
        >
          تصدير التقرير كـ Excel
        </Button>
      </Box>

      {/* Control Selector bar */}
      <Paper sx={{ p: { xs: 2, sm: 2.5 }, mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, gap: 2, border: '1px solid #f1f5f9', boxShadow: 'none' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Calendar size={20} className="text-blue-600" />
          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#334155' }}>
            اختر نطاق تقرير التقييم:
          </Typography>
        </Box>

        <ToggleButtonGroup
          value={period}
          exclusive
          onChange={handlePeriodChange}
          size="medium"
          sx={{ 
            bgcolor: '#f8fafc', 
            borderRadius: '10px', 
            p: 0.5,
            width: { xs: '100%', sm: 'auto' },
            display: 'flex',
            '& .MuiToggleButton-root': {
              border: 'none',
              borderRadius: '8px',
              fontWeight: 800,
              flex: { xs: 1, sm: 'initial' },
              px: { xs: 1, sm: 3 },
              py: 0.8,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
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
          <ToggleButton value="daily">اليومي</ToggleButton>
          <ToggleButton value="weekly">الأسبوعي</ToggleButton>
          <ToggleButton value="monthly">الشهري</ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* Stats Overview Grid inside Reports */}
      <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 3, md: 5 } }}>
        {[
          { title: 'المهام المستهدفة بالتقرير', value: `${periodTasks.length} مهمة`, desc: 'إجمالي المهام المشمولة', icon: <CheckCircle2 size={24} />, color: 'primary.main', bg: '#eff6ff' },
          { title: 'النقاط المسجلة للفترة', value: `${periodTasks.reduce((sum, t) => sum + t.score, 0)} نقطة`, desc: 'مجموع النقاط المحتسبة', icon: <TrendingUp size={24} />, color: 'success.main', bg: '#f0fdf4' },
          { title: 'الموظفون المشاركون بالعمل', value: `${reportData.length} موظف`, desc: 'عدد الكوادر المنتجة في الفترة', icon: <Users size={24} />, color: 'secondary.main', bg: '#f1f5f9' }
        ].map((item, index) => (
          <Grid size={{ xs: 12, md: 4 }} key={index}>
            <Card sx={{ border: '1px solid #f1f5f9', boxShadow: 'none', borderRadius: '16px' }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{ p: 1.5, borderRadius: '12px', bgcolor: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.icon}
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 700 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, color: 'text.primary', fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    {item.desc}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Live Preview Section */}
      <Typography variant="h6" sx={{ fontWeight: 900, mb: 3, color: '#0f172a' }}>
        👀 معاينة مباشرة لهيكلية تقرير الموظفين
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {reportData.map((group, gIdx) => (
          <Paper 
            key={gIdx} 
            sx={{ 
              p: { xs: 2, sm: 3 }, 
              borderRadius: '16px', 
              border: '1px solid #f1f5f9', 
              boxShadow: 'none',
              bgcolor: 'background.paper'
            }}
          >
            {/* Employee header bar inside preview */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 3, flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.light', color: 'white', fontWeight: 'bold' }}>
                  {group.employeeAvatar}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    {group.employeeName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {group.employeeDept}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={`المهام المنجزة: ${group.completedTasks}`} 
                  color="default" 
                  size="small"
                  sx={{ fontWeight: 700 }} 
                />
                <Chip 
                  label={`مجموع النقاط: ${group.totalPoints} نقطة`} 
                  color="success" 
                  size="small"
                  sx={{ fontWeight: 800 }} 
                />
              </Box>
            </Box>

            <Divider sx={{ mb: 2.5 }} />

            {/* Desktop View Table: Shown only on md up */}
            <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>التاريخ</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>نوع المهمة</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>وقت البدء</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>وقت الانتهاء</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>مدة العمل الفعلي</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>مدة التوقف</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: '#475569' }}>النقاط المحتسبة</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {group.tasks.map((task) => (
                    <TableRow key={task.id} hover>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{task.date}</TableCell>
                      <TableCell align="right">
                        <Chip label={task.taskType} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{task.startTime || '—'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>{task.endTime || '—'}</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main', fontWeight: 600 }}>{task.durationText || '—'}</TableCell>
                      <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 600 }}>{task.pauseDurationText || 'بدون توقف'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800, color: 'success.main' }}>
                        +{task.score} ن
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Mobile View Cards: Shown only on xs/sm screens instead of the wide table */}
            <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 1.5 }}>
              {group.tasks.map((task) => (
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
                    <Chip 
                      label={task.taskType} 
                      size="small" 
                      variant="outlined" 
                      sx={{ fontWeight: 700, fontSize: '0.75rem' }} 
                    />
                  </Box>
                  
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>وقت العمل:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>{task.startTime || '—'} - {task.endTime || '—'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>العمل الفعلي:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main', fontSize: '0.8rem' }}>{task.durationText || '—'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>التوقف:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.8rem' }}>{task.pauseDurationText || 'بدون توقف'}</Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>النقاط:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main', fontSize: '0.8rem' }}>+{task.score} ن</Typography>
                    </Grid>
                  </Grid>
                </Box>
              ))}
            </Box>
          </Paper>
        ))}

        {reportData.length === 0 && (
          <Paper sx={{ py: 8, textAlign: 'center', border: '1px dashed #cbd5e1', borderRadius: '16px', bgcolor: 'transparent', boxShadow: 'none' }}>
            <FileSpreadsheet size={40} className="text-slate-300 mx-auto mb-2" />
            <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
              لا يوجد نشاط مسجل لأي موظف في الفترة الزمنية المختارة ({getPeriodLabelArabic()}).
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              قم بإسناد وحفظ المهام في لوحة التحكم لإظهار تقاريرها المباشرة هنا.
            </Typography>
          </Paper>
        )}
      </Box>

      {/* Snackbar notification for successful download */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setToastOpen(false)} severity="success" sx={{ width: '100%', borderRadius: '10px', fontWeight: 700 }}>
          🚀 تم توليد وتصدير ملف Excel التفاعلي بنجاح!
        </Alert>
      </Snackbar>
    </Box>
  );
}

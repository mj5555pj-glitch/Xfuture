import { useState, useRef } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Grid, 
  TextField, 
  Button, 
  Divider, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Tabs, 
  Tab, 
  Snackbar, 
  Alert, 
  Avatar, 
  InputAdornment, 
  IconButton, 
  Tooltip,
  Card,
  CardContent,
  useTheme
} from '@mui/material';
import { 
  Settings as SettingsIcon, 
  Save, 
  UserPlus, 
  Edit, 
  Trash2, 
  Download, 
  Upload, 
  Shield, 
  Info, 
  Lock, 
  User, 
  Plus, 
  Check, 
  CheckCircle, 
  AlertTriangle,
  Award,
  Clock,
  Briefcase,
  Layers,
  Database,
  HelpCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { 
    user,
    employees,
    tasks,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    scoringConfig,
    updateScoringConfig,
    adminUsername,
    adminPassword,
    updateAdminCredentials,
    restoreBackupData,
    addNotification
  } = useApp();

  const theme = useTheme();

  // Unauthorized screen if not Admin
  if (user?.role !== 'admin') {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Paper sx={{ p: 4, maxWidth: 500, textAlign: 'center', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
          <AlertTriangle size={60} className="text-amber-500 mx-auto mb-3" />
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 2, color: '#0f172a' }}>
            عذراً، لا تمتلك الصلاحية الكافية!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
            هذه الصفحة مخصصة لمدير النظام فقط. لا يمكنك عرض أو تعديل الإعدادات العامة للمنصة بدون تسجيل الدخول بحساب المدير.
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Active Tab
  const [activeTab, setActiveTab] = useState(0);

  // General Notification / Snackbar State
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message: string, severity: 'success' | 'error' | 'info' = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // ==========================================
  // GENERAL SETTINGS (SCORING) LOGIC
  // ==========================================
  const [scoringForm, setScoringForm] = useState({
    // Installation
    instBase: scoringConfig.installation.basePoints,
    instBonus: scoringConfig.installation.bonusPoints,
    instTarget: scoringConfig.installation.targetTime,
    // Maintenance
    maintBase: scoringConfig.maintenance.basePoints,
    maintTarget: scoringConfig.maintenance.targetTime,
    // Collection
    collPoints: scoringConfig.collection.points,
    // Ports
    portsPoints: scoringConfig.ports.points,
    // Click
    clickPoints: scoringConfig.click.points,
    // Delivery
    deliveryPoints: scoringConfig.delivery.points,
    // Support
    supportPoints: scoringConfig.support.points
  });

  const handleScoringChange = (field: string, value: number) => {
    setScoringForm(prev => ({
      ...prev,
      [field]: Math.max(0, isNaN(value) ? 0 : value)
    }));
  };

  const handleSaveScoring = () => {
    updateScoringConfig({
      installation: {
        basePoints: scoringForm.instBase,
        bonusPoints: scoringForm.instBonus,
        targetTime: scoringForm.instTarget
      },
      maintenance: {
        basePoints: scoringForm.maintBase,
        targetTime: scoringForm.maintTarget
      },
      collection: {
        points: scoringForm.collPoints
      },
      ports: {
        points: scoringForm.portsPoints
      },
      click: {
        points: scoringForm.clickPoints
      },
      delivery: {
        points: scoringForm.deliveryPoints
      },
      support: {
        points: scoringForm.supportPoints
      }
    });
    showToast('🚀 تم تحديث معايير نظام النقاط والتقييم بنجاح!', 'success');
  };

  // ==========================================
  // EMPLOYEE MANAGEMENT LOGIC
  // ==========================================
  const [empDialogOpen, setEmpDialogOpen] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [empName, setEmpName] = useState('');
  const [empDept, setEmpDept] = useState('');

  const handleOpenAddEmp = () => {
    setEditingEmpId(null);
    setEmpName('');
    setEmpDept('');
    setEmpDialogOpen(true);
  };

  const handleOpenEditEmp = (emp: { id: string; name: string; dept: string }) => {
    setEditingEmpId(emp.id);
    setEmpName(emp.name);
    setEmpDept(emp.dept);
    setEmpDialogOpen(true);
  };

  const handleSaveEmployee = () => {
    if (!empName.trim() || !empDept.trim()) {
      showToast('يرجى تعبئة جميع حقول الموظف.', 'error');
      return;
    }

    if (editingEmpId) {
      updateEmployee(editingEmpId, empName.trim(), empDept.trim());
      showToast('👤 تم تعديل بيانات الموظف بنجاح!');
    } else {
      addEmployee(empName.trim(), empDept.trim());
      showToast('👥 تم إضافة الموظف الجديد بنجاح!');
    }

    setEmpDialogOpen(false);
  };

  const handleDeleteEmployee = (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من رغبتك في حذف الموظف "${name}" نهائياً من النظام؟`)) {
      deleteEmployee(id);
      showToast(`🗑️ تم حذف الموظف "${name}" بنجاح!`, 'info');
    }
  };

  // ==========================================
  // DATA MANAGEMENT LOGIC (BACKUP)
  // ==========================================
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    try {
      const dataStr = JSON.stringify({
        employees,
        tasks,
        scoringConfig,
        adminUsername,
        adminPassword,
        exportedAt: new Date().toISOString(),
        version: "1.0"
      }, null, 2);
      
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `futurex_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      addNotification(
        'إنشاء نسخة احتياطية',
        'تم إنشاء وتصدير ملف نسخة احتياطية جديدة لبيانات النظام بنجاح!',
        'backup_created'
      );
      
      showToast('💾 تم تصدير ملف النسخة الاحتياطية بنجاح!', 'success');
    } catch (err) {
      showToast('فشل تصدير النسخة الاحتياطية.', 'error');
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.employees || parsed.tasks || parsed.scoringConfig) {
          restoreBackupData(parsed);
          showToast('✅ تم استيراد واستعادة البيانات بالكامل بنجاح!', 'success');
        } else {
          showToast('تنسيق ملف النسخة الاحتياطية غير صالح.', 'error');
        }
      } catch (err) {
        showToast('فشل قراءة ملف النسخة الاحتياطية. يرجى التحقق من الملف.', 'error');
      }
    };
    reader.readAsText(file);
    // Reset file input value to allow uploading same file again
    if (e.target) e.target.value = '';
  };

  // ==========================================
  // SECURITY LOGIC (CREDENTIALS)
  // ==========================================
  const [securityForm, setSecurityForm] = useState({
    username: adminUsername,
    password: adminPassword,
    confirmPassword: adminPassword
  });

  const handleSaveSecurity = () => {
    if (!securityForm.username.trim() || !securityForm.password.trim()) {
      showToast('لا يمكن ترك اسم المستخدم أو كلمة المرور فارغة.', 'error');
      return;
    }
    if (securityForm.password !== securityForm.confirmPassword) {
      showToast('كلمة المرور وتأكيدها غير متطابقين!', 'error');
      return;
    }

    updateAdminCredentials(securityForm.username.trim(), securityForm.password.trim());
    showToast('🔒 تم تغيير بيانات تسجيل دخول المدير بأمان!', 'success');
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* Title Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 900, fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
          إعدادات النظام والتحكم
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          تعديل معايير النقاط، إدارة حسابات الموظفين، إدارة البيانات والنسخ الاحتياطي، وحماية حساب المدير.
        </Typography>
      </Box>

      {/* Tabs Menu */}
      <Paper sx={{ mb: 4, borderRadius: '14px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: 'none' }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
          sx={{
            borderBottom: 1, 
            borderColor: 'divider',
            bgcolor: '#f8fafc',
            '& .MuiTab-root': {
              fontWeight: 800,
              fontSize: '0.95rem',
              py: 2,
              px: { xs: 2, sm: 3 },
              minHeight: '60px'
            }
          }}
        >
          <Tab icon={<Award size={18} style={{ marginBottom: 2 }} />} iconPosition="start" label="نظام النقاط" />
          <Tab icon={<UserPlus size={18} style={{ marginBottom: 2 }} />} iconPosition="start" label="إدارة الموظفين" />
          <Tab icon={<Database size={18} style={{ marginBottom: 2 }} />} iconPosition="start" label="النسخ الاحتياطي" />
          <Tab icon={<Lock size={18} style={{ marginBottom: 2 }} />} iconPosition="start" label="حماية الحساب" />
          <Tab icon={<Info size={18} style={{ marginBottom: 2 }} />} iconPosition="start" label="حول المنصة" />
        </Tabs>
      </Paper>

      {/* ====================================================================== */}
      {/* TAB 0: SCORING SYSTEM GENERAL SETTINGS */}
      {/* ====================================================================== */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Award size={24} className="text-blue-600" />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  تعديل أوزان وتقييم النقاط الذكي
                </Typography>
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
                تعديل وتحديد نقاط المكافأة والأوزان الافتراضية لكل فئة عمل. يرجى إدخال النقاط التي يحصل عليها الفني لكل فئة عند الإنجاز ليعتمد عليها النظام تلقائياً في حساب التقييمات التفاعلية والترتيب العام دون تعديل في الكود.
              </Typography>

              {/* Category: Installation */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Layers size={18} />
                  مهام التنصيب والتركيبات (Installation)
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="النقاط الأساسية"
                      value={scoringForm.instBase}
                      onChange={(e) => handleScoringChange('instBase', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط المكافأة للسرعة"
                      value={scoringForm.instBonus}
                      onChange={(e) => handleScoringChange('instBonus', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="الوقت المستهدف للتركيب"
                      value={scoringForm.instTarget}
                      onChange={(e) => handleScoringChange('instTarget', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">دقيقة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Category: Maintenance */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, color: 'secondary.main', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Clock size={18} />
                  مهام الصيانة الميدانية (Maintenance)
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="النقاط الأساسية"
                      value={scoringForm.maintBase}
                      onChange={(e) => handleScoringChange('maintBase', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="الوقت المستهدف للصيانة"
                      value={scoringForm.maintTarget}
                      onChange={(e) => handleScoringChange('maintTarget', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">دقيقة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Other Flat-Rate Categories */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#475569', display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                  <Briefcase size={18} />
                  الفئات والمهام الأخرى (Flat-Rate Points)
                </Typography>
                
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط مهام السحب (Collection)"
                      value={scoringForm.collPoints}
                      onChange={(e) => handleScoringChange('collPoints', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط مهام المنافذ (Ports)"
                      value={scoringForm.portsPoints}
                      onChange={(e) => handleScoringChange('portsPoints', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط مهام الكلك (Click)"
                      value={scoringForm.clickPoints}
                      onChange={(e) => handleScoringChange('clickPoints', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط مهام الدلفري والتوصيل (Delivery)"
                      value={scoringForm.deliveryPoints}
                      onChange={(e) => handleScoringChange('deliveryPoints', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="نقاط مهام الدعم والتنسيق (Support)"
                      value={scoringForm.supportPoints}
                      onChange={(e) => handleScoringChange('supportPoints', parseInt(e.target.value))}
                      slotProps={{ input: { endAdornment: <InputAdornment position="end">نقطة</InputAdornment> } }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={handleSaveScoring}
                  startIcon={<Save size={18} />}
                  sx={{ borderRadius: '10px', fontWeight: 800, px: 4, py: 1.2 }}
                >
                  حفظ وتطبيق نظام النقاط
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Guidelines Sidebar */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none', height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <HelpCircle size={20} className="text-blue-600" />
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    كيف يعمل حساب النقاط؟
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.7 }}>
                  يعتمد النظام على الأوزان المدخلة في الجانب لحساب رصيد الفنيين بمجرد إنهاء المهام:
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ p: 2, bgcolor: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#166534', mb: 0.5 }}>
                      ⭐ التركيب والتنصيب
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                      يحصل الموظف على النقاط الأساسية كاملة، وإذا أنجز المهمة في زمن عمل فعلي أقل من الوقت المستهدف (Target Time) يتم إضافة نقاط المكافأة (Bonus) تلقائياً لرصيده.
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e40af', mb: 0.5 }}>
                      ⚡ الصيانة والمهام الميدانية
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                      يحصل الفني على النقاط الأساسية المخصصة، ويمنحه النظام مكافأة سرعة إضافية (25 نقطة) في حال إكمال المهمة خلال الوقت المستهدف.
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#334155', mb: 0.5 }}>
                      📌 المهام الأخرى
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                      يحصل الفني على نقاط ثابتة مساوية للوزن المحدد هنا بمجرد إكمال أي مهمة من هذه الفئات.
                    </Typography>
                  </Box>

                  <Box sx={{ p: 2, bgcolor: '#fff7ed', borderRadius: '12px', border: '1px solid #ffedd5' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#9a3412', mb: 0.5 }}>
                      🚨 مهام عاجلة
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                      يحصل الموظف دائماً على مكافأة ثابتة تبلغ (50 نقطة) إضافية في أي فئة كانت إذا تم تمييز المهمة كأولوية عاجلة.
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ====================================================================== */}
      {/* TAB 1: EMPLOYEE MANAGEMENT (ADD, EDIT, DELETE) */}
      {/* ====================================================================== */}
      {activeTab === 1 && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
              <UserPlus size={22} className="text-blue-600" />
              إدارة هيكل وموظفي المنصة ({employees.length} موظف)
            </Typography>
            <Button 
              variant="contained" 
              color="primary"
              onClick={handleOpenAddEmp}
              startIcon={<Plus size={18} />}
              sx={{ borderRadius: '10px', fontWeight: 800 }}
            >
              إضافة موظف جديد
            </Button>
          </Box>

          {/* Desktop Table View: Shown only on md up */}
          <TableContainer sx={{ display: { xs: 'none', md: 'block' }, border: '1px solid #f1f5f9', borderRadius: '12px' }}>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>المعرف</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>الموظف</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>القسم / الفريق</TableCell>
                  <TableCell sx={{ fontWeight: 800, textAlign: 'center' }}>العمليات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp.id} hover>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary' }}>{emp.id}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700, width: 36, height: 36, fontSize: '0.9rem' }}>
                          {emp.avatar}
                        </Avatar>
                        <Typography sx={{ fontWeight: 700 }}>{emp.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#475569' }}>{emp.dept}</TableCell>
                    <TableCell sx={{ textAlign: 'center' }}>
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                        <Tooltip title="تعديل الموظف">
                          <IconButton size="small" color="primary" onClick={() => handleOpenEditEmp(emp)}>
                            <Edit size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف الموظف">
                          <IconButton size="small" color="error" onClick={() => handleDeleteEmployee(emp.id, emp.name)}>
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
                {employees.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">لا يوجد موظفون مضافون حالياً.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Mobile Cards View: Shown only on xs/sm screens */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexDirection: 'column', gap: 2 }}>
            {employees.map((emp) => (
              <Box 
                key={emp.id}
                sx={{ 
                  p: 2, 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  bgcolor: '#f8fafc',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700, width: 44, height: 44, fontSize: '1rem' }}>
                    {emp.avatar}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: 800 }}>{emp.name}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>المعرف: {emp.id}</Typography>
                  </Box>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#475569' }}>
                    📁 {emp.dept}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button 
                      variant="outlined" 
                      size="small" 
                      onClick={() => handleOpenEditEmp(emp)}
                      startIcon={<Edit size={14} />}
                      sx={{ py: 0.5, borderRadius: '8px', fontSize: '0.75rem' }}
                    >
                      تعديل
                    </Button>
                    <Button 
                      variant="outlined" 
                      color="error"
                      size="small" 
                      onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                      startIcon={<Trash2 size={14} />}
                      sx={{ py: 0.5, borderRadius: '8px', fontSize: '0.75rem' }}
                    >
                      حذف
                    </Button>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      {/* ====================================================================== */}
      {/* TAB 2: DATA MANAGEMENT (EXPORT / IMPORT BACKUP) */}
      {/* ====================================================================== */}
      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Database size={24} className="text-blue-600" />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  النسخ الاحتياطي وإدارة البيانات المتقدمة
                </Typography>
              </Box>
              
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
                يمكنك تصدير نسخة احتياطية مشفرة بالكامل تحتوي على جميع بيانات المنصة الحالية بما في ذلك سجلات الموظفين، المهام المسجلة، حسابات نقاط التقييم، والترتيب لحفظها على جهازك. كما يمكنك استيراد هذه النسخة لاحقاً لاستعادة كافة البيانات بضغطة زر واحدة.
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card sx={{ border: '1px solid #bfdbfe', bgcolor: '#f0f9ff', borderRadius: '12px', boxShadow: 'none', textAlign: 'center', p: 2 }}>
                    <Download size={40} className="text-blue-600 mx-auto mb-2" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 850, color: '#1e40af', mb: 1 }}>
                      تصدير نسخة احتياطية (Export)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3, px: 1, minHeight: '40px', lineHeight: 1.5 }}>
                      قم بتحميل ملف نسخة احتياطية يحوي جميع الموظفين، سجلات التقييم والمهام، والترتيب الحالي.
                    </Typography>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      onClick={handleExportBackup}
                      startIcon={<Download size={18} />}
                      sx={{ borderRadius: '10px', fontWeight: 800, width: '100%', py: 1.2 }}
                    >
                      تصدير وتحميل ملف النسخة
                    </Button>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Card sx={{ border: '1px solid #e2e8f0', bgcolor: '#f8fafc', borderRadius: '12px', boxShadow: 'none', textAlign: 'center', p: 2 }}>
                    <Upload size={40} className="text-teal-600 mx-auto mb-2" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 850, color: '#0f172a', mb: 1 }}>
                      استيراد نسخة احتياطية (Import)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 3, px: 1, minHeight: '40px', lineHeight: 1.5 }}>
                      حدد ملف النسخة الاحتياطية المصدّر مسبقاً (.json) لاستعادة كافة البيانات المدخلة وتحديث المنصة فوراً.
                    </Typography>
                    
                    <input 
                      type="file" 
                      accept=".json" 
                      ref={fileInputRef} 
                      onChange={handleImportBackup} 
                      style={{ display: 'none' }} 
                    />
                    
                    <Button 
                      variant="outlined" 
                      color="secondary" 
                      onClick={() => fileInputRef.current?.click()}
                      startIcon={<Upload size={18} />}
                      sx={{ borderRadius: '10px', fontWeight: 800, width: '100%', py: 1.2 }}
                    >
                      اختيار واستيراد ملف البيانات
                    </Button>
                  </Card>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Backup Checklist */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 850, mb: 2, color: 'primary.main' }}>
                  مكونات ملف النسخة الاحتياطية:
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {[
                    'قائمة ومجموعات جميع الموظفين والفنيين (Employees)',
                    'سجل المهام الكاملة المنفذة (Tasks History)',
                    'النقاط والتقييمات المحتسبة للجميع (Scores)',
                    'التقارير اليومية والأسبوعية المدخلة والمصدرة',
                    'الترتيب العام المجمع للفنيين (Rankings)',
                    'تفاصيل معايير الإعدادات العامة ونقاط المكافآت',
                    'اسم مستخدم وكلمة مرور مدير النظام الحاليين'
                  ].map((item, idx) => (
                    <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CheckCircle size={16} className="text-emerald-500" />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                        {item}
                      </Typography>
                    </Box>
                  ))}
                </Box>
                <Divider sx={{ my: 2.5 }} />
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, lineHeight: 1.6, bgcolor: '#fffbeb', p: 1.5, borderRadius: '8px', border: '1px solid #fef3c7' }}>
                  ⚠️ <strong>تنبيه هام:</strong> يؤدي استيراد ملف النسخة الاحتياطية إلى استبدال جميع البيانات الحالية المخزنة في جهازك وتغييرها لبيانات الملف فوراً. يرجى التأكد من اختيار الملف الصحيح.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ====================================================================== */}
      {/* TAB 3: SECURITY (ADMIN CREDENTIALS) */}
      {/* ====================================================================== */}
      {activeTab === 3 && (
        <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none', maxWidth: 650, mx: 'auto' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <Shield size={24} className="text-indigo-600" />
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              تغيير بيانات الدخول وحماية الحساب
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
            يمكنك تخصيص وحماية المنصة بتعديل اسم المستخدم التجريبي والرقم السري الخاص بمدير النظام الافتراضي (Admin). يرجى الاحتفاظ بالبيانات الجديدة لتسجيل الدخول في المرات القادمة.
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              label="اسم مستخدم المدير الحالي"
              value={securityForm.username}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, username: e.target.value }))}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <User size={18} className="text-slate-400" />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />

            <TextField
              fullWidth
              type="password"
              label="كلمة المرور الجديدة"
              value={securityForm.password}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, password: e.target.value }))}
              placeholder="••••••••"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} className="text-slate-400" />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />

            <TextField
              fullWidth
              type="password"
              label="تأكيد كلمة المرور الجديدة"
              value={securityForm.confirmPassword}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
              placeholder="••••••••"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} className="text-slate-400" />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleSaveSecurity}
                startIcon={<Save size={18} />}
                sx={{ borderRadius: '10px', fontWeight: 800, px: 4, py: 1.2 }}
              >
                تحديث بيانات تسجيل الدخول
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* ====================================================================== */}
      {/* TAB 4: APPLICATION INFO (ABOUT) */}
      {/* ====================================================================== */}
      {activeTab === 4 && (
        <Paper sx={{ p: { xs: 3, md: 5 }, borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: 'none', maxWidth: 700, mx: 'auto', textAlign: 'center' }}>
          <Box 
            sx={{ 
              width: 72, 
              height: 72, 
              bgcolor: 'primary.main', 
              borderRadius: '20px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: 'white', 
              mx: 'auto',
              mb: 3,
              boxShadow: '0 8px 24px rgba(37, 99, 235, 0.25)',
            }}
          >
            <SettingsIcon size={36} />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1, color: '#0f172a' }}>
            FutureX - تقييم الموظفين
          </Typography>
          <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, mb: 4 }}>
            نظام إدارة وقياس الأداء الميداني الذكي للفنيين وموظفي الخدمات
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3} sx={{ maxWidth: 500, mx: 'auto', mb: 4 }}>
            <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>إصدار التطبيق:</Typography>
              <Typography variant="body1" sx={{ fontWeight: 800, color: '#0f172a', mt: 0.5 }}>1.0</Typography>
            </Grid>
            <Grid size={{ xs: 6 }} sx={{ textAlign: 'right' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>تصميم وتطوير:</Typography>
              <Typography variant="body1" sx={{ fontWeight: 800, color: 'primary.main', mt: 0.5 }}>Hisham</Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8, maxWidth: 550, mx: 'auto' }}>
            تم بناء وتصميم واجهات تطبيق فيوتشر إكس للاستخدام الاحترافي الموزع بنسبة توافقية كاملة، مع محرك تتبع المهام الحية (Live Work Clock) لضمان دقة احتساب وقت العمل الميداني الفعلي للفرق المختلفة.
          </Typography>
        </Paper>
      )}

      {/* ==========================================
          ADD/EDIT EMPLOYEE DIALOG
         ========================================== */}
      <Dialog 
        open={empDialogOpen} 
        onClose={() => setEmpDialogOpen(false)}
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '16px',
            padding: '8px',
            width: '100%',
            maxWidth: '450px'
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 900, pb: 1, textAlign: 'right' }}>
          {editingEmpId ? '📝 تعديل بيانات موظف' : '👥 إضافة موظف جديد'}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <TextField
              fullWidth
              label="اسم الموظف الثلاثي"
              value={empName}
              onChange={(e) => setEmpName(e.target.value)}
              placeholder="مثال: صالح بن محمد القحطاني"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />

            <TextField
              fullWidth
              label="القسم / فريق العمل"
              value={empDept}
              onChange={(e) => setEmpDept(e.target.value)}
              placeholder="مثال: فريق الصيانة الميدانية"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'flex-end', gap: 1.5 }}>
          <Button 
            onClick={() => setEmpDialogOpen(false)} 
            color="inherit" 
            sx={{ fontWeight: 700, borderRadius: '8px' }}
          >
            إلغاء
          </Button>
          <Button 
            onClick={handleSaveEmployee} 
            variant="contained" 
            color="primary"
            sx={{ fontWeight: 800, borderRadius: '8px', px: 3 }}
          >
            {editingEmpId ? 'حفظ التعديلات' : 'إضافة الموظف'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Global Snackbar notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert 
          onClose={() => setToast(prev => ({ ...prev, open: false }))} 
          severity={toast.severity} 
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 700 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

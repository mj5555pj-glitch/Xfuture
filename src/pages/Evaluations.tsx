import { Box, Typography, Paper, Grid, Card, CardContent, Button, Chip } from '@mui/material';
import { Calendar, FileText, ClipboardCheck, ArrowUpRight } from 'lucide-react';

export default function Evaluations() {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 800 }}>
            تقييمات الأداء
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            مراجعة وتسجيل تقييمات الأداء الدورية، والأهداف المحددة للموظفين.
          </Typography>
        </Box>
        <Button variant="contained" color="secondary" startIcon={<ClipboardCheck size={18} />}>
          بدء تقييم جديد
        </Button>
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ p: 2, bgcolor: 'primary.light', color: 'white', borderRadius: 3, display: 'flex' }}>
              <Calendar size={24} />
            </Box>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                التقييم ربع السنوي الحالي
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                الربع الثاني 2026 (مفتوح حالياً)
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ p: 2, bgcolor: 'secondary.light', color: 'white', borderRadius: 3, display: 'flex' }}>
              <FileText size={24} />
            </Box>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                نسبة إنجاز التقييمات العامة
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                64% من الموظفين تم تقييمهم
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Active Evaluation Cards */}
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        تقارير التقييمات الأخيرة المعلقة والمكتملة
      </Typography>

      <Grid container spacing={3}>
        {[
          { title: 'تقييم الربع السنوي - أحمد محمد', dept: 'الهندسة والتطوير', status: 'مكتمل', date: '10 يوليو 2026', score: '94/100' },
          { title: 'تقييم تجريبي - سارة العتيبي', dept: 'التسويق والمبيعات', status: 'معلق', date: '08 يوليو 2026', score: '--' },
          { title: 'تقييم سنوي - خالد الشمري', dept: 'الموارد البشرية', status: 'مكتمل', date: '01 يوليو 2026', score: '88/100' }
        ].map((item, index) => (
          <Grid size={{ xs: 12 }} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Box sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 2, display: 'flex' }}>
                      <FileText size={24} className="text-slate-600" />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {item.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {item.dept}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          •
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          تاريخ الإنشاء: {item.date}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary">
                        الدرجة
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        {item.score}
                      </Typography>
                    </Box>
                    <Chip 
                      label={item.status} 
                      color={item.status === 'مكتمل' ? 'success' : 'warning'} 
                      size="small" 
                    />
                    <Button variant="outlined" size="small" endIcon={<ArrowUpRight size={14} />}>
                      عرض التقرير
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

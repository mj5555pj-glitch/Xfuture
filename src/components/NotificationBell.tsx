import { useState } from 'react';
import { 
  IconButton, 
  Badge, 
  Popover, 
  Box, 
  Typography, 
  Divider, 
  Button, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemAvatar, 
  Avatar, 
  Tooltip,
  Paper,
  Chip
} from '@mui/material';
import { 
  Bell, 
  Trash2, 
  Check, 
  X, 
  Play, 
  Pause, 
  UserPlus, 
  UserMinus, 
  Database, 
  Edit,
  BellRing
} from 'lucide-react';
import { useApp, AppNotification } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';

export default function NotificationBell() {
  const { 
    notifications, 
    markAllNotificationsAsRead, 
    deleteNotification, 
    clearAllNotifications 
  } = useApp();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'notifications-popover' : undefined;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'task_started':
        return <Play size={15} className="text-emerald-600 fill-emerald-600" />;
      case 'task_paused':
        return <Pause size={15} className="text-amber-600 fill-amber-600" />;
      case 'task_resumed':
        return <Play size={15} className="text-blue-600 fill-blue-600" />;
      case 'task_completed':
        return <Check size={15} className="text-indigo-600 stroke-[3]" />;
      case 'task_deleted':
        return <Trash2 size={15} className="text-rose-600" />;
      case 'employee_added':
        return <UserPlus size={15} className="text-teal-600" />;
      case 'employee_edited':
        return <Edit size={15} className="text-amber-600" />;
      case 'employee_deleted':
        return <UserMinus size={15} className="text-rose-600" />;
      case 'backup_created':
        return <Database size={15} className="text-blue-600" />;
      case 'backup_restored':
        return <Database size={15} className="text-cyan-600" />;
      default:
        return <Bell size={15} className="text-slate-600" />;
    }
  };

  const getNotificationBg = (type: AppNotification['type']) => {
    switch (type) {
      case 'task_started':
        return '#f0fdf4';
      case 'task_paused':
        return '#fffbeb';
      case 'task_resumed':
        return '#eff6ff';
      case 'task_completed':
        return '#eef2ff';
      case 'task_deleted':
        return '#fff1f2';
      case 'employee_added':
        return '#f0fdfa';
      case 'employee_edited':
        return '#fffbeb';
      case 'employee_deleted':
        return '#fff1f2';
      case 'backup_created':
        return '#eff6ff';
      case 'backup_restored':
        return '#ecfeff';
      default:
        return '#f8fafc';
    }
  };

  const getNotificationBorderColor = (type: AppNotification['type']) => {
    switch (type) {
      case 'task_started':
        return 'rgba(34, 197, 94, 0.2)';
      case 'task_paused':
        return 'rgba(245, 158, 11, 0.2)';
      case 'task_resumed':
        return 'rgba(59, 130, 246, 0.2)';
      case 'task_completed':
        return 'rgba(99, 102, 241, 0.2)';
      case 'task_deleted':
        return 'rgba(244, 63, 94, 0.2)';
      case 'employee_added':
        return 'rgba(20, 184, 166, 0.2)';
      case 'employee_edited':
        return 'rgba(245, 158, 11, 0.2)';
      case 'employee_deleted':
        return 'rgba(244, 63, 94, 0.2)';
      case 'backup_created':
        return 'rgba(59, 130, 246, 0.2)';
      case 'backup_restored':
        return 'rgba(6, 182, 212, 0.2)';
      default:
        return 'rgba(226, 232, 240, 0.8)';
    }
  };

  const formatTime = (timestampStr: string) => {
    try {
      const parts = timestampStr.split(' ');
      if (parts.length === 2) {
        const timePart = parts[1];
        const timeParts = timePart.split(':');
        return `${timeParts[0]}:${timeParts[1]}`; 
      }
      return timestampStr;
    } catch (e) {
      return timestampStr;
    }
  };

  return (
    <Box>
      <Tooltip title="الإشعارات" arrow>
        <IconButton 
          aria-describedby={id} 
          onClick={handleClick}
          sx={{ 
            color: 'text.secondary',
            bgcolor: open ? 'action.hover' : 'transparent',
            '&:hover': { bgcolor: 'action.hover' },
            transition: 'all 0.2s',
            width: 42,
            height: 42
          }}
        >
          <Badge 
            badgeContent={unreadCount} 
            color="error" 
            max={99}
            sx={{
              '& .MuiBadge-badge': {
                fontWeight: 800,
                fontSize: '0.7rem',
                height: 18,
                minWidth: 18,
                borderRadius: '9px',
                border: '2px solid white',
                right: 3,
                top: 3
              }
            }}
          >
            <Bell size={20} className={unreadCount > 0 ? "animate-wiggle" : ""} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: 'calc(100vw - 32px)', sm: 380 },
              maxHeight: 500,
              borderRadius: '16px',
              mt: 1.5,
              ml: { xs: 2, sm: 0 },
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }
          }
        }}
      >
        {/* Header */}
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <BellRing size={18} className="text-indigo-600" />
            <Typography variant="subtitle1" sx={{ fontWeight: 850, color: '#0f172a' }}>
              مركز الإشعارات
            </Typography>
            {unreadCount > 0 && (
              <Chip 
                label={`${unreadCount} غير مقروء`} 
                size="small" 
                color="primary"
                sx={{ 
                  height: 18, 
                  fontSize: '0.65rem', 
                  fontWeight: 800,
                  bgcolor: 'primary.main',
                  '& .MuiChip-label': { px: 1 } 
                }} 
              />
            )}
          </Box>
          
          {unreadCount > 0 && (
            <Button 
              size="small" 
              variant="text" 
              onClick={markAllNotificationsAsRead}
              startIcon={<Check size={14} style={{ marginLeft: 4 }} />}
              sx={{ fontWeight: 800, fontSize: '0.75rem', color: 'primary.main', minWidth: 'auto', p: 0.5 }}
            >
              قراءة الكل
            </Button>
          )}
        </Box>
        <Divider />

        {/* Scrollable List */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', minHeight: 180, maxHeight: 380 }}>
          {notifications.length === 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, py: 6, textAlign: 'center' }}>
              <Box sx={{ p: 2, bgcolor: '#f1f5f9', borderRadius: '50%', mb: 2 }}>
                <Bell size={32} className="text-slate-400" />
              </Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#475569', mb: 0.5 }}>
                لا توجد إشعارات حالياً
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 220, lineHeight: 1.5 }}>
                سيتم إخطارك هنا بأي تحديثات مهمة في سجلات المهام أو شؤون الموظفين.
              </Typography>
            </Box>
          ) : (
            <List disablePadding sx={{ py: 0.5 }}>
              <AnimatePresence initial={false}>
                {notifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ListItem 
                      alignItems="flex-start"
                      sx={{
                        p: 2,
                        borderBottom: '1px solid #f1f5f9',
                        bgcolor: notif.isRead ? 'transparent' : 'rgba(37, 99, 235, 0.02)',
                        transition: 'background-color 0.2s',
                        '&:hover': {
                          bgcolor: 'rgba(241, 245, 249, 0.5)'
                        }
                      }}
                      secondaryAction={
                        <Tooltip title="حذف الإشعار" arrow>
                          <IconButton 
                            edge="end" 
                            size="small" 
                            onClick={() => deleteNotification(notif.id)}
                            sx={{ 
                              color: '#94a3b8', 
                              opacity: 0.6,
                              '&:hover': { color: '#ef4444', opacity: 1, bgcolor: '#fef2f2' } 
                            }}
                          >
                            <X size={14} />
                          </IconButton>
                        </Tooltip>
                      }
                    >
                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar 
                          sx={{ 
                            width: 32, 
                            height: 32, 
                            bgcolor: getNotificationBg(notif.type),
                            border: `1px solid ${getNotificationBorderColor(notif.type)}`,
                          }}
                        >
                          {getNotificationIcon(notif.type)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontWeight: notif.isRead ? 700 : 900, 
                                color: '#0f172a',
                                fontSize: '0.85rem'
                              }}
                            >
                              {notif.title}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600, mr: 'auto', pl: 3 }}>
                              {formatTime(notif.timestamp)}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: '#64748b', 
                              fontWeight: 600, 
                              lineHeight: 1.5,
                              display: 'block',
                              pr: 2
                            }}
                          >
                            {notif.message}
                          </Typography>
                        }
                      />
                    </ListItem>
                  </motion.div>
                ))}
              </AnimatePresence>
            </List>
          )}
        </Box>

        {/* Footer */}
        {notifications.length > 0 && (
          <Box sx={{ p: 1.5, display: 'flex', gap: 1.5, justifyContent: 'center', bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
            <Button 
              size="small" 
              fullWidth
              variant="outlined" 
              color="error"
              onClick={clearAllNotifications}
              startIcon={<Trash2 size={14} style={{ marginLeft: 4 }} />}
              sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1, borderRadius: '8px' }}
            >
              مسح جميع الإشعارات
            </Button>
          </Box>
        )}
      </Popover>
    </Box>
  );
}

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type ActiveView = 'dashboard' | 'employees' | 'leaderboard' | 'reports' | 'settings' | 'statistics';

export interface User {
  username: string;
  name: string;
  role: 'admin' | 'viewer';
}

export type TaskType = 'تنصيب' | 'صيانة' | 'سحب' | 'منافذ' | 'كلك' | 'دلفري' | 'دعم';
export type TaskPriority = 'عاجلة' | 'عادية';
export type TaskStatus = 'جديدة' | 'قيد التنفيذ' | 'مكتملة';

export interface Task {
  id: string;
  employeeId: string;
  employeeName: string;
  taskType: TaskType;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  endTime?: string; // HH:MM
  durationMinutes?: number;
  durationText?: string;
  pauseMinutes?: number;
  pauseDurationText?: string;
  score: number;
  priority: TaskPriority;
  status: TaskStatus;
  subscriberName?: string;
  phoneNumber?: string;
  address?: string;
  notes?: string;
  createdAt: string; // YYYY-MM-DD HH:MM
}

export interface ActiveLiveTask {
  id: string;
  employeeId: string;
  employeeName: string;
  taskType: TaskType;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  startTimestamp: number; // millisecond timestamp
  status: 'Running' | 'Paused';
  currentWorkSegmentStart: number; // millisecond timestamp when last resumed/started
  accumulatedWorkMs: number; // accumulated work ms from previous segments
  currentPauseSegmentStart?: number; // millisecond timestamp when paused
  accumulatedPauseMs: number; // accumulated pause ms from previous pause segments
}

export interface Employee {
  id: string;
  name: string;
  avatar: string;
  dept: string;
}

export interface ScoringConfig {
  installation: {
    basePoints: number;
    bonusPoints: number;
    targetTime: number; // in minutes
  };
  maintenance: {
    basePoints: number;
    targetTime: number; // in minutes
  };
  collection: {
    points: number;
  };
  ports: {
    points: number;
  };
  click: {
    points: number;
  };
  delivery: {
    points: number;
  };
  support: {
    points: number;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 
    | 'task_started'
    | 'task_paused'
    | 'task_resumed'
    | 'task_completed'
    | 'task_deleted'
    | 'employee_added'
    | 'employee_edited'
    | 'employee_deleted'
    | 'backup_created'
    | 'backup_restored';
  timestamp: string;
  isRead: boolean;
}

interface AppContextType {
  user: User | null;
  login: (username: string, role: 'admin' | 'viewer') => void;
  logout: () => void;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  tasks: Task[];
  employees: Employee[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'> & { durationMinutes?: number; durationText?: string; score?: number; pauseMinutes?: number; pauseDurationText?: string }) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  selectedEmployeeId: string | null;
  setSelectedEmployeeId: (id: string | null) => void;
  calculateDurationAndScore: (startTime: string, endTime: string, taskType: TaskType, priority: TaskPriority) => {
    durationMinutes: number;
    durationText: string;
    score: number;
  };
  activeLiveTasks: ActiveLiveTask[];
  startLiveTask: (employeeId: string, taskType: TaskType) => void;
  pauseLiveTask: (taskId: string) => void;
  resumeLiveTask: (taskId: string) => void;
  finishLiveTask: (taskId: string) => void;
  cancelLiveTask: (taskId: string) => void;
  // Dynamic employee management
  addEmployee: (name: string, dept: string) => void;
  updateEmployee: (id: string, name: string, dept: string) => void;
  deleteEmployee: (id: string) => void;
  // Dynamic scoring config
  scoringConfig: ScoringConfig;
  updateScoringConfig: (config: ScoringConfig) => void;
  // Admin credentials
  adminUsername: string;
  adminPassword: string;
  updateAdminCredentials: (userVal: string, passVal: string) => void;
  // Master backup restore
  restoreBackupData: (data: any) => void;
  // Notifications Center state & methods
  notifications: AppNotification[];
  addNotification: (title: string, message: string, type: AppNotification['type']) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to get relative date string (YYYY-MM-DD)
const getRelativeDateString = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

// Fixed list of employees
const EMPLOYEES: Employee[] = [
  { id: 'emp_1', name: 'سارة القحطاني', avatar: 'سق', dept: 'فريق التركيبات' },
  { id: 'emp_2', name: 'فهد العتيبي', avatar: 'فع', dept: 'فريق الصيانة الميدانية' },
  { id: 'emp_3', name: 'مريم الحربي', avatar: 'مح', dept: 'فريق الدعم الفني' },
  { id: 'emp_4', name: 'خالد الدوسري', avatar: 'خد', dept: 'فريق التوصيل والتشغيل' },
  { id: 'emp_5', name: 'نورة السديري', avatar: 'نس', dept: 'فريق التنسيق والدعم' },
  { id: 'emp_6', name: 'عبد الله الغامدي', avatar: 'عغ', dept: 'فريق الشبكات والمنافذ' }
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('futurex_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeView, setActiveView] = useState<ActiveView>(() => {
    const saved = localStorage.getItem('futurex_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.role === 'viewer' ? 'leaderboard' : 'dashboard';
    }
    return 'dashboard';
  });

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);

  // Dynamic employees state
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('futurex_employees');
    return saved ? JSON.parse(saved) : EMPLOYEES;
  });

  useEffect(() => {
    localStorage.setItem('futurex_employees', JSON.stringify(employees));
  }, [employees]);

  // Dynamic scoring config state
  const DEFAULT_SCORING_CONFIG: ScoringConfig = {
    installation: {
      basePoints: 100,
      bonusPoints: 50,
      targetTime: 120, // 2 hours
    },
    maintenance: {
      basePoints: 80,
      targetTime: 60, // 1 hour
    },
    collection: {
      points: 50,
    },
    ports: {
      points: 70,
    },
    click: {
      points: 40,
    },
    delivery: {
      points: 30,
    },
    support: {
      points: 60,
    }
  };

  const [scoringConfig, setScoringConfig] = useState<ScoringConfig>(() => {
    const saved = localStorage.getItem('futurex_scoring_config');
    return saved ? JSON.parse(saved) : DEFAULT_SCORING_CONFIG;
  });

  useEffect(() => {
    localStorage.setItem('futurex_scoring_config', JSON.stringify(scoringConfig));
  }, [scoringConfig]);

  // Admin credentials state
  const [adminUsername, setAdminUsername] = useState<string>(() => {
    return localStorage.getItem('futurex_admin_username') || 'admin';
  });

  const [adminPassword, setAdminPassword] = useState<string>(() => {
    return localStorage.getItem('futurex_admin_password') || 'admin123';
  });

  const updateAdminCredentials = (userVal: string, passVal: string) => {
    setAdminUsername(userVal);
    setAdminPassword(passVal);
    localStorage.setItem('futurex_admin_username', userVal);
    localStorage.setItem('futurex_admin_password', passVal);
  };

  const [activeLiveTasks, setActiveLiveTasks] = useState<ActiveLiveTask[]>(() => {
    const saved = localStorage.getItem('futurex_active_live_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('futurex_active_live_tasks', JSON.stringify(activeLiveTasks));
  }, [activeLiveTasks]);

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('futurex_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('futurex_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (title: string, message: string, type: AppNotification['type']) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const timestamp = `${dateStr} ${timeStr}`;

    const newNotif: AppNotification = {
      id: String(Date.now() + Math.floor(Math.random() * 1000)),
      title,
      message,
      type,
      timestamp,
      isRead: false
    };

    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const startLiveTask = (empId: string, type: TaskType) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const newLive: ActiveLiveTask = {
      id: String(Math.floor(100000 + Math.random() * 900000)),
      employeeId: emp.id,
      employeeName: emp.name,
      taskType: type,
      date: dateStr,
      startTime: timeStr,
      startTimestamp: now.getTime(),
      status: 'Running',
      currentWorkSegmentStart: now.getTime(),
      accumulatedWorkMs: 0,
      accumulatedPauseMs: 0
    };

    setActiveLiveTasks((prev) => [...prev, newLive]);

    addNotification(
      'بدء مهمة حية',
      `بدأ الموظف ${emp.name} بمهمة جديدة من نوع "${type}"`,
      'task_started'
    );
  };

  const pauseLiveTask = (taskId: string) => {
    const liveT = activeLiveTasks.find(t => t.id === taskId);
    if (liveT) {
      addNotification(
        'إيقاف مؤقت للمهمة',
        `تم إيقاف مهمة الموظف ${liveT.employeeName} ("${liveT.taskType}") مؤقتاً`,
        'task_paused'
      );
    }

    setActiveLiveTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.status !== 'Running') return t;
        const now = Date.now();
        const workedThisSegment = now - t.currentWorkSegmentStart;
        return {
          ...t,
          status: 'Paused',
          accumulatedWorkMs: t.accumulatedWorkMs + workedThisSegment,
          currentPauseSegmentStart: now,
        };
      })
    );
  };

  const resumeLiveTask = (taskId: string) => {
    const liveT = activeLiveTasks.find(t => t.id === taskId);
    if (liveT) {
      addNotification(
        'استئناف المهمة',
        `تم استئناف مهمة الموظف ${liveT.employeeName} ("${liveT.taskType}")`,
        'task_resumed'
      );
    }

    setActiveLiveTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.status !== 'Paused') return t;
        const now = Date.now();
        const pausedThisSegment = t.currentPauseSegmentStart ? (now - t.currentPauseSegmentStart) : 0;
        return {
          ...t,
          status: 'Running',
          accumulatedPauseMs: t.accumulatedPauseMs + pausedThisSegment,
          currentWorkSegmentStart: now,
          currentPauseSegmentStart: undefined,
        };
      })
    );
  };

  const finishLiveTask = (taskId: string) => {
    const task = activeLiveTasks.find((t) => t.id === taskId);
    if (!task) return;

    const now = Date.now();
    const endDate = new Date(now);
    const endHour = String(endDate.getHours()).padStart(2, '0');
    const endMin = String(endDate.getMinutes()).padStart(2, '0');
    const endTimeStr = `${endHour}:${endMin}`;

    // Calculate final Work Duration
    let totalWorkMs = task.accumulatedWorkMs;
    if (task.status === 'Running') {
      totalWorkMs += now - task.currentWorkSegmentStart;
    }

    const durationMinutes = Math.max(1, Math.round(totalWorkMs / (1000 * 60)));
    
    // Generate nice duration text
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    let durationText = '';
    if (hours > 0 && minutes > 0) {
      durationText = `${hours} ساعة و ${minutes} دقيقة`;
    } else if (hours > 0) {
      durationText = `${hours} ساعة`;
    } else {
      durationText = `${minutes} دقيقة`;
    }

    // Calculate final Pause Duration
    let totalPauseMs = task.accumulatedPauseMs;
    if (task.status === 'Paused' && task.currentPauseSegmentStart) {
      totalPauseMs += now - task.currentPauseSegmentStart;
    }

    const pauseMinutes = Math.round(totalPauseMs / (1000 * 60));
    const p_hours = Math.floor(pauseMinutes / 60);
    const p_minutes = pauseMinutes % 60;
    let pauseDurationText = 'بدون توقف';
    if (p_hours > 0 && p_minutes > 0) {
      pauseDurationText = `${p_hours} ساعة و ${p_minutes} دقيقة`;
    } else if (p_hours > 0) {
      pauseDurationText = `${p_hours} ساعة`;
    } else if (p_minutes > 0) {
      pauseDurationText = `${p_minutes} دقيقة`;
    }

    // Scoring formula:
    let score = 0;
    if (task.taskType === 'تنصيب') {
      const base = scoringConfig.installation.basePoints;
      const bonus = durationMinutes <= scoringConfig.installation.targetTime ? scoringConfig.installation.bonusPoints : 0;
      score = base + bonus;
    } else if (task.taskType === 'صيانة') {
      const base = scoringConfig.maintenance.basePoints;
      const bonus = durationMinutes <= scoringConfig.maintenance.targetTime ? 25 : 0;
      score = base + bonus;
    } else if (task.taskType === 'سحب') {
      score = scoringConfig.collection.points;
    } else if (task.taskType === 'منافذ') {
      score = scoringConfig.ports.points;
    } else if (task.taskType === 'كلك') {
      score = scoringConfig.click.points;
    } else if (task.taskType === 'دلفري') {
      score = scoringConfig.delivery.points;
    } else if (task.taskType === 'دعم') {
      score = scoringConfig.support.points;
    } else {
      score = 50;
    }

    addTask({
      employeeId: task.employeeId,
      employeeName: task.employeeName,
      taskType: task.taskType,
      date: task.date,
      startTime: task.startTime,
      endTime: endTimeStr,
      priority: 'عادية',
      status: 'مكتملة',
      durationMinutes,
      durationText,
      pauseMinutes,
      pauseDurationText,
      score
    });

    // Remove from active
    setActiveLiveTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const cancelLiveTask = (taskId: string) => {
    setActiveLiveTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Helper to calculate duration and scores dynamically
  const calculateDurationAndScore = (startTime: string, endTime: string, taskType: TaskType, priority: TaskPriority) => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    
    let diffMinutes = (eh * 60 + em) - (sh * 60 + sm);
    if (diffMinutes < 0) {
      // Handle cross-midnight by adding 24 hours
      diffMinutes += 24 * 60;
    }

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    let durationText = '';
    if (hours > 0 && minutes > 0) {
      durationText = `${hours} ساعة و ${minutes} دقيقة`;
    } else if (hours > 0) {
      durationText = `${hours} ساعة`;
    } else {
      durationText = `${minutes} دقيقة`;
    }

    // Scoring formula:
    let score = 0;
    if (taskType === 'تنصيب') {
      const base = scoringConfig.installation.basePoints;
      const bonus = diffMinutes <= scoringConfig.installation.targetTime ? scoringConfig.installation.bonusPoints : 0;
      score = base + bonus;
    } else if (taskType === 'صيانة') {
      const base = scoringConfig.maintenance.basePoints;
      const bonus = diffMinutes <= scoringConfig.maintenance.targetTime ? 25 : 0;
      score = base + bonus;
    } else if (taskType === 'سحب') {
      score = scoringConfig.collection.points;
    } else if (taskType === 'منافذ') {
      score = scoringConfig.ports.points;
    } else if (taskType === 'كلك') {
      score = scoringConfig.click.points;
    } else if (taskType === 'دلفري') {
      score = scoringConfig.delivery.points;
    } else if (taskType === 'دعم') {
      score = scoringConfig.support.points;
    } else {
      score = 50;
    }

    // Urgent bonus
    if (priority === 'عاجلة') {
      score += 50;
    }

    return {
      durationMinutes: diffMinutes,
      durationText,
      score
    };
  };

  // Pre-seed some tasks to make the app alive
  const initialTasks: Task[] = [
    {
      id: '1001',
      employeeId: 'emp_1',
      employeeName: 'سارة القحطاني',
      taskType: 'تنصيب',
      date: getRelativeDateString(0), // Today
      startTime: '09:00',
      endTime: '11:30',
      durationMinutes: 150,
      durationText: '2 ساعة و 30 دقيقة',
      score: 225,
      priority: 'عادية',
      status: 'مكتملة',
      subscriberName: 'أحمد بن علي',
      phoneNumber: '0555123456',
      address: 'الرياض، حي الياسمين، شارع الملقا الرئيسي',
      notes: 'تم تنصيب جهاز الاستقبال الرئيسي وتوصيل الألياف البصرية بنجاح.',
      createdAt: `${getRelativeDateString(0)} 11:30`
    },
    {
      id: '1002',
      employeeId: 'emp_2',
      employeeName: 'فهد العتيبي',
      taskType: 'صيانة',
      date: getRelativeDateString(0), // Today
      startTime: '10:00',
      endTime: '12:00',
      durationMinutes: 120,
      durationText: '2 ساعة',
      score: 206,
      priority: 'عاجلة',
      status: 'مكتملة',
      subscriberName: 'عبد الرحمن الدوسري',
      phoneNumber: '0543210987',
      address: 'الرياض، حي الصحافة، شارع العليا',
      notes: 'صيانة طارئة للراوتر الرئيسي لحي الصحافة.',
      createdAt: `${getRelativeDateString(0)} 12:00`
    },
    {
      id: '1003',
      employeeId: 'emp_3',
      employeeName: 'مريم الحربي',
      taskType: 'دعم',
      date: getRelativeDateString(0), // Today
      startTime: '13:00',
      endTime: '14:15',
      durationMinutes: 75,
      durationText: '1 ساعة و 15 دقيقة',
      score: 90,
      priority: 'عادية',
      status: 'مكتملة',
      subscriberName: 'نورة القحطاني',
      phoneNumber: '0566778899',
      address: 'الرياض، حي الملقا، شارع الأمير تركي',
      notes: 'حل مشكلة بطء التصفح هاتفياً مع العميل.',
      createdAt: `${getRelativeDateString(0)} 14:15`
    },
    {
      id: '1004',
      employeeId: 'emp_4',
      employeeName: 'خالد الدوسري',
      taskType: 'سحب',
      date: getRelativeDateString(1), // Yesterday
      priority: 'عادية',
      status: 'جديدة',
      subscriberName: 'سلطان العتيبي',
      phoneNumber: '0505112233',
      address: 'الرياض، حي الغدير، طريق الملك عبد العزيز',
      notes: 'طلب سحب الأجهزة بعد نهاية مدة الاشتراك المتفق عليها.',
      createdAt: `${getRelativeDateString(1)} 14:20`,
      score: 0
    },
    {
      id: '1005',
      employeeId: 'emp_6',
      employeeName: 'عبد الله الغامدي',
      taskType: 'منافذ',
      date: getRelativeDateString(1), // Yesterday
      startTime: '14:00',
      endTime: '16:30',
      durationMinutes: 150,
      durationText: '2 ساعة و 30 دقيقة',
      score: 260,
      priority: 'عاجلة',
      status: 'مكتملة',
      subscriberName: 'فيصل الشمري',
      phoneNumber: '0599887766',
      address: 'الرياض، حي العقيق، شارع التخصصي',
      notes: 'فحص المنافذ المعطلة في كابينة الاتصال الرئيسية.',
      createdAt: `${getRelativeDateString(1)} 16:30`
    },
    {
      id: '1006',
      employeeId: 'emp_1',
      employeeName: 'سارة القحطاني',
      taskType: 'صيانة',
      date: getRelativeDateString(2),
      startTime: '08:30',
      endTime: '10:00',
      durationMinutes: 90,
      durationText: '1 ساعة و 30 دقيقة',
      score: 117,
      priority: 'عادية',
      status: 'مكتملة',
      subscriberName: 'خالد الخالدي',
      phoneNumber: '0544112233',
      notes: 'تغيير كابل التغذية التالف.',
      createdAt: `${getRelativeDateString(2)} 10:00`
    },
    {
      id: '1007',
      employeeId: 'emp_5',
      employeeName: 'نورة السديري',
      taskType: 'دعم',
      date: getRelativeDateString(3),
      startTime: '09:00',
      endTime: '11:00',
      durationMinutes: 120,
      durationText: '2 ساعة',
      score: 144,
      priority: 'عادية',
      status: 'مكتملة',
      subscriberName: 'علي الودعاني',
      phoneNumber: '0555998811',
      notes: 'تنسيق مواعيد الفنيين لحي الياسمين.',
      createdAt: `${getRelativeDateString(3)} 11:00`
    }
  ];

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('futurex_tasks_merged');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  // Keep localStorage in sync
  useEffect(() => {
    localStorage.setItem('futurex_tasks_merged', JSON.stringify(tasks));
  }, [tasks]);

  const login = (username: string, role: 'admin' | 'viewer') => {
    const name = role === 'admin' ? 'المدير العام' : 'متابع التقييمات';
    const newUser: User = { username, name, role };
    setUser(newUser);
    localStorage.setItem('futurex_user', JSON.stringify(newUser));
    setActiveView(role === 'viewer' ? 'leaderboard' : 'dashboard');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('futurex_user');
    setActiveView('dashboard');
  };

  const addTask = (taskInput: Omit<Task, 'id' | 'createdAt'> & { durationMinutes?: number; durationText?: string; score?: number; pauseMinutes?: number; pauseDurationText?: string }) => {
    let calculated = { 
      durationMinutes: taskInput.durationMinutes, 
      durationText: taskInput.durationText, 
      pauseMinutes: taskInput.pauseMinutes,
      pauseDurationText: taskInput.pauseDurationText,
      score: taskInput.score ?? 0 
    };
    
    if (calculated.durationMinutes === undefined && taskInput.status === 'مكتملة' && taskInput.startTime && taskInput.endTime) {
      const { durationMinutes, durationText, score } = calculateDurationAndScore(
        taskInput.startTime,
        taskInput.endTime,
        taskInput.taskType,
        taskInput.priority
      );
      calculated = { 
        durationMinutes: durationMinutes as any, 
        durationText: durationText as any, 
        pauseMinutes: taskInput.pauseMinutes,
        pauseDurationText: taskInput.pauseDurationText,
        score 
      };
    }

    const now = new Date();
    const formattedCreated = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newTask: Task = {
      id: String(Math.floor(1000 + Math.random() * 9000)),
      ...taskInput,
      ...calculated,
      createdAt: formattedCreated
    };

    setTasks((prev) => [newTask, ...prev]);

    if (taskInput.status === 'مكتملة') {
      addNotification(
        'اكتملت المهمة',
        `تم إكمال مهمة جديدة من نوع "${taskInput.taskType}" للموظف ${taskInput.employeeName}`,
        'task_completed'
      );
    }
  };

  const updateTask = (updatedTask: Task) => {
    let calculated = { durationMinutes: updatedTask.durationMinutes, durationText: updatedTask.durationText, score: updatedTask.score };
    
    if (updatedTask.status === 'مكتملة' && updatedTask.startTime && updatedTask.endTime) {
      const { durationMinutes, durationText, score } = calculateDurationAndScore(
        updatedTask.startTime,
        updatedTask.endTime,
        updatedTask.taskType,
        updatedTask.priority
      );
      calculated = { durationMinutes, durationText, score };
    } else if (updatedTask.status !== 'مكتملة') {
      calculated = { durationMinutes: undefined, durationText: undefined, score: 0 };
    }

    const oldTask = tasks.find((t) => t.id === updatedTask.id);
    if (oldTask && oldTask.status !== 'مكتملة' && updatedTask.status === 'مكتملة') {
      addNotification(
        'اكتملت المهمة',
        `تم إكمال مهمة من نوع "${updatedTask.taskType}" للموظف ${updatedTask.employeeName}`,
        'task_completed'
      );
    }

    const finalizedTask: Task = {
      ...updatedTask,
      ...calculated
    };

    setTasks((prev) => prev.map((t) => (t.id === finalizedTask.id ? finalizedTask : t)));
  };

  const deleteTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      addNotification(
        'حذف المهمة',
        `تم حذف مهمة من نوع "${task.taskType}" للموظف ${task.employeeName}`,
        'task_deleted'
      );
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addEmployee = (name: string, dept: string) => {
    const initials = name.trim().split(' ').map(n => n[0]).join('').substring(0, 2);
    const newEmp: Employee = {
      id: 'emp_' + String(Date.now()),
      name,
      avatar: initials || 'مو',
      dept
    };
    setEmployees(prev => [...prev, newEmp]);

    addNotification(
      'إضافة موظف',
      `تم إضافة موظف جديد: ${name} في قسم ${dept}`,
      'employee_added'
    );
  };

  const updateEmployee = (id: string, name: string, dept: string) => {
    const initials = name.trim().split(' ').map(n => n[0]).join('').substring(0, 2);
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, name, dept, avatar: initials || e.avatar } : e));
    setTasks(prev => prev.map(t => t.employeeId === id ? { ...t, employeeName: name } : t));
    setActiveLiveTasks(prev => prev.map(t => t.employeeId === id ? { ...t, employeeName: name } : t));

    addNotification(
      'تعديل موظف',
      `تم تعديل بيانات الموظف: ${name}`,
      'employee_edited'
    );
  };

  const deleteEmployee = (id: string) => {
    const emp = employees.find(e => e.id === id);
    if (emp) {
      addNotification(
        'حذف موظف',
        `تم حذف الموظف "${emp.name}" نهائياً من النظام`,
        'employee_deleted'
      );
    }
    setEmployees(prev => prev.filter(e => e.id !== id));
    setActiveLiveTasks(prev => prev.filter(t => t.employeeId !== id));
  };

  const updateScoringConfig = (config: ScoringConfig) => {
    setScoringConfig(config);
  };

  const restoreBackupData = (data: any) => {
    if (!data) return;
    if (Array.isArray(data.employees)) {
      setEmployees(data.employees);
      localStorage.setItem('futurex_employees', JSON.stringify(data.employees));
    }
    if (Array.isArray(data.tasks)) {
      setTasks(data.tasks);
      localStorage.setItem('futurex_tasks_merged', JSON.stringify(data.tasks));
    }
    if (data.scoringConfig) {
      setScoringConfig(data.scoringConfig);
      localStorage.setItem('futurex_scoring_config', JSON.stringify(data.scoringConfig));
    }
    if (data.adminUsername) {
      setAdminUsername(data.adminUsername);
      localStorage.setItem('futurex_admin_username', data.adminUsername);
    }
    if (data.adminPassword) {
      setAdminPassword(data.adminPassword);
      localStorage.setItem('futurex_admin_password', data.adminPassword);
    }

    addNotification(
      'استعادة النسخة الاحتياطية',
      'تم استعادة كافة بيانات النظام من ملف النسخة الاحتياطية بنجاح!',
      'backup_restored'
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        activeView,
        setActiveView,
        tasks,
        employees,
        addTask,
        updateTask,
        deleteTask,
        selectedEmployeeId,
        setSelectedEmployeeId,
        calculateDurationAndScore,
        activeLiveTasks,
        startLiveTask,
        pauseLiveTask,
        resumeLiveTask,
        finishLiveTask,
        cancelLiveTask,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        scoringConfig,
        updateScoringConfig,
        adminUsername,
        adminPassword,
        updateAdminCredentials,
        restoreBackupData,
        notifications,
        addNotification,
        markAllNotificationsAsRead,
        deleteNotification,
        clearAllNotifications
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

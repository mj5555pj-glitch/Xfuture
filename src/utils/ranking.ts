import { Task, Employee } from '../context/AppContext';

// Helper to get today's date in local YYYY-MM-DD
export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Check if task date is today
export const isToday = (dateStr: string): boolean => {
  return dateStr === getTodayDateString();
};

// Check if task date is within the last 7 days (including today)
export const isThisWeek = (dateStr: string): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const taskDate = new Date(dateStr);
  taskDate.setHours(0, 0, 0, 0);
  
  const diffTime = today.getTime() - taskDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays >= 0 && diffDays < 7;
};

// Check if task date is within the current calendar month
export const isThisMonth = (dateStr: string): boolean => {
  const today = new Date();
  const taskDate = new Date(dateStr);
  return today.getFullYear() === taskDate.getFullYear() && today.getMonth() === taskDate.getMonth();
};

// Compute dynamic scores and counts for employees
export interface EmployeeStats {
  employeeId: string;
  name: string;
  avatar: string;
  dept: string;
  totalPoints: number;
  completedTasks: number;
  dailyPoints: number;
  weeklyPoints: number;
  monthlyPoints: number;
  dailyRank: number;
  weeklyRank: number;
  monthlyRank: number;
  overallRank: number;
}

export const computeEmployeeStats = (tasks: Task[], employees: Employee[]): EmployeeStats[] => {
  // Initialize map
  const statsMap: Record<string, Omit<EmployeeStats, 'dailyRank' | 'weeklyRank' | 'monthlyRank' | 'overallRank'>> = {};
  
  employees.forEach(emp => {
    statsMap[emp.id] = {
      employeeId: emp.id,
      name: emp.name,
      avatar: emp.avatar,
      dept: emp.dept,
      totalPoints: 0,
      completedTasks: 0,
      dailyPoints: 0,
      weeklyPoints: 0,
      monthlyPoints: 0,
    };
  });

  // Populate from tasks
  tasks.forEach(task => {
    const stats = statsMap[task.employeeId];
    if (stats) {
      stats.completedTasks += 1;
      stats.totalPoints += task.score;

      if (isToday(task.date)) {
        stats.dailyPoints += task.score;
      }
      if (isThisWeek(task.date)) {
        stats.weeklyPoints += task.score;
      }
      if (isThisMonth(task.date)) {
        stats.monthlyPoints += task.score;
      }
    }
  });

  const statsList = Object.values(statsMap);

  // Compute rankings
  // Overall Rank
  const sortedOverall = [...statsList].sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name));
  const overallRanks: Record<string, number> = {};
  sortedOverall.forEach((item, idx) => {
    overallRanks[item.employeeId] = idx + 1;
  });

  // Daily Rank
  const sortedDaily = [...statsList].sort((a, b) => b.dailyPoints - a.dailyPoints || a.name.localeCompare(b.name));
  const dailyRanks: Record<string, number> = {};
  sortedDaily.forEach((item, idx) => {
    dailyRanks[item.employeeId] = idx + 1;
  });

  // Weekly Rank
  const sortedWeekly = [...statsList].sort((a, b) => b.weeklyPoints - a.weeklyPoints || a.name.localeCompare(b.name));
  const weeklyRanks: Record<string, number> = {};
  sortedWeekly.forEach((item, idx) => {
    weeklyRanks[item.employeeId] = idx + 1;
  });

  // Monthly Rank
  const sortedMonthly = [...statsList].sort((a, b) => b.monthlyPoints - a.monthlyPoints || a.name.localeCompare(b.name));
  const monthlyRanks: Record<string, number> = {};
  sortedMonthly.forEach((item, idx) => {
    monthlyRanks[item.employeeId] = idx + 1;
  });

  return statsList.map(item => ({
    ...item,
    overallRank: overallRanks[item.employeeId],
    dailyRank: dailyRanks[item.employeeId],
    weeklyRank: weeklyRanks[item.employeeId],
    monthlyRank: monthlyRanks[item.employeeId],
  }));
};

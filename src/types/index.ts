/**
 * Type declarations for the FutureX Employee Performance application.
 */

export enum Department {
  Engineering = 'الهندسة والتطوير',
  Marketing = 'التسويق والمبيعات',
  HR = 'الموارد البشرية',
  Operations = 'العمليات والتشغيل',
  Finance = 'المالية والحسابات',
  Product = 'إدارة المنتجات',
}

export enum GoalStatus {
  NotStarted = 'لم تبدأ',
  InProgress = 'قيد العمل',
  Completed = 'مكتملة',
  Delayed = 'متأخرة',
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: Department;
  avatarUrl?: string;
  overallScore: number; // 0 to 100
  joiningDate: string;
  status: 'active' | 'inactive';
}

export interface PerformanceIndicator {
  id: string;
  name: string; // e.g., 'جودة الكود', 'التواصل الفعال'
  category: 'technical' | 'soft_skills' | 'productivity' | 'leadership';
  weight: number; // percentage, e.g., 20
  score: number; // 0 to 100
}

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  startDate: string;
  dueDate: string;
  progress: number; // 0 to 100
  status: GoalStatus;
  weight: number; // percentage
}

export interface Evaluation {
  id: string;
  employeeId: string;
  evaluatorId: string;
  evaluatorName: string;
  evaluationDate: string;
  period: string; // e.g., 'الربع الثاني 2026'
  score: number;
  strengths: string[];
  improvementAreas: string[];
  indicators: PerformanceIndicator[];
  comments: string;
}

export interface Feedback {
  id: string;
  employeeId: string;
  senderName: string;
  senderRole: string;
  date: string;
  content: string;
  type: 'praise' | 'constructive' | 'coaching';
}

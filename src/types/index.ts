export type Role = "admin" | "member";
export type TaskFrequency = "daily" | "weekly" | "once";
export type TaskCategory = "家务" | "好习惯" | "自定义";
export type TaskStatus = "completed" | "pending" | "rejected";
export type RedeemStatus = "pending" | "fulfilled" | "expired";
export type PointExpiry = "none" | "year_end";
export type RankType = "week" | "month" | "total";

export interface Member {
  id: string;
  name: string;
  avatar: string;
  role: Role;
  totalPoints: number;
  weeklyPoints: number;
  monthlyPoints: number;
  streak: number;
  lastActiveDate: string;
  wishlist: string[];
  titles: string[];
}

export interface Task {
  id: string;
  name: string;
  category: TaskCategory;
  points: number;
  frequency: TaskFrequency;
  createdBy: string;
  assignedTo: string | "all";
  description?: string;
  dueDate?: string;
  createdAt: string;
}

export interface TaskLog {
  id: string;
  taskId: string;
  memberId: string;
  date: string;
  status: TaskStatus;
  approvedBy?: string;
  rejectedReason?: string;
  completedAt: string;
}

export interface PointLog {
  id: string;
  memberId: string;
  amount: number;
  reason: string;
  balance: number;
  time: string;
  type: "earn" | "spend" | "bonus" | "penalty";
}

export interface Reward {
  id: string;
  name: string;
  points: number;
  stock: number;
  icon: string;
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface RedeemLog {
  id: string;
  memberId: string;
  rewardId: string;
  points: number;
  time: string;
  status: RedeemStatus;
  fulfilledAt?: string;
  fulfilledBy?: string;
}

export interface Settings {
  requireApproval: boolean;
  pointExpiry: PointExpiry;
  weekStart: number;
  lastResetDate: string;
}

export interface AppData {
  members: Member[];
  tasks: Task[];
  taskLogs: TaskLog[];
  pointLogs: PointLog[];
  rewards: Reward[];
  redeemLogs: RedeemLog[];
  settings: Settings;
  currentMemberId: string;
  isInitialized: boolean;
}

export interface Title {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (member: Member, stats: MemberStats) => boolean;
}

export interface MemberStats {
  totalTasks: number;
  choreTasks: number;
  habitTasks: number;
  totalRedeems: number;
  maxStreak: number;
}

export interface Notification {
  id: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  timestamp: number;
}

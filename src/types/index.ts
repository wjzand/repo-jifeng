export type Role = "admin" | "member";
export type TaskFrequency = "daily" | "weekly" | "once";
export type TaskCategory = "家务" | "好习惯" | "自定义";
export type TaskStatus = "completed" | "pending" | "rejected";
export type RedeemStatus = "pending" | "fulfilled" | "expired";
export type PointExpiry = "none" | "year_end";
export type RankType = "week" | "month" | "total";

export type ChallengeType = "speed" | "quantity" | "free";
export type ChallengeStatus = "pending" | "active" | "completed" | "rejected" | "expired";
export type ItemType = "double_points" | "skip_approval" | "skip_task";

export interface WheelPrize {
  id: string;
  name: string;
  type: "points" | "item" | "spin_again" | "none";
  value?: number;
  itemType?: ItemType;
  color: string;
  icon: string;
  weight: number;
}

export interface Item {
  id: string;
  memberId: string;
  type: ItemType;
  name: string;
  description: string;
  count: number;
  obtainedFrom: string;
  obtainedAt: string;
}

export interface Challenge {
  id: string;
  type: ChallengeType;
  title: string;
  initiatorId: string;
  opponentId: string;
  stake: number;
  taskId?: string;
  taskCategory?: TaskCategory;
  description?: string;
  status: ChallengeStatus;
  message?: string;
  initiatorCompletedAt?: string;
  opponentCompletedAt?: string;
  initiatorCount?: number;
  opponentCount?: number;
  winnerId?: string;
  endDate: string;
  createdAt: string;
  resolvedAt?: string;
  initiatorApplyVerdict?: boolean;
  opponentConfirmVerdict?: boolean;
  verdictReason?: string;
}

export interface SpinRecord {
  id: string;
  memberId: string;
  prizeId: string;
  prizeName: string;
  time: string;
}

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
  challengeWins: number;
  challengeLosses: number;
  challengeStreak: number;
}

export interface WheelDailyState {
  memberId: string;
  date: string;
  freeSpinsUsed: number;
  bonusSpins: number;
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
  challenges: Challenge[];
  items: Item[];
  spinRecords: SpinRecord[];
  wheelDailyStates: WheelDailyState[];
  lastWheelResetDate: string;
  tasksUsedInSpeedChallenge: { taskId: string; date: string; challengeId: string }[];
}

export interface Notification {
  id: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  timestamp: number;
}

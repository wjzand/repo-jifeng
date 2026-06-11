import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Member,
  Task,
  TaskLog,
  PointLog,
  Reward,
  RedeemLog,
  Settings,
  TaskStatus,
  TaskCategory,
  TaskFrequency,
  MemberStats,
  Notification,
  Challenge,
  ChallengeType,
  ChallengeStatus,
  Item,
  ItemType,
  WheelPrize,
  SpinRecord,
  WheelDailyState,
} from "@/types";
import {
  defaultMembers,
  defaultTasks,
  defaultTaskLogs,
  defaultPointLogs,
  defaultRewards,
  defaultRedeemLogs,
  defaultSettings,
  titleDefinitions,
  wheelPrizePool,
} from "@/data/mockData";

interface AppState {
  members: Member[];
  tasks: Task[];
  taskLogs: TaskLog[];
  pointLogs: PointLog[];
  rewards: Reward[];
  redeemLogs: RedeemLog[];
  settings: Settings;
  currentMemberId: string;
  isInitialized: boolean;
  notifications: Notification[];
  floatingPoints: { id: string; amount: number; x: number; y: number }[];
  challenges: Challenge[];
  items: Item[];
  spinRecords: SpinRecord[];
  wheelDailyStates: WheelDailyState[];
  lastWheelResetDate: string;
  tasksUsedInSpeedChallenge: { taskId: string; date: string; challengeId: string }[];

  initApp: () => void;
  setCurrentMember: (memberId: string) => void;
  addMember: (member: Omit<Member, "id" | "totalPoints" | "weeklyPoints" | "monthlyPoints" | "streak" | "lastActiveDate" | "wishlist" | "titles">) => void;
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  completeTask: (taskId: string, memberId: string, x?: number, y?: number, useDoublePoints?: boolean, useSkipApproval?: boolean) => { success: boolean; message: string };
  approveTask: (taskLogId: string, approved: boolean, reason?: string) => void;
  addReward: (reward: Omit<Reward, "id" | "createdAt">) => void;
  redeemReward: (rewardId: string, memberId: string) => { success: boolean; message: string };
  fulfillRedeem: (redeemLogId: string) => void;
  toggleWishlist: (memberId: string, rewardId: string) => void;
  adjustPoints: (memberId: string, amount: number, reason: string, type: "bonus" | "penalty") => void;
  updateSettings: (settings: Partial<Settings>) => void;
  addNotification: (message: string, type: Notification["type"]) => void;
  removeNotification: (id: string) => void;
  removeFloatingPoint: (id: string) => void;
  resetWeeklyData: () => void;
  updateStreak: (memberId: string) => void;
  getMemberStats: (memberId: string) => MemberStats;
  checkAndGrantTitles: (memberId: string) => string[];
  hasCompletedTaskToday: (taskId: string, memberId: string) => boolean;
  getTaskLogsForDate: (date: string, memberId?: string) => TaskLog[];
  getPendingApprovals: () => TaskLog[];
  getPendingRedeems: () => RedeemLog[];
  canRedeemWishlistItems: (memberId: string) => Reward[];

  createChallenge: (data: { type: ChallengeType; title: string; opponentId: string; stake: number; taskId?: string; taskCategory?: TaskCategory; description?: string; message?: string }) => { success: boolean; message: string };
  acceptChallenge: (challengeId: string) => { success: boolean; message: string };
  rejectChallenge: (challengeId: string) => void;
  completeChallengeTask: (challengeId: string, memberId: string) => void;
  applyVerdict: (challengeId: string, memberId: string, reason?: string) => void;
  confirmVerdict: (challengeId: string, memberId: string, confirm: boolean) => void;
  resolveChallenge: (challengeId: string, winnerId: string) => void;
  updateQuantityChallengeCount: (challengeId: string, memberId: string) => void;
  checkAndResolveChallenges: () => void;
  getActiveChallengesForMember: (memberId: string) => Challenge[];

  addItem: (memberId: string, type: ItemType, obtainedFrom: string) => void;
  useItem: (itemId: string, memberId: string) => { success: boolean; message: string };
  getItemsForMember: (memberId: string) => Item[];
  getItemCount: (memberId: string, type: ItemType) => number;
  useSkipTaskItem: (taskId: string, memberId: string) => { success: boolean; message: string };

  spinWheel: (memberId: string) => { success: boolean; message: string; prize?: WheelPrize };
  getAvailableSpins: (memberId: string) => number;
  resetWheelDailyState: () => void;
  grantBonusSpinForStreak: (memberId: string) => void;
  getWheelPrizePool: () => WheelPrize[];
}

const generateId = () => Math.random().toString(36).substring(2, 11);
const formatDate = (date: Date) => date.toISOString().split("T")[0];
const formatDateTime = (date: Date) => date.toISOString();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      members: [],
      tasks: [],
      taskLogs: [],
      pointLogs: [],
      rewards: [],
      redeemLogs: [],
      settings: defaultSettings,
      currentMemberId: "",
      isInitialized: false,
      notifications: [],
      floatingPoints: [],
      challenges: [],
      items: [],
      spinRecords: [],
      wheelDailyStates: [],
      lastWheelResetDate: formatDate(new Date()),
      tasksUsedInSpeedChallenge: [],

      initApp: () => {
        const state = get();
        if (state.isInitialized) return;

        set({
          members: defaultMembers,
          tasks: defaultTasks,
          taskLogs: defaultTaskLogs,
          pointLogs: defaultPointLogs,
          rewards: defaultRewards,
          redeemLogs: defaultRedeemLogs,
          settings: defaultSettings,
          currentMemberId: defaultMembers[0].id,
          isInitialized: true,
          challenges: [],
          items: [],
          spinRecords: [],
          wheelDailyStates: [],
          lastWheelResetDate: formatDate(new Date()),
          tasksUsedInSpeedChallenge: [],
        });

        get().resetWeeklyData();
        get().resetWheelDailyState();
      },

      setCurrentMember: (memberId: string) => {
        set({ currentMemberId: memberId });
      },

      addMember: (memberData) => {
        const newMember: Member = {
          ...memberData,
          id: generateId(),
          totalPoints: 50,
          weeklyPoints: 0,
          monthlyPoints: 0,
          streak: 0,
          lastActiveDate: formatDate(new Date()),
          wishlist: [],
          titles: [],
        };

        set((state) => ({
          members: [...state.members, newMember],
        }));

        const initialPointLog: PointLog = {
          id: generateId(),
          memberId: newMember.id,
          amount: 50,
          reason: "新成员注册奖励",
          balance: 50,
          time: formatDateTime(new Date()),
          type: "bonus",
        };

        set((state) => ({
          pointLogs: [...state.pointLogs, initialPointLog],
        }));

        get().addNotification(`欢迎 ${newMember.name} 加入积分家园！`, "success");
      },

      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: generateId(),
          createdAt: formatDateTime(new Date()),
        };

        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));

        get().addNotification(`任务"${newTask.name}"已添加`, "success");
      },

      completeTask: (taskId: string, memberId: string, x = 0, y = 0, useDoublePoints = false, useSkipApproval = false) => {
        const state = get();
        const task = state.tasks.find((t) => t.id === taskId);

        if (!task) {
          return { success: false, message: "任务不存在" };
        }

        if (state.hasCompletedTaskToday(taskId, memberId)) {
          return { success: false, message: "今天已经完成过这个任务啦" };
        }

        let actualPoints = task.points;
        let needApproval = state.settings.requireApproval;

        if (useDoublePoints) {
          const doubleItem = state.items.find(
            (i) => i.memberId === memberId && i.type === "double_points" && i.count > 0
          );
          if (doubleItem) {
            actualPoints = task.points * 2;
            set((prev) => ({
              items: prev.items.map((i) =>
                i.id === doubleItem.id ? { ...i, count: i.count - 1 } : i
              ),
            }));
          }
        }

        if (useSkipApproval && needApproval) {
          const skipItem = state.items.find(
            (i) => i.memberId === memberId && i.type === "skip_approval" && i.count > 0
          );
          if (skipItem) {
            needApproval = false;
            set((prev) => ({
              items: prev.items.map((i) =>
                i.id === skipItem.id ? { ...i, count: i.count - 1 } : i
              ),
            }));
          }
        }

        const status: TaskStatus = needApproval ? "pending" : "completed";

        const newTaskLog: TaskLog = {
          id: generateId(),
          taskId,
          memberId,
          date: formatDate(new Date()),
          status,
          completedAt: formatDateTime(new Date()),
        };

        set((prev) => ({
          taskLogs: [...prev.taskLogs, newTaskLog],
        }));

        const fpId = generateId();
        set((prev) => ({
          floatingPoints: [...prev.floatingPoints, { id: fpId, amount: actualPoints, x, y }],
        }));

        setTimeout(() => {
          get().removeFloatingPoint(fpId);
        }, 1500);

        if (!needApproval) {
          const member = state.members.find((m) => m.id === memberId);
          if (!member) return { success: false, message: "成员不存在" };

          const newBalance = member.totalPoints + actualPoints;

          const pointLog: PointLog = {
            id: generateId(),
            memberId,
            amount: actualPoints,
            reason: useDoublePoints ? `完成${task.name}(双倍)` : `完成${task.name}`,
            balance: newBalance,
            time: formatDateTime(new Date()),
            type: "earn",
          };

          set((prev) => ({
            members: prev.members.map((m) =>
              m.id === memberId
                ? {
                    ...m,
                    totalPoints: newBalance,
                    weeklyPoints: m.weeklyPoints + actualPoints,
                    monthlyPoints: m.monthlyPoints + actualPoints,
                    lastActiveDate: formatDate(new Date()),
                  }
                : m
            ),
            pointLogs: [...prev.pointLogs, pointLog],
          }));

          get().updateStreak(memberId);
          get().checkAndGrantTitles(memberId);

          get().updateQuantityChallengeCount("", memberId);

          const activeSpeedChallenges = state.challenges.filter(
            (c) =>
              c.status === "active" &&
              c.type === "speed" &&
              c.taskId === taskId &&
              (c.initiatorId === memberId || c.opponentId === memberId)
          );
          activeSpeedChallenges.forEach((c) => {
            get().completeChallengeTask(c.id, memberId);
          });

          const msg = useDoublePoints
            ? `+${actualPoints} 积分！双倍卡生效，完成了"${task.name}"`
            : useSkipApproval
            ? `+${actualPoints} 积分！免审核卡生效，完成了"${task.name}"`
            : `+${actualPoints} 积分！完成了"${task.name}"`;
          get().addNotification(msg, "success");
        } else {
          get().addNotification(`任务"${task.name}"已提交，等待审核`, "info");
        }

        return { success: true, message: "任务完成！" };
      },

      approveTask: (taskLogId: string, approved: boolean, reason?: string) => {
        const state = get();
        const taskLog = state.taskLogs.find((tl) => tl.id === taskLogId);
        if (!taskLog) return;

        const task = state.tasks.find((t) => t.id === taskLog.taskId);
        if (!task) return;

        const member = state.members.find((m) => m.id === taskLog.memberId);
        if (!member) return;

        const newStatus: TaskStatus = approved ? "completed" : "rejected";

        set((prev) => ({
          taskLogs: prev.taskLogs.map((tl) =>
            tl.id === taskLogId
              ? {
                  ...tl,
                  status: newStatus,
                  approvedBy: prev.currentMemberId,
                  rejectedReason: approved ? undefined : reason,
                }
              : tl
          ),
        }));

        if (approved) {
          const newBalance = member.totalPoints + task.points;

          const pointLog: PointLog = {
            id: generateId(),
            memberId: member.id,
            amount: task.points,
            reason: `完成${task.name}（审核通过）`,
            balance: newBalance,
            time: formatDateTime(new Date()),
            type: "earn",
          };

          set((prev) => ({
            members: prev.members.map((m) =>
              m.id === member.id
                ? {
                    ...m,
                    totalPoints: newBalance,
                    weeklyPoints: m.weeklyPoints + task.points,
                    monthlyPoints: m.monthlyPoints + task.points,
                  }
                : m
            ),
            pointLogs: [...prev.pointLogs, pointLog],
          }));

          get().updateStreak(member.id);
          get().checkAndGrantTitles(member.id);
          get().addNotification(`已批准 ${member.name} 的"${task.name}"，+${task.points}分`, "success");
        } else {
          get().addNotification(`已驳回 ${member.name} 的"${task.name}"${reason ? `：${reason}` : ""}`, "warning");
        }
      },

      addReward: (rewardData) => {
        const newReward: Reward = {
          ...rewardData,
          id: generateId(),
          createdAt: formatDateTime(new Date()),
        };

        set((state) => ({
          rewards: [...state.rewards, newReward],
        }));

        get().addNotification(`奖励"${newReward.name}"已添加`, "success");
      },

      redeemReward: (rewardId: string, memberId: string) => {
        const state = get();
        const reward = state.rewards.find((r) => r.id === rewardId);
        const member = state.members.find((m) => m.id === memberId);

        if (!reward || !member) {
          return { success: false, message: "奖励或成员不存在" };
        }

        if (member.totalPoints < reward.points) {
          return { success: false, message: "积分不足" };
        }

        if (reward.stock !== -1 && reward.stock <= 0) {
          return { success: false, message: "库存不足" };
        }

        const newBalance = member.totalPoints - reward.points;

        const redeemLog: RedeemLog = {
          id: generateId(),
          memberId,
          rewardId,
          points: reward.points,
          time: formatDateTime(new Date()),
          status: "pending",
        };

        const pointLog: PointLog = {
          id: generateId(),
          memberId,
          amount: -reward.points,
          reason: `兑换${reward.name}`,
          balance: newBalance,
          time: formatDateTime(new Date()),
          type: "spend",
        };

        set((prev) => ({
          members: prev.members.map((m) =>
            m.id === memberId ? { ...m, totalPoints: newBalance } : m
          ),
          rewards: prev.rewards.map((r) =>
            r.id === rewardId && r.stock !== -1 ? { ...r, stock: r.stock - 1 } : r
          ),
          redeemLogs: [...prev.redeemLogs, redeemLog],
          pointLogs: [...prev.pointLogs, pointLog],
        }));

        get().checkAndGrantTitles(memberId);
        return { success: true, message: "兑换成功！" };
      },

      fulfillRedeem: (redeemLogId: string) => {
        const state = get();
        const redeemLog = state.redeemLogs.find((rl) => rl.id === redeemLogId);
        if (!redeemLog) return;

        const reward = state.rewards.find((r) => r.id === redeemLog.rewardId);
        const member = state.members.find((m) => m.id === redeemLog.memberId);

        set((prev) => ({
          redeemLogs: prev.redeemLogs.map((rl) =>
            rl.id === redeemLogId
              ? {
                  ...rl,
                  status: "fulfilled",
                  fulfilledAt: formatDateTime(new Date()),
                  fulfilledBy: prev.currentMemberId,
                }
              : rl
          ),
        }));

        if (reward && member) {
          get().addNotification(`${member.name} 已领取"${reward.name}"`, "success");
        }
      },

      toggleWishlist: (memberId: string, rewardId: string) => {
        set((state) => ({
          members: state.members.map((m) => {
            if (m.id !== memberId) return m;
            const hasWishlist = m.wishlist.includes(rewardId);
            return {
              ...m,
              wishlist: hasWishlist
                ? m.wishlist.filter((id) => id !== rewardId)
                : [...m.wishlist, rewardId],
            };
          }),
        }));
      },

      adjustPoints: (memberId: string, amount: number, reason: string, type: "bonus" | "penalty") => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        if (!member) return;

        const actualAmount = type === "penalty" ? -Math.abs(amount) : Math.abs(amount);
        const newBalance = member.totalPoints + actualAmount;

        const pointLog: PointLog = {
          id: generateId(),
          memberId,
          amount: actualAmount,
          reason,
          balance: Math.max(0, newBalance),
          time: formatDateTime(new Date()),
          type,
        };

        set((prev) => ({
          members: prev.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  totalPoints: Math.max(0, newBalance),
                  weeklyPoints: Math.max(0, m.weeklyPoints + actualAmount),
                  monthlyPoints: Math.max(0, m.monthlyPoints + actualAmount),
                }
              : m
          ),
          pointLogs: [...prev.pointLogs, pointLog],
        }));

        get().addNotification(
          `${member.name} ${actualAmount >= 0 ? "+" : ""}${actualAmount} 积分：${reason}`,
          type === "bonus" ? "success" : "warning"
        );
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      addNotification: (message: string, type: Notification["type"]) => {
        const id = generateId();
        set((state) => ({
          notifications: [...state.notifications, { id, message, type, timestamp: Date.now() }],
        }));

        setTimeout(() => {
          get().removeNotification(id);
        }, 3000);
      },

      removeNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      removeFloatingPoint: (id: string) => {
        set((state) => ({
          floatingPoints: state.floatingPoints.filter((fp) => fp.id !== id),
        }));
      },

      resetWeeklyData: () => {
        const state = get();
        const today = new Date();
        const lastReset = new Date(state.settings.lastResetDate);
        const dayOfWeek = today.getDay();
        const weekStart = state.settings.weekStart;

        const daysSinceReset = Math.floor((today.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));
        const adjustedDay = (dayOfWeek - weekStart + 7) % 7;

        if (daysSinceReset >= 7 || adjustedDay === 0) {
          set((state) => ({
            members: state.members.map((m) => ({ ...m, weeklyPoints: 0 })),
            settings: { ...state.settings, lastResetDate: formatDate(today) },
          }));
        }

        if (today.getDate() === 1) {
          set((state) => ({
            members: state.members.map((m) => ({ ...m, monthlyPoints: 0 })),
          }));
        }

        if (state.settings.pointExpiry === "year_end" && today.getMonth() === 11 && today.getDate() === 31) {
          set((state) => ({
            members: state.members.map((m) => ({ ...m, totalPoints: 0, weeklyPoints: 0, monthlyPoints: 0 })),
          }));
          get().addNotification("新的一年，积分已清零！", "info");
        }
      },

      updateStreak: (memberId: string) => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        if (!member) return;

        const today = formatDate(new Date());
        const yesterday = formatDate(new Date(Date.now() - 86400000));
        const lastActive = member.lastActiveDate;

        let newStreak = member.streak;
        if (lastActive === yesterday) {
          newStreak += 1;
        } else if (lastActive !== today) {
          newStreak = 1;
        }

        if (newStreak === 7 || newStreak === 30) {
          const bonusAmount = newStreak === 7 ? 10 : 50;
          get().adjustPoints(memberId, bonusAmount, `连续${newStreak}天打卡奖励`, "bonus");
        }

        set((prev) => ({
          members: prev.members.map((m) =>
            m.id === memberId
              ? { ...m, streak: newStreak, lastActiveDate: today }
              : m
          ),
        }));

        get().grantBonusSpinForStreak(memberId);
      },

      getMemberStats: (memberId: string) => {
        const state = get();
        const memberTaskLogs = state.taskLogs.filter(
          (tl) => tl.memberId === memberId && tl.status === "completed"
        );

        const choreTasks = memberTaskLogs.filter((tl) => {
          const task = state.tasks.find((t) => t.id === tl.taskId);
          return task?.category === "家务";
        }).length;

        const habitTasks = memberTaskLogs.filter((tl) => {
          const task = state.tasks.find((t) => t.id === tl.taskId);
          return task?.category === "好习惯";
        }).length;

        const totalRedeems = state.redeemLogs.filter(
          (rl) => rl.memberId === memberId && rl.status === "fulfilled"
        ).length;

        const member = state.members.find((m) => m.id === memberId);

        const challengeWins = state.challenges.filter(
          (c) => c.status === "completed" && c.winnerId === memberId
        ).length;
        const challengeLosses = state.challenges.filter(
          (c) =>
            c.status === "completed" &&
            c.winnerId &&
            c.winnerId !== memberId &&
            (c.initiatorId === memberId || c.opponentId === memberId)
        ).length;

        let challengeStreak = 0;
        const sortedChallenges = [...state.challenges]
          .filter(
            (c) =>
              c.status === "completed" &&
              (c.initiatorId === memberId || c.opponentId === memberId)
          )
          .sort((a, b) =>
            new Date(b.resolvedAt || b.createdAt).getTime() -
            new Date(a.resolvedAt || a.createdAt).getTime()
          );
        for (let i = sortedChallenges.length - 1; i >= 0; i--) {
          if (sortedChallenges[i].winnerId === memberId) {
            challengeStreak++;
          } else {
            break;
          }
        }

        return {
          totalTasks: memberTaskLogs.length,
          choreTasks,
          habitTasks,
          totalRedeems,
          maxStreak: member?.streak || 0,
          challengeWins,
          challengeLosses,
          challengeStreak,
        };
      },

      checkAndGrantTitles: (memberId: string) => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        if (!member) return [];

        const stats = state.getMemberStats(memberId);
        const newTitles: string[] = [];

        if (member.totalPoints >= 100 && !member.titles.includes("t1")) {
          newTitles.push("t1");
        }
        if (stats.choreTasks >= 50 && !member.titles.includes("t2")) {
          newTitles.push("t2");
        }
        if (stats.habitTasks >= 30 && !member.titles.includes("t3")) {
          newTitles.push("t3");
        }
        if (stats.totalRedeems >= 5 && !member.titles.includes("t4")) {
          newTitles.push("t4");
        }
        if (stats.maxStreak >= 30 && !member.titles.includes("t5")) {
          newTitles.push("t5");
        }
        if (stats.challengeStreak >= 3 && !member.titles.includes("t6")) {
          newTitles.push("t6");
        }
        if (stats.challengeWins >= 10 && !member.titles.includes("t7")) {
          newTitles.push("t7");
        }

        if (newTitles.length > 0) {
          set((prev) => ({
            members: prev.members.map((m) =>
              m.id === memberId
                ? { ...m, titles: [...m.titles, ...newTitles] }
                : m
            ),
          }));

          newTitles.forEach((titleId) => {
            const title = titleDefinitions.find((t) => t.id === titleId);
            if (title) {
              get().addNotification(`🎉 恭喜获得称号：${title.name}！`, "success");
            }
          });
        }

        return newTitles;
      },

      hasCompletedTaskToday: (taskId: string, memberId: string) => {
        const state = get();
        const today = formatDate(new Date());
        return state.taskLogs.some(
          (tl) =>
            tl.taskId === taskId &&
            tl.memberId === memberId &&
            tl.date === today &&
            tl.status !== "rejected"
        );
      },

      getTaskLogsForDate: (date: string, memberId?: string) => {
        const state = get();
        return state.taskLogs.filter((tl) => {
          const matchesDate = tl.date === date;
          const matchesMember = memberId ? tl.memberId === memberId : true;
          return matchesDate && matchesMember;
        });
      },

      getPendingApprovals: () => {
        return get().taskLogs.filter((tl) => tl.status === "pending");
      },

      getPendingRedeems: () => {
        return get().redeemLogs.filter((rl) => rl.status === "pending");
      },

      canRedeemWishlistItems: (memberId: string) => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        if (!member) return [];

        return state.rewards.filter(
          (r) => member.wishlist.includes(r.id) && member.totalPoints >= r.points
        );
      },

      createChallenge: (data) => {
        const state = get();
        const initiator = state.members.find((m) => m.id === state.currentMemberId);
        const opponent = state.members.find((m) => m.id === data.opponentId);

        if (!initiator || !opponent) {
          return { success: false, message: "成员不存在" };
        }

        if (initiator.totalPoints < data.stake) {
          return { success: false, message: "发起方积分不足，无法设置赌注" };
        }
        if (opponent.totalPoints < data.stake) {
          return { success: false, message: "对方积分不足，无法设置此赌注" };
        }

        if (data.type === "speed" && data.taskId) {
          const today = formatDate(new Date());
          const used = state.tasksUsedInSpeedChallenge.find(
            (u) => u.taskId === data.taskId && u.date === today
          );
          if (used) {
            return { success: false, message: "该任务今天已被用于其他竞速挑战" };
          }
        }

        const endDate = new Date();
        if (data.type === "quantity") {
          endDate.setHours(23, 59, 59, 999);
        } else {
          endDate.setDate(endDate.getDate() + 1);
        }

        const newChallenge: Challenge = {
          id: generateId(),
          type: data.type,
          title: data.title,
          initiatorId: state.currentMemberId,
          opponentId: data.opponentId,
          stake: data.stake,
          taskId: data.taskId,
          taskCategory: data.taskCategory,
          description: data.description,
          status: "pending",
          message: data.message,
          initiatorCount: data.type === "quantity" ? 0 : undefined,
          opponentCount: data.type === "quantity" ? 0 : undefined,
          endDate: formatDateTime(endDate),
          createdAt: formatDateTime(new Date()),
        };

        set((prev) => ({
          challenges: [...prev.challenges, newChallenge],
          tasksUsedInSpeedChallenge:
            data.type === "speed" && data.taskId
              ? [
                  ...prev.tasksUsedInSpeedChallenge,
                  { taskId: data.taskId, date: formatDate(new Date()), challengeId: newChallenge.id },
                ]
              : prev.tasksUsedInSpeedChallenge,
        }));

        get().addNotification(`已向 ${opponent.name} 发起挑战！`, "success");
        return { success: true, message: "挑战发起成功！" };
      },

      acceptChallenge: (challengeId) => {
        const state = get();
        const challenge = state.challenges.find((c) => c.id === challengeId);
        if (!challenge) return { success: false, message: "挑战不存在" };

        const opponent = state.members.find((m) => m.id === challenge.opponentId);
        if (!opponent || opponent.totalPoints < challenge.stake) {
          return { success: false, message: "积分不足，无法应战" };
        }

        set((prev) => ({
          challenges: prev.challenges.map((c) =>
            c.id === challengeId ? { ...c, status: "active" } : c
          ),
        }));

        const initiator = state.members.find((m) => m.id === challenge.initiatorId);
        get().addNotification(`${opponent.name} 接受了挑战！`, "success");
        if (initiator) {
          get().addNotification(`你与 ${initiator.name} 的挑战已开始！`, "info");
        }
        return { success: true, message: "应战成功！" };
      },

      rejectChallenge: (challengeId) => {
        set((prev) => ({
          challenges: prev.challenges.map((c) =>
            c.id === challengeId ? { ...c, status: "rejected" } : c
          ),
        }));
        get().addNotification("已拒绝挑战", "info");
      },

      completeChallengeTask: (challengeId, memberId) => {
        const state = get();
        const challenge = state.challenges.find((c) => c.id === challengeId);
        if (!challenge || challenge.type !== "speed") return;

        const now = formatDateTime(new Date());

        set((prev) => ({
          challenges: prev.challenges.map((c) => {
            if (c.id !== challengeId) return c;
            const updated = { ...c };
            if (c.initiatorId === memberId && !c.initiatorCompletedAt) {
              updated.initiatorCompletedAt = now;
            } else if (c.opponentId === memberId && !c.opponentCompletedAt) {
              updated.opponentCompletedAt = now;
            }
            return updated;
          }),
        }));

        setTimeout(() => {
          get().checkAndResolveChallenges();
        }, 100);
      },

      updateQuantityChallengeCount: (challengeId: string, memberId: string) => {
        const state = get();
        const today = formatDate(new Date());
        const taskLogsToday = state.getTaskLogsForDate(today, memberId).filter(
          (tl) => tl.status === "completed"
        );

        let activeQuantityChallenges;
        if (challengeId) {
          activeQuantityChallenges = state.challenges.filter(
            (c) =>
              c.id === challengeId &&
              c.status === "active" &&
              c.type === "quantity" &&
              (c.initiatorId === memberId || c.opponentId === memberId)
          );
        } else {
          activeQuantityChallenges = state.challenges.filter(
            (c) =>
              c.status === "active" &&
              c.type === "quantity" &&
              (c.initiatorId === memberId || c.opponentId === memberId)
          );
        }

        if (activeQuantityChallenges.length === 0) return;

        set((prev) => ({
          challenges: prev.challenges.map((c) => {
            if (!activeQuantityChallenges.find((ac) => ac.id === c.id)) return c;
            const categoryTasks = taskLogsToday.filter((tl) => {
              const task = state.tasks.find((t) => t.id === tl.taskId);
              return !c.taskCategory || task?.category === c.taskCategory;
            }).length;

            return {
              ...c,
              initiatorCount: c.initiatorId === memberId ? categoryTasks : c.initiatorCount,
              opponentCount: c.opponentId === memberId ? categoryTasks : c.opponentCount,
            };
          }),
        }));
      },

      applyVerdict: (challengeId, memberId, reason) => {
        set((prev) => ({
          challenges: prev.challenges.map((c) =>
            c.id === challengeId && c.initiatorId === memberId
              ? { ...c, initiatorApplyVerdict: true, verdictReason: reason }
              : c
          ),
        }));
        get().addNotification("已申请裁决，等待对方确认", "info");
      },

      confirmVerdict: (challengeId, memberId, confirm) => {
        const state = get();
        const challenge = state.challenges.find((c) => c.id === challengeId);
        if (!challenge) return;

        if (confirm) {
          const winnerId = challenge.initiatorId;
          get().resolveChallenge(challengeId, winnerId);
        } else {
          set((prev) => ({
            challenges: prev.challenges.map((c) =>
              c.id === challengeId ? { ...c, initiatorApplyVerdict: false, verdictReason: undefined } : c
            ),
          }));
          get().addNotification("裁决被拒绝，请协商后重新申请", "warning");
        }
      },

      resolveChallenge: (challengeId, winnerId) => {
        const state = get();
        const challenge = state.challenges.find((c) => c.id === challengeId);
        if (!challenge || challenge.status !== "active") return;

        const loserId = winnerId === challenge.initiatorId ? challenge.opponentId : challenge.initiatorId;
        const winner = state.members.find((m) => m.id === winnerId);
        const loser = state.members.find((m) => m.id === loserId);
        const stake = challenge.stake;

        if (winner && loser) {
          const winnerNewBalance = winner.totalPoints + stake;
          const loserNewBalance = Math.max(0, loser.totalPoints - stake);

          const winnerLog: PointLog = {
            id: generateId(),
            memberId: winnerId,
            amount: stake,
            reason: `挑战胜利：${challenge.title}`,
            balance: winnerNewBalance,
            time: formatDateTime(new Date()),
            type: "bonus",
          };
          const loserLog: PointLog = {
            id: generateId(),
            memberId: loserId,
            amount: -stake,
            reason: `挑战失败：${challenge.title}`,
            balance: loserNewBalance,
            time: formatDateTime(new Date()),
            type: "penalty",
          };

          set((prev) => ({
            members: prev.members.map((m) => {
              if (m.id === winnerId) {
                return {
                  ...m,
                  totalPoints: winnerNewBalance,
                  weeklyPoints: m.weeklyPoints + stake,
                  monthlyPoints: m.monthlyPoints + stake,
                };
              }
              if (m.id === loserId) {
                return {
                  ...m,
                  totalPoints: loserNewBalance,
                  weeklyPoints: Math.max(0, m.weeklyPoints - stake),
                  monthlyPoints: Math.max(0, m.monthlyPoints - stake),
                };
              }
              return m;
            }),
            pointLogs: [...prev.pointLogs, winnerLog, loserLog],
          }));

          get().checkAndGrantTitles(winnerId);
        }

        set((prev) => ({
          challenges: prev.challenges.map((c) =>
            c.id === challengeId
              ? { ...c, status: "completed", winnerId, resolvedAt: formatDateTime(new Date()) }
              : c
          ),
        }));

        const winnerMember = state.members.find((m) => m.id === winnerId);
        if (winnerMember) {
          get().addNotification(`🎉 ${winnerMember.name} 赢得挑战！+${stake}积分`, "success");
        }
      },

      checkAndResolveChallenges: () => {
        const state = get();
        const now = new Date();

        state.challenges.forEach((challenge) => {
          if (challenge.status !== "active") return;

          if (challenge.type === "speed" && challenge.taskId) {
            const initiatorDone = !!challenge.initiatorCompletedAt;
            const opponentDone = !!challenge.opponentCompletedAt;

            if (initiatorDone && opponentDone) {
              const initTime = new Date(challenge.initiatorCompletedAt!).getTime();
              const oppTime = new Date(challenge.opponentCompletedAt!).getTime();
              const winnerId = initTime <= oppTime ? challenge.initiatorId : challenge.opponentId;
              get().resolveChallenge(challenge.id, winnerId);
            } else if (initiatorDone && !opponentDone) {
              const oneHour = 60 * 60 * 1000;
              if (now.getTime() - new Date(challenge.initiatorCompletedAt!).getTime() > oneHour) {
                get().resolveChallenge(challenge.id, challenge.initiatorId);
              }
            } else if (opponentDone && !initiatorDone) {
              const oneHour = 60 * 60 * 1000;
              if (now.getTime() - new Date(challenge.opponentCompletedAt!).getTime() > oneHour) {
                get().resolveChallenge(challenge.id, challenge.opponentId);
              }
            }
          }

          if (new Date(challenge.endDate).getTime() < now.getTime()) {
            if (challenge.type === "quantity") {
              const initCount = challenge.initiatorCount || 0;
              const oppCount = challenge.opponentCount || 0;
              if (initCount > oppCount) {
                get().resolveChallenge(challenge.id, challenge.initiatorId);
              } else if (oppCount > initCount) {
                get().resolveChallenge(challenge.id, challenge.opponentId);
              } else {
                set((prev) => ({
                  challenges: prev.challenges.map((c) =>
                    c.id === challenge.id
                      ? { ...c, status: "expired", resolvedAt: formatDateTime(new Date()) }
                      : c
                  ),
                }));
                get().addNotification(`挑战"${challenge.title}"平局，赌注退回`, "info");
              }
            } else if (challenge.type === "speed") {
              const initiatorDone = !!challenge.initiatorCompletedAt;
              const opponentDone = !!challenge.opponentCompletedAt;
              if (initiatorDone && !opponentDone) {
                get().resolveChallenge(challenge.id, challenge.initiatorId);
              } else if (opponentDone && !initiatorDone) {
                get().resolveChallenge(challenge.id, challenge.opponentId);
              } else if (!initiatorDone && !opponentDone) {
                set((prev) => ({
                  challenges: prev.challenges.map((c) =>
                    c.id === challenge.id
                      ? { ...c, status: "expired", resolvedAt: formatDateTime(new Date()) }
                      : c
                  ),
                }));
              }
            }
          }
        });
      },

      getActiveChallengesForMember: (memberId) => {
        get().checkAndResolveChallenges();
        return get().challenges.filter(
          (c) =>
            (c.initiatorId === memberId || c.opponentId === memberId) &&
            (c.status === "active" || c.status === "pending")
        );
      },

      addItem: (memberId, type, obtainedFrom) => {
        const state = get();
        const existing = state.items.find((i) => i.memberId === memberId && i.type === type);
        if (existing && existing.count >= 99) return;

        const names: Record<ItemType, string> = {
          double_points: "双倍积分卡",
          skip_approval: "免审核卡",
          skip_task: "免做卡",
        };
        const descs: Record<ItemType, string> = {
          double_points: "下次完成任务时积分翻倍",
          skip_approval: "任务直接通过审核",
          skip_task: "免除一个日常任务并获得基础积分",
        };

        if (existing) {
          set((prev) => ({
            items: prev.items.map((i) =>
              i.id === existing.id ? { ...i, count: i.count + 1 } : i
            ),
          }));
        } else {
          const newItem: Item = {
            id: generateId(),
            memberId,
            type,
            name: names[type],
            description: descs[type],
            count: 1,
            obtainedFrom,
            obtainedAt: formatDateTime(new Date()),
          };
          set((prev) => ({ items: [...prev.items, newItem] }));
        }
      },

      useItem: (itemId, memberId) => {
        const state = get();
        const item = state.items.find((i) => i.id === itemId);
        if (!item || item.memberId !== memberId || item.count <= 0) {
          return { success: false, message: "道具不存在或已用完" };
        }
        set((prev) => ({
          items: prev.items.map((i) => (i.id === itemId ? { ...i, count: i.count - 1 } : i)),
        }));
        return { success: true, message: "道具使用成功" };
      },

      getItemsForMember: (memberId) => {
        return get().items.filter((i) => i.memberId === memberId && i.count > 0);
      },

      getItemCount: (memberId, type) => {
        return get()
          .items.filter((i) => i.memberId === memberId && i.type === type)
          .reduce((sum, i) => sum + i.count, 0);
      },

      useSkipTaskItem: (taskId, memberId) => {
        const state = get();
        const task = state.tasks.find((t) => t.id === taskId);
        if (!task) return { success: false, message: "任务不存在" };

        if (state.hasCompletedTaskToday(taskId, memberId)) {
          return { success: false, message: "今天已经完成过这个任务了" };
        }

        const skipItem = state.items.find(
          (i) => i.memberId === memberId && i.type === "skip_task" && i.count > 0
        );
        if (!skipItem) return { success: false, message: "没有可用的免做卡" };

        set((prev) => ({
          items: prev.items.map((i) => (i.id === skipItem.id ? { ...i, count: i.count - 1 } : i)),
        }));

        return state.completeTask(taskId, memberId, 0, 0, false, true);
      },

      getWheelPrizePool: () => wheelPrizePool,

      getAvailableSpins: (memberId) => {
        get().resetWheelDailyState();
        const state = get();
        const today = formatDate(new Date());
        const dailyState = state.wheelDailyStates.find(
          (s) => s.memberId === memberId && s.date === today
        );
        if (!dailyState) return 1;
        const free = Math.max(0, 1 - dailyState.freeSpinsUsed);
        return free + dailyState.bonusSpins;
      },

      resetWheelDailyState: () => {
        const state = get();
        const today = formatDate(new Date());
        if (state.lastWheelResetDate === today) return;

        set({
          wheelDailyStates: state.wheelDailyStates.map((s) => ({
            ...s,
            date: today,
            freeSpinsUsed: 0,
            bonusSpins: Math.min(2, s.bonusSpins),
          })),
          lastWheelResetDate: today,
        });
      },

      grantBonusSpinForStreak: (memberId) => {
        const state = get();
        const member = state.members.find((m) => m.id === memberId);
        if (!member) return;

        if (member.streak > 0 && member.streak % 7 === 0) {
          const today = formatDate(new Date());
          const existing = state.wheelDailyStates.find(
            (s) => s.memberId === memberId && s.date === today
          );

          if (existing) {
            set((prev) => ({
              wheelDailyStates: prev.wheelDailyStates.map((s) =>
                s.memberId === memberId && s.date === today
                  ? { ...s, bonusSpins: Math.min(2, s.bonusSpins + 1) }
                  : s
              ),
            }));
          } else {
            const newState: WheelDailyState = {
              memberId,
              date: today,
              freeSpinsUsed: 0,
              bonusSpins: 1,
            };
            set((prev) => ({ wheelDailyStates: [...prev.wheelDailyStates, newState] }));
          }
          get().addNotification("🎡 连续打卡7天，获得一次额外转盘机会！", "success");
        }
      },

      spinWheel: (memberId) => {
        const state = get();
        const availableSpins = state.getAvailableSpins(memberId);
        if (availableSpins <= 0) {
          return { success: false, message: "今日转盘次数已用完，明天再来吧！" };
        }

        const today = formatDate(new Date());
        const dailyState = state.wheelDailyStates.find(
          (s) => s.memberId === memberId && s.date === today
        );

        if (!dailyState) {
          const newState: WheelDailyState = {
            memberId,
            date: today,
            freeSpinsUsed: 1,
            bonusSpins: 0,
          };
          set((prev) => ({ wheelDailyStates: [...prev.wheelDailyStates, newState] }));
        } else {
          if (dailyState.freeSpinsUsed < 1) {
            set((prev) => ({
              wheelDailyStates: prev.wheelDailyStates.map((s) =>
                s.memberId === memberId && s.date === today
                  ? { ...s, freeSpinsUsed: s.freeSpinsUsed + 1 }
                  : s
              ),
            }));
          } else {
            set((prev) => ({
              wheelDailyStates: prev.wheelDailyStates.map((s) =>
                s.memberId === memberId && s.date === today
                  ? { ...s, bonusSpins: Math.max(0, s.bonusSpins - 1) }
                  : s
              ),
            }));
          }
        }

        const totalWeight = wheelPrizePool.reduce((sum, p) => sum + p.weight, 0);
        let random = Math.random() * totalWeight;
        let selectedPrize = wheelPrizePool[0];
        for (const prize of wheelPrizePool) {
          random -= prize.weight;
          if (random <= 0) {
            selectedPrize = prize;
            break;
          }
        }

        const spinRecord: SpinRecord = {
          id: generateId(),
          memberId,
          prizeId: selectedPrize.id,
          prizeName: selectedPrize.name,
          time: formatDateTime(new Date()),
        };
        set((prev) => ({ spinRecords: [...prev.spinRecords, spinRecord] }));

        if (selectedPrize.type === "points" && selectedPrize.value) {
          get().adjustPoints(memberId, selectedPrize.value, `转盘奖励：${selectedPrize.name}`, "bonus");
        } else if (selectedPrize.type === "item" && selectedPrize.itemType) {
          get().addItem(memberId, selectedPrize.itemType, "幸运大转盘");
          get().addNotification(`🎁 获得道具：${selectedPrize.name}！`, "success");
        } else if (selectedPrize.type === "spin_again") {
          const state2 = get();
          const existing = state2.wheelDailyStates.find(
            (s) => s.memberId === memberId && s.date === today
          );
          if (existing) {
            set((prev) => ({
              wheelDailyStates: prev.wheelDailyStates.map((s) =>
                s.memberId === memberId && s.date === today
                  ? { ...s, bonusSpins: Math.min(2, s.bonusSpins + 1) }
                  : s
              ),
            }));
          }
          get().addNotification("🎡 再转一次！", "success");
        } else if (selectedPrize.type === "none") {
          get().addNotification("谢谢参与，下次好运！", "info");
        }

        return { success: true, message: "转盘成功", prize: selectedPrize };
      },
    }),
    {
      name: "jifen-jiayuan-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        members: state.members,
        tasks: state.tasks,
        taskLogs: state.taskLogs,
        pointLogs: state.pointLogs,
        rewards: state.rewards,
        redeemLogs: state.redeemLogs,
        settings: state.settings,
        currentMemberId: state.currentMemberId,
        isInitialized: state.isInitialized,
        challenges: state.challenges,
        items: state.items,
        spinRecords: state.spinRecords,
        wheelDailyStates: state.wheelDailyStates,
        lastWheelResetDate: state.lastWheelResetDate,
        tasksUsedInSpeedChallenge: state.tasksUsedInSpeedChallenge,
      }),
    }
  )
);

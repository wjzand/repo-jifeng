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

  initApp: () => void;
  setCurrentMember: (memberId: string) => void;
  addMember: (member: Omit<Member, "id" | "totalPoints" | "weeklyPoints" | "monthlyPoints" | "streak" | "lastActiveDate" | "wishlist" | "titles">) => void;
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  completeTask: (taskId: string, memberId: string, x?: number, y?: number) => { success: boolean; message: string };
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
        });

        get().resetWeeklyData();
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

      completeTask: (taskId: string, memberId: string, x = 0, y = 0) => {
        const state = get();
        const task = state.tasks.find((t) => t.id === taskId);

        if (!task) {
          return { success: false, message: "任务不存在" };
        }

        if (state.hasCompletedTaskToday(taskId, memberId)) {
          return { success: false, message: "今天已经完成过这个任务啦" };
        }

        const status: TaskStatus = state.settings.requireApproval ? "pending" : "completed";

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
          floatingPoints: [...prev.floatingPoints, { id: fpId, amount: task.points, x, y }],
        }));

        setTimeout(() => {
          get().removeFloatingPoint(fpId);
        }, 1500);

        if (!state.settings.requireApproval) {
          const member = state.members.find((m) => m.id === memberId);
          if (!member) return { success: false, message: "成员不存在" };

          const newBalance = member.totalPoints + task.points;

          const pointLog: PointLog = {
            id: generateId(),
            memberId,
            amount: task.points,
            reason: `完成${task.name}`,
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
                    weeklyPoints: m.weeklyPoints + task.points,
                    monthlyPoints: m.monthlyPoints + task.points,
                    lastActiveDate: formatDate(new Date()),
                  }
                : m
            ),
            pointLogs: [...prev.pointLogs, pointLog],
          }));

          get().updateStreak(memberId);
          get().checkAndGrantTitles(memberId);

          get().addNotification(`+${task.points} 积分！完成了"${task.name}"`, "success");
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

        return {
          totalTasks: memberTaskLogs.length,
          choreTasks,
          habitTasks,
          totalRedeems,
          maxStreak: member?.streak || 0,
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
      }),
    }
  )
);

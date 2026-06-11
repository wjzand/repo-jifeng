import { useState, useEffect } from "react";
import { Flame, CheckCircle2, Clock, Gift, Plus, Crown, UserPlus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Empty from "@/components/Empty";
import { avatarList } from "@/data/mockData";
import type { TaskCategory } from "@/types";
import SettingsModal from "@/components/SettingsModal";

const formatDate = (date: Date) => date.toISOString().split("T")[0];

export default function Home() {
  const {
    members,
    tasks,
    taskLogs,
    currentMemberId,
    setCurrentMember,
    completeTask,
    addMember,
    canRedeemWishlistItems,
    getPendingApprovals,
    getPendingRedeems,
    hasCompletedTaskToday,
    initApp,
    isInitialized,
  } = useAppStore();

  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberAvatar, setNewMemberAvatar] = useState(avatarList[0]);
  const [showWishlistAlert, setShowWishlistAlert] = useState(false);
  const [availableWishlistItems, setAvailableWishlistItems] = useState<any[]>([]);

  const currentMember = members.find((m) => m.id === currentMemberId);
  const isAdmin = currentMember?.role === "admin";
  const pendingApprovals = getPendingApprovals();
  const pendingRedeems = getPendingRedeems();

  useEffect(() => {
    if (!isInitialized) {
      initApp();
    }
  }, [isInitialized, initApp]);

  useEffect(() => {
    if (currentMember) {
      const items = canRedeemWishlistItems(currentMemberId);
      if (items.length > 0) {
        setAvailableWishlistItems(items);
        setShowWishlistAlert(true);
      }
    }
  }, [currentMemberId, currentMember, canRedeemWishlistItems]);

  const today = formatDate(new Date());
  const myTasks = tasks.filter(
    (t) => t.assignedTo === "all" || t.assignedTo === currentMemberId
  );

  const todayTaskLogs = taskLogs.filter(
    (tl) => tl.date === today && tl.memberId === currentMemberId && tl.status !== "rejected"
  );

  const completedTaskIds = todayTaskLogs.map((tl) => tl.taskId);
  const completedCount = myTasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const totalCount = myTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const categoryStats: Record<TaskCategory, { total: number; completed: number }> = {
    "家务": { total: 0, completed: 0 },
    "好习惯": { total: 0, completed: 0 },
    "自定义": { total: 0, completed: 0 },
  };

  myTasks.forEach((t) => {
    categoryStats[t.category].total++;
    if (completedTaskIds.includes(t.id)) {
      categoryStats[t.category].completed++;
    }
  });

  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    addMember({
      name: newMemberName.trim(),
      avatar: newMemberAvatar,
      role: "member",
    });
    setNewMemberName("");
    setNewMemberAvatar(avatarList[0]);
    setShowAddMember(false);
  };

  const handleCompleteTask = (taskId: string, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    completeTask(taskId, currentMemberId, rect.left + rect.width / 2, rect.top);
  };

  if (!currentMember) return null;

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 px-4 pt-8 pb-16 rounded-b-[2.5rem] shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">积分家园</h1>
            <p className="text-orange-100 text-sm mt-1">一起做家务，快乐赚积分</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (pendingApprovals.length > 0 || pendingRedeems.length > 0) && (
              <div className="relative">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold">
                  {pendingApprovals.length + pendingRedeems.length}
                </div>
              </div>
            )}
            <SettingsModal />
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <Avatar avatar={currentMember.avatar} name={currentMember.name} size="lg" showBorder />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{currentMember.name}</h2>
                {isAdmin && (
                  <div className="px-2 py-0.5 bg-yellow-400 rounded-full flex items-center gap-1">
                    <Crown className="w-3 h-3 text-yellow-800" />
                    <span className="text-xs font-bold text-yellow-800">管理员</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 text-orange-100">
                <Flame className="w-4 h-4 text-orange-300" />
                <span className="text-sm">连续打卡 {currentMember.streak} 天</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-white">{currentMember.totalPoints}</div>
              <div className="text-orange-100 text-sm">总积分</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-orange-100 text-xs mb-1">本周获得</div>
              <div className="text-xl font-bold text-white">+{currentMember.weeklyPoints}</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-orange-100 text-xs mb-1">本月获得</div>
              <div className="text-xl font-bold text-white">+{currentMember.monthlyPoints}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-10">
        <div className="bg-white rounded-2xl p-4 shadow-lg mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">家庭成员</h3>
            <button
              onClick={() => setShowAddMember(true)}
              className="flex items-center gap-1 text-orange-500 text-sm font-medium"
            >
              <UserPlus className="w-4 h-4" />
              添加
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => setCurrentMember(member.id)}
                className="flex flex-col items-center gap-1 min-w-[64px] transition-transform active:scale-95"
              >
                <div className="relative">
                  <Avatar
                    avatar={member.avatar}
                    name={member.name}
                    size="md"
                    className={member.id === currentMemberId ? "ring-4 ring-orange-400" : ""}
                  />
                  {member.id === currentMemberId && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <span className={`text-xs font-medium ${member.id === currentMemberId ? "text-orange-600" : "text-gray-500"}`}>
                  {member.name}
                </span>
                <span className="text-xs font-bold text-orange-500">{member.totalPoints}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-lg mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">今日任务进度</h3>
            <span className="text-sm text-gray-500">
              {completedCount}/{totalCount} 个任务
            </span>
          </div>

          <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {myTasks.length === 0 ? (
            <Empty
              icon={<CheckCircle2 />}
              title="还没有任务"
              description="快去任务页面添加一些任务吧"
            />
          ) : (
            <div className="space-y-2">
              {myTasks.slice(0, 4).map((task) => {
                const isCompleted = completedTaskIds.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
                  >
                    <button
                      onClick={(e) => !isCompleted && handleCompleteTask(task.id, e)}
                      disabled={isCompleted}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isCompleted
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300 hover:border-orange-400"
                      }`}
                    >
                      {isCompleted && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${isCompleted ? "text-gray-400 line-through" : "text-gray-700"}`}>
                          {task.name}
                        </span>
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-xs rounded-full font-medium">
                          +{task.points}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {task.category} · {task.frequency === "daily" ? "每日" : task.frequency === "weekly" ? "每周" : "一次性"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {(["家务", "好习惯", "自定义"] as TaskCategory[]).map((cat) => (
            <div key={cat} className="bg-white rounded-xl p-4 shadow-md text-center">
              <div className="text-2xl font-bold text-orange-500">
                {categoryStats[cat].completed}/{categoryStats[cat].total}
              </div>
              <div className="text-xs text-gray-500 mt-1">{cat}</div>
            </div>
          ))}
        </div>

        {isAdmin && (pendingApprovals.length > 0 || pendingRedeems.length > 0) && (
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 shadow-lg mb-4">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              待处理事项
            </h3>
            {pendingApprovals.length > 0 && (
              <div className="bg-white/20 rounded-xl p-3 mb-2">
                <div className="text-white/90 text-sm">
                  {pendingApprovals.length} 个任务等待审核
                </div>
              </div>
            )}
            {pendingRedeems.length > 0 && (
              <div className="bg-white/20 rounded-xl p-3">
                <div className="text-white/90 text-sm">
                  {pendingRedeems.length} 个兑换等待发放
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="添加家庭成员">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择头像</label>
            <div className="flex gap-2 flex-wrap">
              {avatarList.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => setNewMemberAvatar(avatar)}
                  className={`transition-transform ${
                    newMemberAvatar === avatar ? "scale-110 ring-2 ring-orange-500 rounded-full" : ""
                  }`}
                >
                  <Avatar avatar={avatar} name="" size="md" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">昵称</label>
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="请输入昵称"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
              maxLength={10}
            />
          </div>
          <div className="bg-orange-50 rounded-xl p-3">
            <div className="flex items-center gap-2 text-sm text-orange-700">
              <Gift className="w-4 h-4" />
              <span>新成员将获得 50 积分初始奖励</span>
            </div>
          </div>
          <Button onClick={handleAddMember} disabled={!newMemberName.trim()} className="w-full">
            <Plus className="w-5 h-5" />
            添加成员
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={showWishlistAlert}
        onClose={() => setShowWishlistAlert(false)}
        title="🎉 心愿单提醒"
      >
        <div className="space-y-4">
          <p className="text-gray-600">你有心愿单中的奖励可以兑换啦！</p>
          {availableWishlistItems.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl">
              <Gift className="w-8 h-8 text-orange-500" />
              <div className="flex-1">
                <div className="font-medium text-gray-800">{item.name}</div>
                <div className="text-sm text-orange-600">{item.points} 积分</div>
              </div>
            </div>
          ))}
          <Button onClick={() => setShowWishlistAlert(false)} className="w-full">
            去兑换看看
          </Button>
        </div>
      </Modal>
    </div>
  );
}

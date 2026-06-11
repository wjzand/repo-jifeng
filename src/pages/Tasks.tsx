import { useState } from "react";
import {
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  History,
  Calendar,
  Sparkles,
  ShieldCheck,
  Ticket,
  Trash2,
  ChevronRight,
  Filter,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Empty from "@/components/Empty";
import type { TaskCategory, TaskFrequency } from "@/types";

const formatDate = (date: Date) => date.toISOString().split("T")[0];
const formatDateTime = (dt: string) => {
  const date = new Date(dt);
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
};

const categoryColors: Record<TaskCategory, string> = {
  "家务": "bg-blue-100 text-blue-600",
  "好习惯": "bg-green-100 text-green-600",
  "自定义": "bg-purple-100 text-purple-600",
};

export default function Tasks() {
  const {
    members,
    tasks,
    taskLogs,
    pointLogs,
    currentMemberId,
    completeTask,
    addTask,
    approveTask,
    getPendingApprovals,
    hasCompletedTaskToday,
    getItemCount,
    useSkipTaskItem,
    settings,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"tasks" | "logs" | "pending">("tasks");
  const [filterCategory, setFilterCategory] = useState<TaskCategory | "all">("all");
  const [showAddTask, setShowAddTask] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showDoublePointsModal, setShowDoublePointsModal] = useState<string | null>(null);
  const [pendingTaskClick, setPendingTaskClick] = useState<{ taskId: string; e: React.MouseEvent; useSkipApproval: boolean } | null>(null);
  const [newTask, setNewTask] = useState({
    name: "",
    category: "家务" as TaskCategory,
    points: 5,
    frequency: "daily" as TaskFrequency,
    assignedTo: "all" as string,
    description: "",
  });

  const currentMember = members.find((m) => m.id === currentMemberId);
  const isAdmin = currentMember?.role === "admin";
  const pendingApprovals = getPendingApprovals();

  const today = formatDate(new Date());
  const myTasks = tasks.filter(
    (t) => t.assignedTo === "all" || t.assignedTo === currentMemberId || isAdmin
  );

  const filteredTasks =
    filterCategory === "all"
      ? myTasks
      : myTasks.filter((t) => t.category === filterCategory);

  const todayTaskLogs = taskLogs.filter(
    (tl) => tl.date === today && tl.memberId === currentMemberId && tl.status !== "rejected"
  );
  const completedTaskIds = todayTaskLogs.map((tl) => tl.taskId);

  const myPointLogs = pointLogs
    .filter((pl) => pl.memberId === currentMemberId)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 20);

  const handleCompleteTask = (taskId: string, e: React.MouseEvent, useDoublePoints = false, useSkipApproval = false) => {
    const rect = e.currentTarget.getBoundingClientRect();
    completeTask(taskId, currentMemberId, rect.left + rect.width / 2, rect.top, useDoublePoints, useSkipApproval);
  };

  const handleDoublePointsConfirm = (useDouble: boolean) => {
    if (pendingTaskClick) {
      handleCompleteTask(pendingTaskClick.taskId, pendingTaskClick.e, useDouble, pendingTaskClick.useSkipApproval);
      setPendingTaskClick(null);
    }
    setShowDoublePointsModal(null);
  };

  const handleSkipTask = (taskId: string) => {
    useSkipTaskItem(taskId, currentMemberId);
  };

  const handleCompleteWithItems = (taskId: string, e: React.MouseEvent, skipApproval = false) => {
    const doublePointsCount = getItemCount(currentMemberId, "double_points");
    if (doublePointsCount > 0) {
      setPendingTaskClick({ taskId, e, useSkipApproval: skipApproval });
      setShowDoublePointsModal(taskId);
    } else {
      handleCompleteTask(taskId, e, false, skipApproval);
    }
  };

  const handleAddTask = () => {
    if (!newTask.name.trim()) return;
    addTask({
      ...newTask,
      createdBy: currentMemberId,
    });
    setNewTask({
      name: "",
      category: "家务",
      points: 5,
      frequency: "daily",
      assignedTo: "all",
      description: "",
    });
    setShowAddTask(false);
  };

  const handleApprove = (taskLogId: string) => {
    approveTask(taskLogId, true);
  };

  const handleReject = (taskLogId: string) => {
    approveTask(taskLogId, false, rejectReason || "未通过审核");
    setShowRejectModal(null);
    setRejectReason("");
  };

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "未知成员";
  };

  const getTaskName = (taskId: string) => {
    return tasks.find((t) => t.id === taskId)?.name || "未知任务";
  };

  if (!currentMember) return null;

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-gradient-to-br from-blue-500 to-cyan-500 px-4 pt-8 pb-6 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">任务中心</h1>
          {isAdmin && (
            <button
              onClick={() => setShowAddTask(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white font-medium hover:bg-white/30 transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加任务
            </button>
          )}
        </div>

        <div className="flex bg-white/20 backdrop-blur-sm rounded-xl p-1 mb-3">
          {[
            { key: "tasks", label: "任务清单" },
            { key: "pending", label: `待审核${pendingApprovals.length > 0 ? ` (${pendingApprovals.length})` : ""}` },
            { key: "logs", label: "积分记录" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-white text-blue-600 shadow-md"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(getItemCount(currentMemberId, "double_points") > 0 ||
          getItemCount(currentMemberId, "skip_approval") > 0 ||
          getItemCount(currentMemberId, "skip_task") > 0) && (
          <div className="flex gap-2 flex-wrap">
            {getItemCount(currentMemberId, "double_points") > 0 && (
              <div className="relative inline-flex items-center gap-1 bg-yellow-100/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-yellow-700">
                <Sparkles className="w-3.5 h-3.5" />
                双倍积分卡 ×{getItemCount(currentMemberId, "double_points")}
              </div>
            )}
            {settings.requireApproval && getItemCount(currentMemberId, "skip_approval") > 0 && (
              <div className="relative inline-flex items-center gap-1 bg-green-100/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-green-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                免审核卡 ×{getItemCount(currentMemberId, "skip_approval")}
              </div>
            )}
            {getItemCount(currentMemberId, "skip_task") > 0 && (
              <div className="relative inline-flex items-center gap-1 bg-blue-100/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-blue-700">
                <Ticket className="w-3.5 h-3.5" />
                免做卡 ×{getItemCount(currentMemberId, "skip_task")}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-4 py-4">
        {activeTab === "tasks" && (
          <>
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
              <button
                onClick={() => setFilterCategory("all")}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filterCategory === "all"
                    ? "bg-blue-500 text-white shadow-md"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Filter className="w-4 h-4 inline mr-1" />
                全部
              </button>
              {(["家务", "好习惯", "自定义"] as TaskCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    filterCategory === cat
                      ? "bg-blue-500 text-white shadow-md"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <Empty
                icon={<Sparkles />}
                title="暂无任务"
                description={isAdmin ? "点击右上角添加一些任务吧" : "等待管理员添加任务"}
              />
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => {
                  const isCompleted = completedTaskIds.includes(task.id);
                  const isAssignedToMe = task.assignedTo === "all" || task.assignedTo === currentMemberId;
                  const taskLog = todayTaskLogs.find((tl) => tl.taskId === task.id);
                  const isPending = taskLog?.status === "pending";

                  return (
                    <div
                      key={task.id}
                      className="bg-white rounded-2xl p-4 shadow-md"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-3 rounded-xl ${categoryColors[task.category]}`}>
                          {task.category === "家务" ? (
                            <Calendar className="w-6 h-6" />
                          ) : task.category === "好习惯" ? (
                            <Sparkles className="w-6 h-6" />
                          ) : (
                            <ChevronRight className="w-6 h-6" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-bold ${isCompleted ? "text-gray-400 line-through" : "text-gray-800"}`}>
                              {task.name}
                            </h3>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${categoryColors[task.category]}`}>
                              {task.category}
                            </span>
                          </div>
                          {task.description && (
                            <p className="text-sm text-gray-500 mb-2">{task.description}</p>
                          )}
                          <div className="flex items-center gap-3 text-xs text-gray-400">
                            <span>
                              {task.frequency === "daily" ? "每日" : task.frequency === "weekly" ? "每周" : "一次性"}
                            </span>
                            <span>
                              {task.assignedTo === "all" ? "全员" : getMemberName(task.assignedTo)}
                            </span>
                            <span className="text-orange-500 font-bold">+{task.points}分</span>
                          </div>
                        </div>

                        {isAssignedToMe && (
                          <div className="flex items-center gap-2">
                            {!isCompleted && !isPending && (
                              <div className="flex items-center gap-1">
                                {getItemCount(currentMemberId, "skip_task") > 0 && (
                                  <button
                                    onClick={() => handleSkipTask(task.id)}
                                    title="使用免做卡"
                                    className="relative p-2 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 active:scale-95 transition-all"
                                  >
                                    <Ticket className="w-4 h-4" />
                                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                                      {getItemCount(currentMemberId, "skip_task")}
                                    </span>
                                  </button>
                                )}
                                {settings.requireApproval && getItemCount(currentMemberId, "skip_approval") > 0 && (
                                  <button
                                    onClick={(e) => !isCompleted && !isPending && handleCompleteWithItems(task.id, e, true)}
                                    title="使用免审核卡完成"
                                    className="relative p-2 rounded-xl bg-green-50 text-green-500 hover:bg-green-100 active:scale-95 transition-all"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                                      {getItemCount(currentMemberId, "skip_approval")}
                                    </span>
                                  </button>
                                )}
                                {getItemCount(currentMemberId, "double_points") > 0 && (
                                  <button
                                    onClick={(e) => !isCompleted && !isPending && handleCompleteWithItems(task.id, e, false)}
                                    title="使用双倍积分卡完成"
                                    className="relative p-2 rounded-xl bg-yellow-50 text-yellow-500 hover:bg-yellow-100 active:scale-95 transition-all"
                                  >
                                    <Sparkles className="w-4 h-4" />
                                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                                      {getItemCount(currentMemberId, "double_points")}
                                    </span>
                                  </button>
                                )}
                              </div>
                            )}
                            <button
                              onClick={(e) => !isCompleted && !isPending && handleCompleteTask(task.id, e)}
                              disabled={isCompleted || isPending}
                              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                                isCompleted
                                  ? "bg-green-100 text-green-600"
                                  : isPending
                                  ? "bg-yellow-100 text-yellow-600"
                                  : "bg-blue-500 text-white hover:bg-blue-600 active:scale-95"
                              }`}
                            >
                              {isCompleted ? (
                                <span className="flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" />
                                  已完成
                                </span>
                              ) : isPending ? (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  审核中
                                </span>
                              ) : (
                                "完成"
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "pending" && (
          <>
            {!isAdmin ? (
              <Empty
                icon={<Clock />}
                title="仅管理员可见"
                description="你没有权限查看待审核任务"
              />
            ) : pendingApprovals.length === 0 ? (
              <Empty
                icon={<CheckCircle2 />}
                title="暂无待审核任务"
                description="所有任务都已审核完成"
              />
            ) : (
              <div className="space-y-3">
                {pendingApprovals.map((log) => {
                  const member = members.find((m) => m.id === log.memberId);
                  const task = tasks.find((t) => t.id === log.taskId);
                  if (!member || !task) return null;

                  return (
                    <div key={log.id} className="bg-white rounded-2xl p-4 shadow-md">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar avatar={member.avatar} name={member.name} size="md" />
                        <div className="flex-1">
                          <div className="font-bold text-gray-800">{member.name}</div>
                          <div className="text-sm text-gray-500">
                            申请完成：{task.name}
                          </div>
                        </div>
                        <span className="text-orange-500 font-bold">+{task.points}分</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleApprove(log.id)}
                          variant="primary"
                          size="sm"
                          className="flex-1"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          通过
                        </Button>
                        <Button
                          onClick={() => setShowRejectModal(log.id)}
                          variant="danger"
                          size="sm"
                          className="flex-1"
                        >
                          <XCircle className="w-4 h-4" />
                          驳回
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "logs" && (
          <>
            {myPointLogs.length === 0 ? (
              <Empty
                icon={<History />}
                title="暂无积分记录"
                description="完成任务赚取积分后这里会显示记录"
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                {myPointLogs.map((log, index) => (
                  <div
                    key={log.id}
                    className={`flex items-center gap-3 p-4 ${
                      index !== myPointLogs.length - 1 ? "border-b border-gray-100" : ""
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        log.amount >= 0 ? "bg-green-100" : "bg-red-100"
                      }`}
                    >
                      {log.type === "earn" ? (
                        <CheckCircle2 className={`w-5 h-5 ${log.amount >= 0 ? "text-green-600" : "text-red-600"}`} />
                      ) : log.type === "spend" ? (
                        <Trash2 className={`w-5 h-5 ${log.amount >= 0 ? "text-green-600" : "text-red-600"}`} />
                      ) : log.type === "bonus" ? (
                        <Sparkles className={`w-5 h-5 ${log.amount >= 0 ? "text-green-600" : "text-red-600"}`} />
                      ) : (
                        <XCircle className={`w-5 h-5 ${log.amount >= 0 ? "text-green-600" : "text-red-600"}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-800 truncate">{log.reason}</div>
                      <div className="text-xs text-gray-400">{formatDateTime(log.time)}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${log.amount >= 0 ? "text-green-500" : "text-red-500"}`}>
                        {log.amount >= 0 ? "+" : ""}
                        {log.amount}
                      </div>
                      <div className="text-xs text-gray-400">余额 {log.balance}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={showAddTask}
        onClose={() => setShowAddTask(false)}
        title="添加任务"
        footer={
          <Button onClick={handleAddTask} disabled={!newTask.name.trim()} className="w-full">
            <Plus className="w-5 h-5" />
            添加任务
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">任务名称</label>
            <input
              type="text"
              value={newTask.name}
              onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
              placeholder="例如：洗碗、阅读30分钟"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={20}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">任务分类</label>
            <div className="flex gap-2">
              {(["家务", "好习惯", "自定义"] as TaskCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setNewTask({ ...newTask, category: cat })}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    newTask.category === cat
                      ? `${categoryColors[cat]} ring-2 ring-offset-2 ring-blue-500`
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              积分值：{newTask.points} 分
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={newTask.points}
              onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1分</span>
              <span>50分</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">重复频率</label>
            <div className="flex gap-2">
              {[
                { value: "daily", label: "每日" },
                { value: "weekly", label: "每周" },
                { value: "once", label: "一次性" },
              ].map((freq) => (
                <button
                  key={freq.value}
                  onClick={() => setNewTask({ ...newTask, frequency: freq.value as TaskFrequency })}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    newTask.frequency === freq.value
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {freq.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">分配给</label>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setNewTask({ ...newTask, assignedTo: "all" })}
                className={`py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                  newTask.assignedTo === "all"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                全员
              </button>
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => setNewTask({ ...newTask, assignedTo: member.id })}
                  className={`flex items-center gap-2 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    newTask.assignedTo === member.id
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Avatar avatar={member.avatar} name={member.name} size="sm" />
                  {member.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述（可选）</label>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              placeholder="任务描述、要求等..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
              maxLength={100}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showRejectModal !== null}
        onClose={() => setShowRejectModal(null)}
        title="驳回任务"
        footer={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowRejectModal(null)}
              className="flex-1"
            >
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => showRejectModal && handleReject(showRejectModal)}
              className="flex-1"
            >
              确认驳回
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">驳回原因</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入驳回原因..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              rows={3}
              maxLength={100}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showDoublePointsModal !== null}
        onClose={() => handleDoublePointsConfirm(false)}
        title="使用双倍积分卡"
        footer={
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => handleDoublePointsConfirm(false)}
              className="flex-1"
            >
              不使用
            </Button>
            <Button
              variant="primary"
              onClick={() => handleDoublePointsConfirm(true)}
              className="flex-1"
            >
              确认使用
            </Button>
          </div>
        }
      >
        <div className="py-4 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-100 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-yellow-500" />
          </div>
          <p className="text-gray-700">是否使用双倍积分卡？本次任务积分将翻倍</p>
        </div>
      </Modal>
    </div>
  );
}

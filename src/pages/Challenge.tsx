import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Swords,
  Zap,
  Target,
  Flag,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Trophy,
  Award,
  AlertTriangle,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Empty from "@/components/Empty";
import type { ChallengeType, TaskCategory } from "@/types";
import type { Challenge as ChallengeModel } from "@/types";

type TabType = "active" | "create" | "history";

export default function Challenge() {
  const navigate = useNavigate();
  const {
    challenges,
    members,
    tasks,
    currentMemberId,
    createChallenge,
    acceptChallenge,
    rejectChallenge,
    applyVerdict,
    confirmVerdict,
    checkAndResolveChallenges,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabType>("active");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [challengeType, setChallengeType] = useState<ChallengeType>("speed");
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>("家务");
  const [freeDescription, setFreeDescription] = useState("");
  const [selectedOpponentId, setSelectedOpponentId] = useState("");
  const [stake, setStake] = useState(10);
  const [challengeMessage, setChallengeMessage] = useState("");

  const currentMember = members.find((m) => m.id === currentMemberId);

  checkAndResolveChallenges();

  const pendingChallenges = challenges.filter(
    (c) => c.status === "pending" && c.opponentId === currentMemberId
  );
  const activeChallenges = challenges.filter(
    (c) =>
      c.status === "active" &&
      (c.initiatorId === currentMemberId || c.opponentId === currentMemberId)
  );
  const historyChallenges = challenges.filter(
    (c) =>
      (c.status === "completed" || c.status === "rejected" || c.status === "expired") &&
      (c.initiatorId === currentMemberId || c.opponentId === currentMemberId)
  );

  const getMember = (id: string) => members.find((m) => m.id === id);
  const getTask = (id: string) => tasks.find((t) => t.id === id);

  const handleAccept = (challengeId: string) => {
    acceptChallenge(challengeId);
  };

  const handleReject = (challengeId: string) => {
    rejectChallenge(challengeId);
  };

  const handleApplyVerdict = (challengeId: string) => {
    applyVerdict(challengeId, currentMemberId);
  };

  const handleConfirmVerdict = (challengeId: string, confirm: boolean) => {
    confirmVerdict(challengeId, currentMemberId, confirm);
  };

  const resetCreateForm = () => {
    setChallengeType("speed");
    setSelectedTaskId("");
    setSelectedCategory("家务");
    setFreeDescription("");
    setSelectedOpponentId("");
    setStake(10);
    setChallengeMessage("");
  };

  const handleCreateChallenge = () => {
    const opponent = getMember(selectedOpponentId);
    if (!opponent) return;

    let title = "";
    if (challengeType === "speed") {
      const task = getTask(selectedTaskId);
      if (!task) return;
      title = `竞速：${task.name}`;
    } else if (challengeType === "quantity") {
      title = `数量比拼：${selectedCategory}`;
    } else {
      if (!freeDescription.trim()) return;
      title = freeDescription.trim().slice(0, 20);
    }

    const result = createChallenge({
      type: challengeType,
      title,
      opponentId: selectedOpponentId,
      stake,
      taskId: challengeType === "speed" ? selectedTaskId : undefined,
      taskCategory: challengeType === "quantity" ? selectedCategory : undefined,
      description: challengeType === "free" ? freeDescription.trim() : undefined,
      message: challengeMessage.trim() || undefined,
    });

    if (result.success) {
      setShowCreateModal(false);
      resetCreateForm();
      setActiveTab("active");
    }
  };

  const getChallengeTypeLabel = (type: ChallengeType) => {
    const labels: Record<ChallengeType, string> = {
      speed: "竞速挑战",
      quantity: "数量挑战",
      free: "自由挑战",
    };
    return labels[type];
  };

  const getChallengeTypeIcon = (type: ChallengeType) => {
    switch (type) {
      case "speed":
        return <Zap className="w-4 h-4" />;
      case "quantity":
        return <Target className="w-4 h-4" />;
      case "free":
        return <Flag className="w-4 h-4" />;
    }
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: "active", label: "进行中", icon: <Swords className="w-4 h-4" /> },
    { key: "create", label: "发起挑战", icon: <Plus className="w-4 h-4" /> },
    { key: "history", label: "我的记录", icon: <Award className="w-4 h-4" /> },
  ];

  const renderSpeedChallenge = (challenge: ChallengeModel) => {
    const task = getTask(challenge.taskId || "");
    const initiator = getMember(challenge.initiatorId);
    const opponent = getMember(challenge.opponentId);
    const initiatorDone = !!challenge.initiatorCompletedAt;
    const opponentDone = !!challenge.opponentCompletedAt;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Target className="w-4 h-4 text-orange-500" />
          <span>任务：{task?.name || "未知任务"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div
            className={`p-3 rounded-xl text-center ${
              initiatorDone ? "bg-green-50 border-2 border-green-300" : "bg-gray-50"
            }`}
          >
            {initiator && (
              <>
                <Avatar avatar={initiator.avatar} name={initiator.name} size="sm" className="mx-auto mb-2" />
                <div className="text-sm font-medium text-gray-800">{initiator.name}</div>
                {initiatorDone ? (
                  <div className="text-xs text-green-600 mt-1 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {formatTime(challenge.initiatorCompletedAt!)}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    进行中
                  </div>
                )}
              </>
            )}
          </div>
          <div
            className={`p-3 rounded-xl text-center ${
              opponentDone ? "bg-green-50 border-2 border-green-300" : "bg-gray-50"
            }`}
          >
            {opponent && (
              <>
                <Avatar avatar={opponent.avatar} name={opponent.name} size="sm" className="mx-auto mb-2" />
                <div className="text-sm font-medium text-gray-800">{opponent.name}</div>
                {opponentDone ? (
                  <div className="text-xs text-green-600 mt-1 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {formatTime(challenge.opponentCompletedAt!)}
                  </div>
                ) : (
                  <div className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    进行中
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderQuantityChallenge = (challenge: ChallengeModel) => {
    const initiator = getMember(challenge.initiatorId);
    const opponent = getMember(challenge.opponentId);
    const initCount = challenge.initiatorCount || 0;
    const oppCount = challenge.opponentCount || 0;
    const total = Math.max(initCount + oppCount, 1);
    const initPercent = Math.round((initCount / total) * 100);
    const oppPercent = 100 - initPercent;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Target className="w-4 h-4 text-orange-500" />
          <span>分类：{challenge.taskCategory || "全部"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-orange-50 text-center">
            {initiator && (
              <>
                <Avatar avatar={initiator.avatar} name={initiator.name} size="sm" className="mx-auto mb-2" />
                <div className="text-sm font-medium text-gray-800">{initiator.name}</div>
                <div className="text-2xl font-bold text-orange-600 mt-1">{initCount}</div>
                <div className="text-xs text-gray-400">个任务</div>
              </>
            )}
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-center">
            {opponent && (
              <>
                <Avatar avatar={opponent.avatar} name={opponent.name} size="sm" className="mx-auto mb-2" />
                <div className="text-sm font-medium text-gray-800">{opponent.name}</div>
                <div className="text-2xl font-bold text-blue-600 mt-1">{oppCount}</div>
                <div className="text-xs text-gray-400">个任务</div>
              </>
            )}
          </div>
        </div>
        <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-400 to-orange-500 transition-all"
            style={{ width: `${initPercent}%` }}
          />
          <div
            className="absolute inset-y-0 right-0 bg-gradient-to-r from-blue-500 to-blue-400 transition-all"
            style={{ width: `${oppPercent}%` }}
          />
        </div>
      </div>
    );
  };

  const renderFreeChallenge = (challenge: ChallengeModel) => {
    const initiator = getMember(challenge.initiatorId);
    const opponent = getMember(challenge.opponentId);
    const isInitiator = challenge.initiatorId === currentMemberId;
    const isOpponent = challenge.opponentId === currentMemberId;

    return (
      <div className="space-y-3">
        <div className="p-3 bg-amber-50 rounded-xl">
          <div className="flex items-start gap-2">
            <Flag className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-amber-800">挑战内容</div>
              <div className="text-sm text-gray-700 mt-1">{challenge.description || "无描述"}</div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-around">
          {initiator && (
            <div className="text-center">
              <Avatar avatar={initiator.avatar} name={initiator.name} size="sm" className="mx-auto mb-1" />
              <div className="text-xs text-gray-600">{initiator.name}</div>
              <div className="text-xs text-gray-400">发起方</div>
            </div>
          )}
          <div className="text-xl">⚔️</div>
          {opponent && (
            <div className="text-center">
              <Avatar avatar={opponent.avatar} name={opponent.name} size="sm" className="mx-auto mb-1" />
              <div className="text-xs text-gray-600">{opponent.name}</div>
              <div className="text-xs text-gray-400">应战方</div>
            </div>
          )}
        </div>
        {challenge.initiatorApplyVerdict && (
          <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">发起方申请裁决获胜</span>
            </div>
            {challenge.verdictReason && (
              <div className="text-xs text-yellow-700 mb-2">理由：{challenge.verdictReason}</div>
            )}
            {isOpponent && (
              <div className="flex gap-2">
                <Button size="sm" variant="primary" onClick={() => handleConfirmVerdict(challenge.id, true)}>
                  确认裁决
                </Button>
                <Button size="sm" variant="secondary" onClick={() => handleConfirmVerdict(challenge.id, false)}>
                  拒绝
                </Button>
              </div>
            )}
            {isInitiator && (
              <div className="text-xs text-yellow-600">等待对方确认...</div>
            )}
          </div>
        )}
        {isInitiator && !challenge.initiatorApplyVerdict && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleApplyVerdict(challenge.id)}
            className="w-full"
          >
            <Flag className="w-4 h-4" />
            申请裁决
          </Button>
        )}
      </div>
    );
  };

  const renderActiveChallenge = (challenge: ChallengeModel) => {
    const initiator = getMember(challenge.initiatorId);

    return (
      <div key={challenge.id} className="bg-white rounded-2xl p-4 shadow-md mb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-orange-500 to-amber-500 rounded-lg text-white">
              {getChallengeTypeIcon(challenge.type)}
            </div>
            <div>
              <div className="font-bold text-gray-800">{challenge.title}</div>
              <div className="text-xs text-gray-400">
                {getChallengeTypeLabel(challenge.type)} · {initiator?.name}发起
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-orange-600 font-bold">
              <Trophy className="w-4 h-4" />
              {challenge.stake}
            </div>
            <div className="text-xs text-gray-400">赌注积分</div>
          </div>
        </div>
        {challenge.message && (
          <div className="mb-3 p-2 bg-gray-50 rounded-lg text-sm text-gray-600 italic">
            "{challenge.message}"
          </div>
        )}
        {challenge.type === "speed" && renderSpeedChallenge(challenge)}
        {challenge.type === "quantity" && renderQuantityChallenge(challenge)}
        {challenge.type === "free" && renderFreeChallenge(challenge)}
      </div>
    );
  };

  const renderPendingChallenge = (challenge: ChallengeModel) => {
    const initiator = getMember(challenge.initiatorId);
    const task = challenge.taskId ? getTask(challenge.taskId) : null;

    return (
      <div key={challenge.id} className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 shadow-md mb-3 border-2 border-amber-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg text-white animate-pulse">
              <Swords className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-gray-800">{challenge.title}</div>
              <div className="text-xs text-gray-500">
                {getChallengeTypeLabel(challenge.type)} · 待你应战
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-orange-600 font-bold">
              <Trophy className="w-4 h-4" />
              {challenge.stake}
            </div>
            <div className="text-xs text-gray-400">赌注积分</div>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-3 p-3 bg-white/60 rounded-xl">
          {initiator && (
            <div className="flex items-center gap-3 flex-1">
              <Avatar avatar={initiator.avatar} name={initiator.name} size="md" />
              <div>
                <div className="font-medium text-gray-800">{initiator.name}</div>
                <div className="text-xs text-gray-500">向你发起挑战</div>
              </div>
            </div>
          )}
          {currentMember && (
            <div className="flex items-center gap-3 flex-1 justify-end">
              <div className="text-right">
                <div className="font-medium text-gray-800">{currentMember.name}</div>
                <div className="text-xs text-gray-500">你</div>
              </div>
              <Avatar avatar={currentMember.avatar} name={currentMember.name} size="md" />
            </div>
          )}
        </div>

        {task && (
          <div className="mb-3 text-sm text-gray-600 flex items-center gap-2">
            <Target className="w-4 h-4" />
            任务：{task.name}
          </div>
        )}
        {challenge.taskCategory && (
          <div className="mb-3 text-sm text-gray-600 flex items-center gap-2">
            <Target className="w-4 h-4" />
            分类：{challenge.taskCategory}
          </div>
        )}
        {challenge.description && (
          <div className="mb-3 text-sm text-gray-600 flex items-start gap-2">
            <Flag className="w-4 h-4 mt-0.5" />
            <span>{challenge.description}</span>
          </div>
        )}
        {challenge.message && (
          <div className="mb-3 p-2 bg-white/60 rounded-lg text-sm text-gray-600 italic">
            "{challenge.message}"
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => handleAccept(challenge.id)}
          >
            <CheckCircle2 className="w-5 h-5" />
            应战
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => handleReject(challenge.id)}
          >
            <XCircle className="w-5 h-5" />
            拒绝
          </Button>
        </div>
      </div>
    );
  };

  const renderHistoryItem = (challenge: ChallengeModel) => {
    const initiator = getMember(challenge.initiatorId);
    const opponent = getMember(challenge.opponentId);
    const isWinner = challenge.winnerId === currentMemberId;
    const isLoser = challenge.winnerId && challenge.winnerId !== currentMemberId;
    const winner = challenge.winnerId ? getMember(challenge.winnerId) : null;

    let statusLabel = "";
    let statusColor = "";
    let statusBg = "";
    if (challenge.status === "completed") {
      if (isWinner) {
        statusLabel = "胜利";
        statusColor = "text-green-700";
        statusBg = "bg-green-50 border-green-200";
      } else if (isLoser) {
        statusLabel = "失败";
        statusColor = "text-red-700";
        statusBg = "bg-red-50 border-red-200";
      } else {
        statusLabel = "已完成";
        statusColor = "text-gray-700";
        statusBg = "bg-gray-50 border-gray-200";
      }
    } else if (challenge.status === "rejected") {
      statusLabel = "已拒绝";
      statusColor = "text-gray-600";
      statusBg = "bg-gray-50 border-gray-200";
    } else if (challenge.status === "expired") {
      statusLabel = "已过期/平局";
      statusColor = "text-amber-700";
      statusBg = "bg-amber-50 border-amber-200";
    }

    return (
      <div key={challenge.id} className={`rounded-2xl p-4 shadow-md mb-3 border ${statusBg}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg text-white">
              {getChallengeTypeIcon(challenge.type)}
            </div>
            <div>
              <div className="font-bold text-gray-800">{challenge.title}</div>
              <div className="text-xs text-gray-400">
                {getChallengeTypeLabel(challenge.type)} · {formatTime(challenge.createdAt)}
              </div>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-bold ${statusColor} bg-white/60`}>
            {statusLabel}
          </div>
        </div>

        <div className="flex items-center justify-around mb-3">
          {initiator && (
            <div className="text-center">
              <Avatar
                avatar={initiator.avatar}
                name={initiator.name}
                size="sm"
                className={`mx-auto mb-1 ${challenge.winnerId === initiator.id ? "ring-2 ring-yellow-400" : ""}`}
              />
              <div className="text-xs font-medium text-gray-700">{initiator.name}</div>
              {challenge.type === "quantity" && (
                <div className="text-xs text-gray-500">{challenge.initiatorCount || 0}个</div>
              )}
              {challenge.winnerId === initiator.id && (
                <div className="text-xs text-yellow-600 flex items-center justify-center gap-0.5 mt-0.5">
                  <Trophy className="w-3 h-3" />
                  胜
                </div>
              )}
            </div>
          )}
          <div className="text-xl">
            {challenge.status === "completed" ? "🏆" : "⚔️"}
          </div>
          {opponent && (
            <div className="text-center">
              <Avatar
                avatar={opponent.avatar}
                name={opponent.name}
                size="sm"
                className={`mx-auto mb-1 ${challenge.winnerId === opponent.id ? "ring-2 ring-yellow-400" : ""}`}
              />
              <div className="text-xs font-medium text-gray-700">{opponent.name}</div>
              {challenge.type === "quantity" && (
                <div className="text-xs text-gray-500">{challenge.opponentCount || 0}个</div>
              )}
              {challenge.winnerId === opponent.id && (
                <div className="text-xs text-yellow-600 flex items-center justify-center gap-0.5 mt-0.5">
                  <Trophy className="w-3 h-3" />
                  胜
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-2 bg-white/60 rounded-xl text-sm">
          <div className="flex items-center gap-1 text-gray-600">
            <Trophy className="w-4 h-4 text-orange-500" />
            赌注：{challenge.stake ?? 0}积分
          </div>
          {challenge.status === "completed" && (
            <div className={`font-bold ${isWinner ? "text-green-600" : isLoser ? "text-red-600" : "text-gray-500"}`}>
              {isWinner ? `+${challenge.stake ?? 0}` : isLoser ? `-${challenge.stake ?? 0}` : "±0"}
            </div>
          )}
          {challenge.status === "expired" && (
            <div className="font-bold text-amber-600">平局退回</div>
          )}
          {challenge.status === "rejected" && (
            <div className="font-bold text-gray-500">未开始</div>
          )}
        </div>

        {winner && (
          <div className="mt-2 text-center text-xs text-gray-500">
            🏆 {winner.name} 赢得了挑战
          </div>
        )}
      </div>
    );
  };

  const availableOpponents = members.filter((m) => m.id !== currentMemberId);
  const canCreateChallenge =
    (challengeType === "speed" && selectedTaskId && selectedOpponentId) ||
    (challengeType === "quantity" && selectedOpponentId) ||
    (challengeType === "free" && freeDescription.trim() && selectedOpponentId);

  return (
    <div className="min-h-screen pb-24 bg-gray-50">
      <div className="bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 px-4 pt-8 pb-6 rounded-b-[2.5rem] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate("/")}
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <h1 className="text-xl font-bold text-white">PK 挑战</h1>
          <div className="w-10" />
        </div>
        <div className="text-center text-white/90 text-sm">
          发起挑战，赢得积分！
        </div>
      </div>

      <div className="px-4 -mt-4">
        <div className="bg-white rounded-2xl p-1.5 shadow-lg mb-4 flex">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4">
        {activeTab === "active" && (
          <div>
            {pendingChallenges.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  待接受
                </h3>
                {pendingChallenges.map(renderPendingChallenge)}
              </div>
            )}
            <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Swords className="w-4 h-4 text-purple-500" />
                进行中
              </h3>
              {activeChallenges.length === 0 ? (
                <Empty
                  icon={<Swords className="w-16 h-16" />}
                  title="暂无进行中的挑战"
                  description="去发起一个挑战，或者等待别人向你挑战吧！"
                  action={
                    <Button onClick={() => setActiveTab("create")}>
                      <Plus className="w-4 h-4" />
                      发起挑战
                    </Button>
                  }
                />
              ) : (
                activeChallenges.map(renderActiveChallenge)
              )}
            </div>
          </div>
        )}

        {activeTab === "create" && (
          <div>
            <div
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 shadow-md mb-4 cursor-pointer hover:shadow-lg transition-all border-2 border-dashed border-purple-300"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-3 shadow-lg">
                  <Swords className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">发起新挑战</h3>
                <p className="text-sm text-gray-500 mb-4">选择类型，设置赌注，开始PK！</p>
                <Button>
                  <Plus className="w-5 h-5" />
                  开始创建
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-md">
              <h3 className="font-bold text-gray-800 mb-3">挑战类型说明</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-xl">
                  <div className="p-2 bg-yellow-500 rounded-lg text-white">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">竞速挑战</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      选择同一个任务，谁先完成谁获胜。完成任务后自动记录时间。
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                  <div className="p-2 bg-blue-500 rounded-lg text-white">
                    <Target className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">数量挑战</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      选择一个任务分类，一天内完成数量多者获胜。自动统计完成数量。
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
                  <div className="p-2 bg-green-500 rounded-lg text-white">
                    <Flag className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">自由挑战</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      自定义挑战内容，完成后由发起方申请裁决，对方确认后决出胜负。
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div>
            {historyChallenges.length === 0 ? (
              <Empty
                icon={<Award className="w-16 h-16" />}
                title="暂无挑战记录"
                description="去发起或接受一个挑战，开启你的PK之旅吧！"
                action={
                  <Button onClick={() => setActiveTab("create")}>
                    <Plus className="w-4 h-4" />
                    发起挑战
                  </Button>
                }
              />
            ) : (
              historyChallenges
                .sort(
                  (a, b) =>
                    new Date(b.resolvedAt || b.createdAt).getTime() -
                    new Date(a.resolvedAt || a.createdAt).getTime()
                )
                .map(renderHistoryItem)
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetCreateForm();
        }}
        title="发起挑战"
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowCreateModal(false);
                resetCreateForm();
              }}
            >
              取消
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              disabled={!canCreateChallenge}
              onClick={handleCreateChallenge}
            >
              <Swords className="w-4 h-4" />
              发起挑战
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">挑战类型</label>
            <div className="grid grid-cols-3 gap-2">
              {(["speed", "quantity", "free"] as ChallengeType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setChallengeType(type)}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
                    challengeType === type
                      ? type === "speed"
                        ? "border-yellow-500 bg-yellow-50"
                        : type === "quantity"
                        ? "border-blue-500 bg-blue-50"
                        : "border-green-500 bg-green-50"
                      : "border-gray-200 bg-gray-50 hover:border-gray-300"
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-lg text-white ${
                      type === "speed"
                        ? "bg-yellow-500"
                        : type === "quantity"
                        ? "bg-blue-500"
                        : "bg-green-500"
                    }`}
                  >
                    {getChallengeTypeIcon(type)}
                  </div>
                  <span className="text-xs font-medium text-gray-700">
                    {getChallengeTypeLabel(type)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {challengeType === "speed" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">选择任务</label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
              >
                <option value="">请选择要比拼的任务</option>
                {tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.name}（{task.category}，+{task.points}分）
                  </option>
                ))}
              </select>
            </div>
          )}

          {challengeType === "quantity" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">任务分类</label>
              <div className="grid grid-cols-3 gap-2">
                {(["家务", "好习惯", "自定义"] as TaskCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedCategory === cat
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-700">{cat}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">今日内该分类完成数量多者获胜</p>
            </div>
          )}

          {challengeType === "free" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">挑战描述</label>
              <textarea
                value={freeDescription}
                onChange={(e) => setFreeDescription(e.target.value)}
                placeholder="描述挑战内容，例如：今天谁先起床..."
                rows={3}
                maxLength={100}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <div className="text-xs text-gray-400 text-right mt-1">
                {freeDescription.length}/100
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择对手</label>
            {availableOpponents.length === 0 ? (
              <div className="p-3 bg-gray-50 rounded-xl text-center text-sm text-gray-500">
                暂无其他成员，先去添加家庭成员吧
              </div>
            ) : (
              <div className="space-y-2">
                {availableOpponents.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => setSelectedOpponentId(member.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                      selectedOpponentId === member.id
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 bg-gray-50 hover:border-gray-300"
                    }`}
                  >
                    <Avatar avatar={member.avatar} name={member.name} size="md" />
                    <div className="flex-1 text-left">
                      <div className="font-medium text-gray-800">{member.name}</div>
                      <div className="text-xs text-gray-500">
                        积分：{member.totalPoints} · 连续{member.streak}天
                      </div>
                    </div>
                    {selectedOpponentId === member.id && (
                      <CheckCircle2 className="w-5 h-5 text-purple-500" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              赌注积分：<span className="text-purple-600 font-bold">{stake}</span>
            </label>
            <input
              type="range"
              min={5}
              max={20}
              step={1}
              value={stake}
              onChange={(e) => setStake(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>5</span>
              <span>12</span>
              <span>20</span>
            </div>
            {currentMember && (
              <p className="text-xs text-gray-500 mt-2">
                你的积分：{currentMember.totalPoints}，挑战双方都需有足够积分
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              挑战宣言 <span className="text-gray-400 text-xs font-normal">（可选）</span>
            </label>
            <input
              type="text"
              value={challengeMessage}
              onChange={(e) => setChallengeMessage(e.target.value)}
              placeholder="放马过来吧！"
              maxLength={30}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <div className="text-xs text-gray-400 text-right mt-1">
              {challengeMessage.length}/30
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

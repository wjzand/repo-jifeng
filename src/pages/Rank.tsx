import { useState } from "react";
import {
  Trophy,
  Crown,
  Medal,
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  Sparkles,
  Target,
  ShoppingBag,
  Calendar,
  BarChart3,
  Users,
  CheckCircle2,
  Gift,
  Zap,
  Swords,
  Flame,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Avatar from "@/components/Avatar";
import Modal from "@/components/Modal";
import Empty from "@/components/Empty";
import RewardIcon from "@/components/RewardIcon";
import { titleDefinitions } from "@/data/mockData";
import type { RankType, MemberStats } from "@/types";

const titleIconMap: Record<string, any> = {
  trophy: Trophy,
  sparkles: Sparkles,
  target: Target,
  "shopping-bag": ShoppingBag,
  calendar: Calendar,
  zap: Zap,
  crown: Crown,
};

export default function Rank() {
  const {
    members,
    tasks,
    taskLogs,
    redeemLogs,
    rewards,
    currentMemberId,
    getMemberStats,
    challenges,
  } = useAppStore();

  const [rankType, setRankType] = useState<RankType>("week");
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const currentMember = members.find((m) => m.id === currentMemberId);
  const isCurrentAdmin = currentMember?.role === "admin";

  const getPointsByType = (member: typeof members[0], type: RankType) => {
    switch (type) {
      case "week":
        return member.weeklyPoints;
      case "month":
        return member.monthlyPoints;
      case "total":
        return member.totalPoints;
      default:
        return 0;
    }
  };

  const sortedMembers = [...members].sort(
    (a, b) => getPointsByType(b, rankType) - getPointsByType(a, rankType)
  );

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center text-gray-400 font-bold">{index + 1}</span>;
  };

  const getRankBg = (index: number) => {
    if (index === 0) return "bg-gradient-to-br from-yellow-400 to-amber-500";
    if (index === 1) return "bg-gradient-to-br from-gray-300 to-gray-400";
    if (index === 2) return "bg-gradient-to-br from-orange-400 to-amber-600";
    return "bg-white";
  };

  const getTrendIcon = (member: typeof members[0]) => {
    const currentIndex = sortedMembers.findIndex((m) => m.id === member.id);
    if (currentIndex === 0) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (currentIndex < sortedMembers.length / 2)
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (currentIndex === sortedMembers.length - 1)
      return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getAdminStats = () => {
    const today = new Date().toISOString().split("T")[0];
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const weekStartStr = weekStart.toISOString().split("T")[0];

    const weekTaskLogs = taskLogs.filter(
      (tl) => tl.date >= weekStartStr && tl.status === "completed"
    );

    const completionRate =
      tasks.length > 0
        ? Math.round((weekTaskLogs.length / (tasks.length * 7)) * 100)
        : 0;

    const rewardRedeemCount: Record<string, number> = {};
    redeemLogs.forEach((rl) => {
      rewardRedeemCount[rl.rewardId] = (rewardRedeemCount[rl.rewardId] || 0) + 1;
    });

    const topRewards = Object.entries(rewardRedeemCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([rewardId, count]) => ({
        reward: rewards.find((r) => r.id === rewardId),
        count,
      }))
      .filter((item) => item.reward);

    const memberTaskCount: Record<string, number> = {};
    weekTaskLogs.forEach((tl) => {
      memberTaskCount[tl.memberId] = (memberTaskCount[tl.memberId] || 0) + 1;
    });

    const maxTaskCount = Math.max(...Object.values(memberTaskCount), 1);

    const weekStartTimestamp = weekStart.getTime();
    const weekChallenges = challenges.filter(
      (c) => new Date(c.createdAt).getTime() >= weekStartTimestamp
    );
    const totalChallenges = weekChallenges.length;
    const completedChallenges = weekChallenges.filter(
      (c) => c.status === "completed"
    ).length;
    const challengeWinRate =
      completedChallenges > 0
        ? Math.round(
            (completedChallenges /
              weekChallenges.filter((c) => c.status !== "pending" && c.status !== "rejected").length) *
              100
          )
        : 0;

    return {
      completionRate,
      topRewards,
      memberTaskCount,
      maxTaskCount,
      totalTasks: weekTaskLogs.length,
      totalRedeems: redeemLogs.filter((rl) => rl.time >= weekStartStr).length,
      totalChallenges,
      challengeWinRate,
    };
  };

  if (!currentMember) return null;

  const selectedMemberData = selectedMember
    ? members.find((m) => m.id === selectedMember)
    : null;
  const selectedMemberStats = selectedMember
    ? getMemberStats(selectedMember)
    : null;

  const adminStats = isCurrentAdmin ? getAdminStats() : null;

  return (
    <div className="min-h-screen pb-24">
      <div className="bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-500 px-4 pt-8 pb-6 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">排行榜</h1>
          {isCurrentAdmin && (
            <button
              onClick={() => setShowAdminPanel(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white font-medium hover:bg-white/30 transition-colors"
            >
              <BarChart3 className="w-5 h-5" />
              数据看板
            </button>
          )}
        </div>

        <div className="flex bg-white/20 backdrop-blur-sm rounded-xl p-1 mb-6">
          {[
            { key: "week", label: "本周榜" },
            { key: "month", label: "本月榜" },
            { key: "total", label: "总榜" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setRankType(tab.key as RankType)}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                rankType === tab.key
                  ? "bg-white text-purple-600 shadow-md"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-end justify-center gap-4 mb-2">
          {sortedMembers.slice(0, 3).map((member, index) => {
            const actualIndex = index === 1 ? 0 : index === 0 ? 1 : 2;
            const heights = ["h-28", "h-36", "h-24"];
            const isCurrentUser = member.id === currentMemberId;

            return (
              <button
                key={member.id}
                onClick={() => setSelectedMember(member.id)}
                className={`flex flex-col items-center transition-transform hover:scale-105 ${
                  actualIndex === 1 ? "order-2" : actualIndex === 0 ? "order-1" : "order-3"
                }`}
              >
                <div className="relative mb-2">
                  <Avatar
                    avatar={member.avatar}
                    name={member.name}
                    size={actualIndex === 1 ? "xl" : "lg"}
                    showBorder={isCurrentUser}
                    className={isCurrentUser ? "ring-purple-300" : ""}
                  />
                  <div className="absolute -top-1 -right-1">
                    {getRankIcon(index)}
                  </div>
                </div>
                <div className={`text-white font-bold ${actualIndex === 1 ? "text-lg" : "text-sm"}`}>
                  {member.name}
                </div>
                <div className={`text-white/80 ${actualIndex === 1 ? "text-base" : "text-xs"}`}>
                  {getPointsByType(member, rankType)} 分
                </div>
                <div
                  className={`${heights[actualIndex]} w-20 rounded-t-2xl mt-2 ${getRankBg(index)} shadow-lg`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-4">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-purple-500" />
          全部排名
        </h3>

        {sortedMembers.length === 0 ? (
          <Empty icon={<Users />} title="暂无成员" description="快去添加家庭成员吧" />
        ) : (
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            {sortedMembers.map((member, index) => {
              const isCurrentUser = member.id === currentMemberId;
              return (
                <button
                  key={member.id}
                  onClick={() => setSelectedMember(member.id)}
                  className={`w-full flex items-center gap-3 p-4 transition-colors hover:bg-purple-50 ${
                    index !== sortedMembers.length - 1 ? "border-b border-gray-100" : ""
                  } ${isCurrentUser ? "bg-purple-50/50" : ""}`}
                >
                  <div className="w-8 flex justify-center">
                    {getRankIcon(index)}
                  </div>
                  <Avatar
                    avatar={member.avatar}
                    name={member.name}
                    size="md"
                    showBorder={isCurrentUser}
                    className={isCurrentUser ? "ring-purple-300" : ""}
                  />
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${isCurrentUser ? "text-purple-600" : "text-gray-800"}`}>
                        {member.name}
                      </span>
                      {member.titles.includes("t7") ? (
                        <div
                          className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gradient-to-r from-yellow-100 to-amber-100 rounded-full border border-yellow-300 shadow-sm"
                          title="不败战神"
                        >
                          <Crown className="w-3.5 h-3.5 text-yellow-500 drop-shadow-sm" />
                          <span className="text-[10px] font-bold text-yellow-700">战神</span>
                        </div>
                      ) : member.titles.includes("t6") ? (
                        <div
                          className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gradient-to-r from-orange-100 to-red-100 rounded-full border border-orange-300 shadow-sm"
                          title="挑战王"
                        >
                          <Zap className="w-3.5 h-3.5 text-orange-500 drop-shadow-sm" />
                          <span className="text-[10px] font-bold text-orange-700">挑战王</span>
                        </div>
                      ) : null}
                      {getTrendIcon(member)}
                      {member.titles.length > 0 && (
                        <div className="flex gap-1">
                          {member.titles.slice(0, 2).map((titleId) => {
                            const title = titleDefinitions.find((t) => t.id === titleId);
                            const IconComponent = title ? titleIconMap[title.icon] : Star;
                            return (
                              <div
                                key={titleId}
                                className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"
                                title={title?.name}
                              >
                                <IconComponent className="w-3 h-3 text-white" />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-400">
                      连续打卡 {member.streak} 天
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-purple-600 text-lg">
                      {getPointsByType(member, rankType)}
                    </div>
                    <div className="text-xs text-gray-400">积分</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <h3 className="font-bold text-gray-800 mt-6 mb-3 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          称号系统
        </h3>

        <div className="grid grid-cols-1 gap-3">
          {titleDefinitions.map((title) => {
            const IconComponent = titleIconMap[title.icon] || Star;
            const hasTitle = currentMember.titles.includes(title.id);
            return (
              <div
                key={title.id}
                className={`bg-white rounded-2xl p-4 shadow-md flex items-center gap-4 ${
                  hasTitle ? "ring-2 ring-amber-400" : "opacity-70"
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    hasTitle
                      ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30"
                      : "bg-gray-100"
                  }`}
                >
                  <IconComponent
                    className={`w-7 h-7 ${hasTitle ? "text-white" : "text-gray-400"}`}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${hasTitle ? "text-gray-800" : "text-gray-400"}`}>
                      {title.name}
                    </span>
                    {hasTitle && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-600 text-xs rounded-full font-medium">
                        已获得
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{title.description}</p>
                </div>
                {hasTitle && <CheckCircle2 className="w-6 h-6 text-green-500" />}
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={selectedMember !== null}
        onClose={() => setSelectedMember(null)}
        title="成员详情"
      >
        {selectedMemberData && selectedMemberStats && (
          <div className="space-y-4">
            <div className="text-center">
              <Avatar
                avatar={selectedMemberData.avatar}
                name={selectedMemberData.name}
                size="xl"
                className="mx-auto mb-3"
              />
              <h3 className="text-xl font-bold text-gray-800">{selectedMemberData.name}</h3>
              <p className="text-gray-500">
                {selectedMemberData.role === "admin" ? "管理员" : "成员"}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-orange-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-orange-500">{selectedMemberData.totalPoints}</div>
                <div className="text-xs text-orange-600">总积分</div>
              </div>
              <div className="bg-green-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-green-500">{selectedMemberData.weeklyPoints}</div>
                <div className="text-xs text-green-600">本周</div>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-blue-500">{selectedMemberData.monthlyPoints}</div>
                <div className="text-xs text-blue-600">本月</div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  完成任务总数
                </span>
                <span className="font-bold text-gray-800">{selectedMemberStats.totalTasks}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  家务任务
                </span>
                <span className="font-bold text-gray-800">{selectedMemberStats.choreTasks}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  好习惯任务
                </span>
                <span className="font-bold text-gray-800">{selectedMemberStats.habitTasks}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Gift className="w-4 h-4" />
                  兑换奖励
                </span>
                <span className="font-bold text-gray-800">{selectedMemberStats.totalRedeems}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  最长连续打卡
                </span>
                <span className="font-bold text-gray-800">{selectedMemberStats.maxStreak} 天</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 space-y-3 border border-red-100">
              <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-2">
                <Swords className="w-4 h-4 text-red-500" />
                挑战统计
              </h4>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Trophy className="w-4 h-4" />
                  挑战胜利
                </span>
                <span className="font-bold text-green-600">{selectedMemberStats.challengeWins} 次</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Minus className="w-4 h-4" />
                  挑战失败
                </span>
                <span className="font-bold text-red-500">{selectedMemberStats.challengeLosses} 次</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2">
                  <Flame className="w-4 h-4" />
                  当前连胜
                </span>
                <span className={`font-bold ${selectedMemberStats.challengeStreak >= 3 ? "text-orange-500" : "text-gray-800"}`}>
                  {selectedMemberStats.challengeStreak} 连胜
                </span>
              </div>
              {(selectedMemberStats.challengeWins + selectedMemberStats.challengeLosses) > 0 && (
                <div className="flex justify-between items-center pt-2 border-t border-orange-100">
                  <span className="text-gray-500 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    胜率
                  </span>
                  <span className="font-bold text-purple-600">
                    {Math.round((selectedMemberStats.challengeWins / (selectedMemberStats.challengeWins + selectedMemberStats.challengeLosses)) * 100)}%
                  </span>
                </div>
              )}
            </div>

            {selectedMemberData.titles.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-800 mb-2">获得称号</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedMemberData.titles.map((titleId) => {
                    const title = titleDefinitions.find((t) => t.id === titleId);
                    if (!title) return null;
                    const IconComponent = titleIconMap[title.icon] || Star;
                    return (
                      <div
                        key={titleId}
                        className="px-3 py-2 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl flex items-center gap-2"
                      >
                        <IconComponent className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-700">{title.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
        title="家庭数据看板"
      >
        {adminStats && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl p-4 text-white">
                <div className="text-3xl font-bold mb-1">{adminStats.completionRate}%</div>
                <div className="text-sm opacity-90">本周任务完成率</div>
              </div>
              <div className="bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl p-4 text-white">
                <div className="text-3xl font-bold mb-1">{adminStats.totalTasks}</div>
                <div className="text-sm opacity-90">本周完成任务数</div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                成员活跃度（本周）
              </h4>
              <div className="space-y-3">
                {members.map((member) => {
                  const count = adminStats.memberTaskCount[member.id] || 0;
                  const percent = adminStats.maxTaskCount > 0
                    ? (count / adminStats.maxTaskCount) * 100
                    : 0;
                  return (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar avatar={member.avatar} name={member.name} size="sm" />
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">{member.name}</span>
                          <span className="text-gray-500">{count} 个任务</span>
                        </div>
                        <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-violet-500 rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Gift className="w-5 h-5 text-pink-500" />
                最受欢迎奖励
              </h4>
              {adminStats.topRewards.length === 0 ? (
                <p className="text-center text-gray-400 py-4">暂无兑换数据</p>
              ) : (
                <div className="space-y-2">
                  {adminStats.topRewards.map((item, index) => (
                    <div
                      key={item.reward!.id}
                      className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                        {index + 1}
                      </div>
                      <RewardIcon icon={item.reward!.icon} size="sm" />
                      <div className="flex-1">
                        <div className="font-medium text-gray-800 text-sm">
                          {item.reward!.name}
                        </div>
                      </div>
                      <div className="text-orange-500 font-bold">
                        兑换 {item.count} 次
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-orange-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-orange-500">{members.length}</div>
                <div className="text-xs text-orange-600">家庭成员</div>
              </div>
              <div className="bg-pink-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-pink-500">{adminStats.totalRedeems}</div>
                <div className="text-xs text-pink-600">本周兑换</div>
              </div>
              <div className="bg-red-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-red-500">{adminStats.totalChallenges}</div>
                <div className="text-xs text-red-600">挑战总数</div>
              </div>
              <div className="bg-purple-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-purple-500">{adminStats.challengeWinRate}%</div>
                <div className="text-xs text-purple-600">挑战胜率</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useState } from "react";
import {
  Plus,
  Heart,
  Check,
  Clock,
  CheckCircle2,
  Package,
  Star,
  History,
  Gift,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Empty from "@/components/Empty";
import RewardIcon from "@/components/RewardIcon";
import Confetti from "@/components/Confetti";
import { rewardIcons } from "@/data/mockData";

const formatDateTime = (dt: string) => {
  const date = new Date(dt);
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
};

export default function Redeem() {
  const {
    members,
    rewards,
    redeemLogs,
    currentMemberId,
    redeemReward,
    addReward,
    fulfillRedeem,
    toggleWishlist,
    getPendingRedeems,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"shop" | "wishlist" | "history">("shop");
  const [showAddReward, setShowAddReward] = useState(false);
  const [showConfirmRedeem, setShowConfirmRedeem] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newReward, setNewReward] = useState({
    name: "",
    points: 20,
    stock: -1,
    icon: "gift",
    description: "",
  });

  const currentMember = members.find((m) => m.id === currentMemberId);
  const isAdmin = currentMember?.role === "admin";
  const pendingRedeems = getPendingRedeems();

  const myWishlist = rewards.filter((r) => currentMember?.wishlist.includes(r.id));
  const myRedeemHistory = redeemLogs
    .filter((rl) => rl.memberId === currentMemberId)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  const handleRedeem = (rewardId: string) => {
    const result = redeemReward(rewardId, currentMemberId);
    if (result.success) {
      setShowConfirmRedeem(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleAddReward = () => {
    if (!newReward.name.trim()) return;
    addReward({
      ...newReward,
      createdBy: currentMemberId,
    });
    setNewReward({
      name: "",
      points: 20,
      stock: -1,
      icon: "gift",
      description: "",
    });
    setShowAddReward(false);
  };

  const isInWishlist = (rewardId: string) => {
    return currentMember?.wishlist.includes(rewardId) || false;
  };

  const getRewardName = (rewardId: string) => {
    return rewards.find((r) => r.id === rewardId)?.name || "未知奖励";
  };

  const getMemberName = (memberId: string) => {
    return members.find((m) => m.id === memberId)?.name || "未知成员";
  };

  if (!currentMember) return null;

  return (
    <div className="min-h-screen pb-24">
      <Confetti active={showSuccess} />

      <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-red-400 px-4 pt-8 pb-6 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">奖励兑换</h1>
          {isAdmin && (
            <button
              onClick={() => setShowAddReward(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white font-medium hover:bg-white/30 transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加奖励
            </button>
          )}
        </div>

        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-3">
            <Avatar avatar={currentMember.avatar} name={currentMember.name} size="md" />
            <div className="flex-1">
              <div className="text-white/80 text-sm">我的积分</div>
              <div className="text-3xl font-bold text-white">{currentMember.totalPoints}</div>
            </div>
            {isAdmin && pendingRedeems.length > 0 && (
              <div className="bg-red-500 rounded-full px-3 py-1 flex items-center gap-1">
                <Clock className="w-4 h-4 text-white" />
                <span className="text-sm text-white font-bold">{pendingRedeems.length}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex bg-white/20 backdrop-blur-sm rounded-xl p-1">
          {[
            { key: "shop", label: "奖励商城", icon: Gift },
            { key: "wishlist", label: `心愿单(${myWishlist.length})`, icon: Heart },
            { key: "history", label: "兑换记录", icon: History },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center gap-1 ${
                activeTab === tab.key
                  ? "bg-white text-pink-600 shadow-md"
                  : "text-white/80 hover:text-white"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4">
        {activeTab === "shop" && (
          <>
            {rewards.length === 0 ? (
              <Empty
                icon={<Gift />}
                title="暂无奖励"
                description={isAdmin ? "点击右上角添加一些奖励吧" : "等待管理员添加奖励"}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {rewards.map((reward) => {
                  const canAfford = currentMember.totalPoints >= reward.points;
                  const inStock = reward.stock === -1 || reward.stock > 0;
                  const canRedeem = canAfford && inStock;
                  const inWishlist = isInWishlist(reward.id);
                  const progress = Math.min(100, Math.round((currentMember.totalPoints / reward.points) * 100));

                  return (
                    <div
                      key={reward.id}
                      className="bg-white rounded-2xl p-4 shadow-md relative overflow-hidden"
                    >
                      <button
                        onClick={() => toggleWishlist(currentMemberId, reward.id)}
                        className="absolute top-3 right-3 z-10"
                      >
                        <Heart
                          className={`w-5 h-5 transition-all ${
                            inWishlist ? "fill-red-500 text-red-500 scale-110" : "text-gray-300"
                          }`}
                        />
                      </button>

                      <div className="flex justify-center mb-3">
                        <RewardIcon icon={reward.icon} size="lg" />
                      </div>

                      <h3 className="font-bold text-gray-800 text-center mb-1 truncate">
                        {reward.name}
                      </h3>
                      <p className="text-xs text-gray-400 text-center mb-3 line-clamp-2 h-8">
                        {reward.description}
                      </p>

                      <div className="flex items-center justify-between mb-2">
                        <div className="text-orange-500 font-bold flex items-center gap-1">
                          <Star className="w-4 h-4 fill-orange-500" />
                          {reward.points}
                        </div>
                        {reward.stock !== -1 && (
                          <div className={`text-xs ${reward.stock <= 2 ? "text-red-500" : "text-gray-400"}`}>
                            剩余 {reward.stock}
                          </div>
                        )}
                      </div>

                      {!canAfford && (
                        <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                          <div
                            className="absolute inset-y-0 left-0 bg-orange-400 rounded-full"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      )}

                      <button
                        onClick={() => canRedeem && setShowConfirmRedeem(reward.id)}
                        disabled={!canRedeem}
                        className={`w-full py-2 rounded-xl font-medium text-sm transition-all ${
                          canRedeem
                            ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white active:scale-95 shadow-md shadow-pink-500/25"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        {!inStock ? "已售罄" : !canAfford ? "积分不足" : "立即兑换"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "wishlist" && (
          <>
            {myWishlist.length === 0 ? (
              <Empty
                icon={<Heart />}
                title="心愿单是空的"
                description="去奖励商城把心仪的奖励加入心愿单吧"
              />
            ) : (
              <div className="space-y-3">
                {myWishlist.map((reward) => {
                  const canAfford = currentMember.totalPoints >= reward.points;
                  const progress = Math.min(100, Math.round((currentMember.totalPoints / reward.points) * 100));

                  return (
                    <div key={reward.id} className="bg-white rounded-2xl p-4 shadow-md">
                      <div className="flex items-center gap-4">
                        <RewardIcon icon={reward.icon} size="md" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-800 truncate">{reward.name}</h3>
                          <p className="text-sm text-gray-500 truncate">{reward.description}</p>
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-gray-500">
                                {currentMember.totalPoints} / {reward.points} 积分
                              </span>
                              <span className={canAfford ? "text-green-500" : "text-orange-500"}>
                                {canAfford ? "可兑换！" : `还差 ${reward.points - currentMember.totalPoints} 分`}
                              </span>
                            </div>
                            <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`absolute inset-y-0 left-0 rounded-full transition-all ${
                                  canAfford
                                    ? "bg-gradient-to-r from-green-500 to-emerald-500"
                                    : "bg-gradient-to-r from-orange-500 to-amber-500"
                                }`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleWishlist(currentMemberId, reward.id)}
                          className="p-2"
                        >
                          <Heart className="w-6 h-6 fill-red-500 text-red-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "history" && (
          <>
            {isAdmin && pendingRedeems.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-pink-500" />
                  待发放 ({pendingRedeems.length})
                </h3>
                <div className="space-y-2">
                  {pendingRedeems.map((log) => {
                    const member = members.find((m) => m.id === log.memberId);
                    const reward = rewards.find((r) => r.id === log.rewardId);
                    if (!member || !reward) return null;

                    return (
                      <div key={log.id} className="bg-yellow-50 rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <Avatar avatar={member.avatar} name={member.name} size="md" />
                          <div className="flex-1">
                            <div className="font-medium text-gray-800">{member.name}</div>
                            <div className="text-sm text-gray-500">
                              兑换：{reward.name}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-orange-500">-{log.points}</div>
                            <div className="text-xs text-gray-400">{formatDateTime(log.time)}</div>
                          </div>
                        </div>
                        <Button
                          onClick={() => fulfillRedeem(log.id)}
                          size="sm"
                          className="w-full"
                        >
                          <Package className="w-4 h-4" />
                          确认发放
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
              <History className="w-5 h-5 text-pink-500" />
              全部记录
            </h3>

            {myRedeemHistory.length === 0 ? (
              <Empty
                icon={<Package />}
                title="还没有兑换记录"
                description="努力赚积分，兑换心仪的奖励吧"
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                {myRedeemHistory.map((log, index) => (
                  <div
                    key={log.id}
                    className={`flex items-center gap-3 p-4 ${
                      index !== myRedeemHistory.length - 1 ? "border-b border-gray-100" : ""
                    }`}
                  >
                    <RewardIcon icon={rewards.find((r) => r.id === log.rewardId)?.icon || "gift"} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-800 truncate">
                        {getRewardName(log.rewardId)}
                      </div>
                      <div className="text-xs text-gray-400">{formatDateTime(log.time)}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-orange-500">-{log.points}</div>
                      <div
                        className={`text-xs flex items-center gap-1 justify-end ${
                          log.status === "fulfilled"
                            ? "text-green-500"
                            : log.status === "pending"
                            ? "text-yellow-500"
                            : "text-gray-400"
                        }`}
                      >
                        {log.status === "fulfilled" ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            已发放
                          </>
                        ) : log.status === "pending" ? (
                          <>
                            <Clock className="w-3 h-3" />
                            待发放
                          </>
                        ) : (
                          "已失效"
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Modal
        isOpen={showConfirmRedeem !== null}
        onClose={() => setShowConfirmRedeem(null)}
        title="确认兑换"
        footer={showConfirmRedeem && (() => {
          const reward = rewards.find((r) => r.id === showConfirmRedeem);
          if (!reward) return null;
          return (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmRedeem(null)}
                className="flex-1"
              >
                再想想
              </Button>
              <Button onClick={() => handleRedeem(reward.id)} className="flex-1">
                <Check className="w-5 h-5" />
                确认兑换
              </Button>
            </div>
          );
        })()}
      >
        {showConfirmRedeem && (() => {
          const reward = rewards.find((r) => r.id === showConfirmRedeem);
          if (!reward) return null;

          return (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="flex justify-center mb-4">
                  <RewardIcon icon={reward.icon} size="lg" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{reward.name}</h3>
                <p className="text-gray-500 mb-4">{reward.description}</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 rounded-full">
                  <Star className="w-5 h-5 fill-orange-500 text-orange-500" />
                  <span className="text-orange-600 font-bold text-lg">{reward.points} 积分</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-500">当前积分</span>
                  <span className="font-bold text-gray-800">{currentMember.totalPoints}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-500">消耗积分</span>
                  <span className="font-bold text-red-500">-{reward.points}</span>
                </div>
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">兑换后余额</span>
                    <span className="font-bold text-green-600 text-lg">
                      {currentMember.totalPoints - reward.points}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-sm text-blue-700 text-center">
                  兑换成功后请联系管理员领取奖励
                </p>
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal
        isOpen={showAddReward}
        onClose={() => setShowAddReward(false)}
        title="添加奖励"
        footer={
          <Button onClick={handleAddReward} disabled={!newReward.name.trim()} className="w-full">
            <Plus className="w-5 h-5" />
            添加奖励
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择图标</label>
            <div className="flex gap-2 flex-wrap">
              {rewardIcons.map((icon) => (
                <button
                  key={icon}
                  onClick={() => setNewReward({ ...newReward, icon })}
                  className={`transition-transform ${
                    newReward.icon === icon ? "scale-110 ring-2 ring-pink-500 rounded-xl" : ""
                  }`}
                >
                  <RewardIcon icon={icon} size="md" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">奖励名称</label>
            <input
              type="text"
              value={newReward.name}
              onChange={(e) => setNewReward({ ...newReward, name: e.target.value })}
              placeholder="例如：看动画片30分钟"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
              maxLength={20}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              所需积分：{newReward.points} 分
            </label>
            <input
              type="range"
              min="5"
              max="500"
              step="5"
              value={newReward.points}
              onChange={(e) => setNewReward({ ...newReward, points: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>5分</span>
              <span>500分</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              库存：{newReward.stock === -1 ? "无限" : newReward.stock}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setNewReward({ ...newReward, stock: -1 })}
                className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                  newReward.stock === -1
                    ? "bg-pink-500 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                无限
              </button>
              {[1, 3, 5, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setNewReward({ ...newReward, stock: num })}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    newReward.stock === num
                      ? "bg-pink-500 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述（可选）</label>
            <textarea
              value={newReward.description}
              onChange={(e) => setNewReward({ ...newReward, description: e.target.value })}
              placeholder="奖励描述、使用规则等..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
              rows={2}
              maxLength={100}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

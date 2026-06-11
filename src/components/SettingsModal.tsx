import { useState } from "react";
import { Settings, Shield, Clock, Calendar, Trash2, Plus, Minus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Modal from "@/components/Modal";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";

export default function SettingsModal() {
  const {
    members,
    currentMemberId,
    settings,
    updateSettings,
    adjustPoints,
  } = useAppStore();

  const [show, setShow] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "members">("general");
  const [selectedMemberForAdjust, setSelectedMemberForAdjust] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(5);
  const [adjustReason, setAdjustReason] = useState("");
  const [adjustType, setAdjustType] = useState<"bonus" | "penalty">("bonus");

  const currentMember = members.find((m) => m.id === currentMemberId);
  const isAdmin = currentMember?.role === "admin";

  const handleAdjustPoints = () => {
    if (!selectedMemberForAdjust || !adjustReason.trim()) return;
    adjustPoints(selectedMemberForAdjust, adjustAmount, adjustReason.trim(), adjustType);
    setSelectedMemberForAdjust(null);
    setAdjustReason("");
    setAdjustAmount(5);
  };

  const handleClearData = () => {
    if (confirm("确定要清空所有数据吗？此操作不可恢复！")) {
      localStorage.removeItem("jifen-jiayuan-storage");
      window.location.reload();
    }
  };

  if (!isAdmin) return null;

  return (
    <>
      <button
        onClick={() => setShow(true)}
        className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
      >
        <Settings className="w-5 h-5 text-white" />
      </button>

      <Modal isOpen={show} onClose={() => setShow(false)} title="设置">
        <div className="space-y-4">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab("general")}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === "general" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              通用设置
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                activeTab === "members" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500"
              }`}
            >
              积分管理
            </button>
          </div>

          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-500" />
                  审核模式
                </h4>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-700">任务完成需要审核</div>
                    <div className="text-xs text-gray-400">开启后成员打卡需要管理员审核才能获得积分</div>
                  </div>
                  <button
                    onClick={() => updateSettings({ requireApproval: !settings.requireApproval })}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      settings.requireApproval ? "bg-blue-500" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow-md ${
                        settings.requireApproval ? "translate-x-7" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-500" />
                  积分有效期
                </h4>
                <div className="space-y-2">
                  {[
                    { value: "none", label: "不自动清零", desc: "积分永久有效" },
                    { value: "year_end", label: "年底清零", desc: "每年12月31日清零所有积分" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => updateSettings({ pointExpiry: option.value as any })}
                      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                        settings.pointExpiry === option.value
                          ? "bg-purple-100 border-2 border-purple-500"
                          : "bg-white border-2 border-transparent"
                      }`}
                    >
                      <div className="text-left">
                        <div className="font-medium text-gray-700">{option.label}</div>
                        <div className="text-xs text-gray-400">{option.desc}</div>
                      </div>
                      {settings.pointExpiry === option.value && (
                        <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-500" />
                  每周开始日
                </h4>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { value: 0, label: "周日" },
                    { value: 1, label: "周一" },
                    { value: 2, label: "周二" },
                    { value: 3, label: "周三" },
                    { value: 4, label: "周四" },
                    { value: 5, label: "周五" },
                    { value: 6, label: "周六" },
                  ].map((day) => (
                    <button
                      key={day.value}
                      onClick={() => updateSettings({ weekStart: day.value })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        settings.weekStart === day.value
                          ? "bg-orange-500 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-red-50 rounded-xl p-4">
                <h4 className="font-bold text-red-600 mb-3 flex items-center gap-2">
                  <Trash2 className="w-5 h-5" />
                  危险操作
                </h4>
                <Button
                  variant="danger"
                  onClick={handleClearData}
                  className="w-full"
                >
                  <Trash2 className="w-5 h-5" />
                  清空所有数据
                </Button>
              </div>
            </div>
          )}

          {activeTab === "members" && (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-800">手动调整积分</h4>
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => {
                    setSelectedMemberForAdjust(member.id);
                    setAdjustType("bonus");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <Avatar avatar={member.avatar} name={member.name} size="md" />
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-800">{member.name}</div>
                    <div className="text-sm text-gray-400">当前积分：{member.totalPoints}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMemberForAdjust(member.id);
                        setAdjustType("bonus");
                      }}
                      className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMemberForAdjust(member.id);
                        setAdjustType("penalty");
                      }}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={selectedMemberForAdjust !== null}
        onClose={() => setSelectedMemberForAdjust(null)}
        title={adjustType === "bonus" ? "奖励积分" : "扣除积分"}
      >
        {selectedMemberForAdjust && (
          <div className="space-y-4">
            {(() => {
              const member = members.find((m) => m.id === selectedMemberForAdjust);
              if (!member) return null;
              return (
                <>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Avatar avatar={member.avatar} name={member.name} size="md" />
                    <div>
                      <div className="font-medium text-gray-800">{member.name}</div>
                      <div className="text-sm text-gray-400">当前积分：{member.totalPoints}</div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {adjustType === "bonus" ? "奖励" : "扣除"}积分：{adjustAmount} 分
                    </label>
                    <div className="flex gap-2">
                      {[1, 5, 10, 20, 50].map((num) => (
                        <button
                          key={num}
                          onClick={() => setAdjustAmount(num)}
                          className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                            adjustAmount === num
                              ? adjustType === "bonus"
                                ? "bg-green-500 text-white"
                                : "bg-red-500 text-white"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {adjustType === "bonus" ? "+" : "-"}
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">原因</label>
                    <input
                      type="text"
                      value={adjustReason}
                      onChange={(e) => setAdjustReason(e.target.value)}
                      placeholder={adjustType === "bonus" ? "例如：今天特别乖" : "例如：捣乱"}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      maxLength={20}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => setSelectedMemberForAdjust(null)}
                      className="flex-1"
                    >
                      取消
                    </Button>
                    <Button
                      variant={adjustType === "bonus" ? "primary" : "danger"}
                      onClick={handleAdjustPoints}
                      disabled={!adjustReason.trim()}
                      className="flex-1"
                    >
                      确认
                    </Button>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </Modal>
    </>
  );
}

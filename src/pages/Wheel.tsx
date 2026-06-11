import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Gift,
  Star,
  RotateCcw,
  Coins,
  Sparkles,
  ShieldCheck,
  Ticket,
  RefreshCw,
  Smile,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import Modal from "@/components/Modal";
import Button from "@/components/Button";
import type { WheelPrize } from "@/types";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  coins: Coins,
  sparkles: Sparkles,
  "shield-check": ShieldCheck,
  ticket: Ticket,
  "refresh-cw": RefreshCw,
  smile: Smile,
  gift: Gift,
  star: Star,
};

const PRIZE_COUNT = 9;
const SECTOR_DEG = 360 / PRIZE_COUNT;
const MIN_SPINS = 3;
const SPIN_DURATION = 4500;

export default function Wheel() {
  const navigate = useNavigate();
  const {
    currentMemberId,
    getAvailableSpins,
    getWheelPrizePool,
    spinWheel,
    addNotification,
  } = useAppStore();

  const prizePool = useMemo(() => getWheelPrizePool(), [getWheelPrizePool]);
  const availableSpins = getAvailableSpins(currentMemberId);

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [wonPrize, setWonPrize] = useState<WheelPrize | null>(null);

  const conicGradient = useMemo(() => {
    const parts = prizePool.map((prize, index) => {
      const start = index * SECTOR_DEG;
      const end = (index + 1) * SECTOR_DEG;
      return `${prize.color} ${start}deg ${end}deg`;
    });
    return `conic-gradient(${parts.join(", ")})`;
  }, [prizePool]);

  const handleSpin = () => {
    if (isSpinning || availableSpins <= 0) return;

    const result = spinWheel(currentMemberId);
    if (!result.success || !result.prize) {
      addNotification(result.message, "warning");
      return;
    }

    const prize = result.prize;
    const prizeIndex = prizePool.findIndex((p) => p.id === prize.id);
    if (prizeIndex === -1) return;

    setIsSpinning(true);
    setWonPrize(prize);

    const targetMod = (360 - (prizeIndex * SECTOR_DEG + SECTOR_DEG / 2)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = ((targetMod - currentMod) % 360 + 360) % 360;
    const finalRotation = rotation + MIN_SPINS * 360 + delta;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setShowResult(true);
    }, SPIN_DURATION);
  };

  const handleCloseResult = () => {
    setShowResult(false);
    setWonPrize(null);
  };

  const WonIcon = wonPrize ? iconMap[wonPrize.icon] || Gift : Gift;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 flex flex-col">
      <div className="flex items-center justify-between px-4 pt-8 pb-4">
        <button
          onClick={() => navigate("/")}
          className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-300" />
          幸运大转盘
        </h1>
        <div className="w-10 h-10" />
      </div>

      <div className="flex-1 flex flex-col items-center px-4 pt-4">
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-5 py-2 mb-6 flex items-center gap-2">
          <Gift className="w-4 h-4 text-yellow-200" />
          <span className="text-white font-semibold">
            今日剩余次数：{availableSpins} 次
          </span>
        </div>

        <div className="relative w-[320px] h-[320px] flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 shadow-2xl" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-100 to-yellow-50 shadow-inner" />
          <div
            className="absolute inset-4 rounded-full shadow-inner overflow-hidden"
            style={{
              background: conicGradient,
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning
                ? `transform ${SPIN_DURATION}ms cubic-bezier(0.17, 0.67, 0.2, 1)`
                : "none",
            }}
          >
            {prizePool.map((prize, index) => {
              const angle = index * SECTOR_DEG + SECTOR_DEG / 2;
              const rad = (angle - 90) * (Math.PI / 180);
              const radius = 38;
              const x = 50 + radius * Math.cos(rad);
              const y = 50 + radius * Math.sin(rad);
              const Icon = iconMap[prize.icon] || Gift;
              return (
                <div
                  key={prize.id}
                  className="absolute"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                  }}
                >
                  <div className="flex flex-col items-center gap-0.5 w-12">
                    <Icon className="w-5 h-5 text-white drop-shadow-md" />
                    <span className="text-[10px] font-bold text-white drop-shadow-md text-center leading-tight whitespace-nowrap">
                      {prize.name}
                    </span>
                  </div>
                </div>
              );
            })}
            <div className="absolute inset-0 rounded-full border-4 border-white/40 pointer-events-none" />
          </div>

          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-20">
            <div className="relative">
              <div
                className="w-0 h-0 border-l-[16px] border-r-[16px] border-t-[28px] border-l-transparent border-r-transparent border-t-red-600 drop-shadow-lg"
                style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}
              />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white shadow-md" />
            </div>
          </div>

          <div className="absolute w-20 h-20 rounded-full bg-gradient-to-br from-white via-gray-50 to-gray-200 shadow-2xl flex items-center justify-center z-10 border-4 border-white">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-inner">
              <Star className="w-7 h-7 text-yellow-300 drop-shadow" />
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-2 mt-6 mb-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-yellow-300 shadow-md animate-pulse"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>

        <div className="w-full max-w-xs mt-2">
          <Button
            onClick={handleSpin}
            disabled={isSpinning || availableSpins <= 0}
            size="lg"
            className="w-full text-lg py-4 shadow-xl shadow-red-500/30"
            icon={isSpinning ? undefined : <RotateCcw className={`w-6 h-6 ${!isSpinning ? "animate-spin" : ""}`} />}
            loading={isSpinning}
          >
            {isSpinning
              ? "转动中..."
              : availableSpins <= 0
              ? "今日次数已用完"
              : "开始转动"}
          </Button>
          {availableSpins <= 0 && (
            <p className="text-center text-white/80 text-sm mt-3">
              明天再来试试手气吧～
            </p>
          )}
        </div>

        <div className="mt-8 w-full max-w-xs bg-white/15 backdrop-blur-sm rounded-2xl p-4 mb-6">
          <h3 className="text-white font-bold mb-3 flex items-center gap-2">
            <Gift className="w-4 h-4" />
            奖品一览
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {prizePool.map((prize) => {
              const Icon = iconMap[prize.icon] || Gift;
              return (
                <div
                  key={prize.id}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/10"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: prize.color }}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-[10px] text-white text-center leading-tight">
                    {prize.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        isOpen={showResult}
        onClose={handleCloseResult}
        showCloseButton={false}
        className="!max-w-sm"
      >
        {wonPrize && (
          <div className="flex flex-col items-center py-4">
            <div className="text-5xl mb-4 animate-bounce">🎉</div>
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center mb-4 shadow-xl"
              style={{
                backgroundColor: wonPrize.color,
                boxShadow: `0 10px 30px ${wonPrize.color}50`,
              }}
            >
              <WonIcon className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              恭喜获得
            </h2>
            <div className="text-xl font-bold mb-6 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
              {wonPrize.name}
            </div>
            {wonPrize.type === "points" && wonPrize.value && (
              <div className="bg-orange-50 rounded-xl px-4 py-2 mb-6 flex items-center gap-2">
                <Coins className="w-5 h-5 text-orange-500" />
                <span className="text-orange-700 font-medium">
                  +{wonPrize.value} 积分已到账
                </span>
              </div>
            )}
            {wonPrize.type === "none" && (
              <div className="bg-gray-50 rounded-xl px-4 py-2 mb-6 text-gray-600 text-sm">
                下次一定能中大奖！
              </div>
            )}
            <Button onClick={handleCloseResult} className="w-full" size="lg">
              太棒了！
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

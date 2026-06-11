import { useAppStore } from "@/store/useAppStore";

export default function FloatingPoints() {
  const { floatingPoints } = useAppStore();

  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {floatingPoints.map((fp) => (
        <div
          key={fp.id}
          className="absolute text-2xl font-bold text-green-500 animate-float-up"
          style={{ left: fp.x || "50%", top: fp.y || "50%" }}
        >
          +{fp.amount}
        </div>
      ))}
    </div>
  );
}

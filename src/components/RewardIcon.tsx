import {
  Tv,
  Tablet,
  Gift,
  Car,
  Sofa,
  Utensils,
  Gamepad2,
  BookOpen,
  Star,
  Heart,
  Trophy,
  Sparkles,
  Target,
  ShoppingBag,
  Calendar,
} from "lucide-react";
import type { ComponentType } from "react";

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  tv: Tv,
  tablet: Tablet,
  gift: Gift,
  car: Car,
  sofa: Sofa,
  utensils: Utensils,
  gamepad: Gamepad2,
  book: BookOpen,
  star: Star,
  heart: Heart,
  trophy: Trophy,
  sparkles: Sparkles,
  target: Target,
  "shopping-bag": ShoppingBag,
  calendar: Calendar,
};

interface RewardIconProps {
  icon: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-5 h-5",
  md: "w-8 h-8",
  lg: "w-12 h-12",
};

const bgColors = [
  "bg-blue-100 text-blue-600",
  "bg-purple-100 text-purple-600",
  "bg-pink-100 text-pink-600",
  "bg-green-100 text-green-600",
  "bg-orange-100 text-orange-600",
  "bg-cyan-100 text-cyan-600",
  "bg-amber-100 text-amber-600",
  "bg-rose-100 text-rose-600",
];

export default function RewardIcon({ icon, size = "md", className }: RewardIconProps) {
  const IconComponent = iconMap[icon] || Gift;
  const colorIndex = icon.charCodeAt(0) % bgColors.length;
  const bgColorClass = bgColors[colorIndex];

  return (
    <div className={`rounded-2xl p-3 ${bgColorClass} ${className}`}>
      <IconComponent className={sizeClasses[size]} />
    </div>
  );
}

import { avatarColors } from "@/data/mockData";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

interface AvatarProps {
  avatar: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showBorder?: boolean;
}

const sizeClasses = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-14 h-14 text-xl",
  xl: "w-20 h-20 text-2xl",
};

export default function Avatar({ avatar, name, size = "md", className, showBorder = false }: AvatarProps) {
  const bgColor = avatarColors[avatar] || "#6B7280";
  const initial = name.charAt(0);

  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-bold text-white shadow-md",
        sizeClasses[size],
        showBorder && "ring-4 ring-white ring-offset-2 ring-offset-orange-100",
        className
      )}
      style={{ backgroundColor: bgColor }}
    >
      <User className={cn(size === "sm" ? "w-4 h-4" : size === "md" ? "w-5 h-5" : "w-8 h-8")} />
    </div>
  );
}

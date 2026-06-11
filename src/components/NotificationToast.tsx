import { useEffect } from "react";
import { X, Check, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

const iconMap = {
  success: Check,
  error: AlertCircle,
  warning: AlertCircle,
  info: Info,
};

const colorMap = {
  success: "bg-green-500",
  error: "bg-red-500",
  warning: "bg-yellow-500",
  info: "bg-blue-500",
};

export default function NotificationToast() {
  const { notifications, removeNotification } = useAppStore();

  return (
    <div className="fixed top-4 left-4 right-4 z-50 flex flex-col gap-2 max-w-md mx-auto pointer-events-none">
      {notifications.map((notification) => {
        const Icon = iconMap[notification.type];
        return (
          <div
            key={notification.id}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white animate-slide-down pointer-events-auto",
              colorMap[notification.type]
            )}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="flex-1 text-sm font-medium">{notification.message}</span>
            <button
              onClick={() => removeNotification(notification.id)}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

import { Check } from "lucide-react";

function NotificationItem({ notification, onMarkAsRead }) {
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className={`border-b border-white/[0.06] px-4 py-3 transition hover:bg-white/[0.04] ${
        !notification.isRead ? "bg-[#D95B53]/[0.07]" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
            notification.isRead ? "bg-[#777B7E]" : "bg-[#D95B53]"
          }`}
        />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#F3F1ED]">
            {notification.title}
          </p>

          <p className="mt-1 break-words text-xs leading-5 text-[#B7B8B8]">
            {notification.message}
          </p>

          <p className="mt-2 text-[10px] text-[#85898C]">
            {formatDate(notification.createdAt)}
          </p>
        </div>

        {!notification.isRead && (
          <button
            type="button"
            title="Mark as read"
            onClick={() => onMarkAsRead(notification)}
            className="shrink-0 rounded-lg p-2 text-[#B7B8B8] hover:bg-white/10 hover:text-white"
          >
            <Check size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export default NotificationItem;
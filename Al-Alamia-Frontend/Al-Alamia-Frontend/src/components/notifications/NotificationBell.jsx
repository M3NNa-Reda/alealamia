import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  X,
} from "lucide-react";

import {
  getNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationServices";

import NotificationItem from "./NotificationItem";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const notificationRef = useRef(null);

  const fetchUnreadCount = async () => {
    try {
      const data = await getUnreadNotificationsCount();
      setUnreadCount(data.count ?? 0);
    } catch (error) {
      console.error("Failed to load unread notifications count:", error);
    }
  };

  const fetchNotifications = async () => {
    setLoadingNotifications(true);

    try {
      const data = await getNotifications(false, 50);
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("Failed to load notifications.");
      console.error(error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleNotifications = async () => {
    const nextState = !showNotifications;
    setShowNotifications(nextState);

    if (nextState) {
      await fetchNotifications();
      await fetchUnreadCount();
    }
  };

  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;

    try {
      await markNotificationAsRead(notification.id);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      toast.error("Failed to mark notification as read.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);

      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error("Failed to mark notifications as read.");
    }
  };

  return (
    <div className="relative" ref={notificationRef}>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={showNotifications}
        onClick={handleToggleNotifications}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.05] text-[#D0D0CE] transition duration-200 hover:border-white/15 hover:bg-white/10 hover:text-white"
      >
        <Bell size={19} strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#383B3E] bg-[#D95B53] px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div className="absolute right-0 top-14 z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-white/10 bg-[#303336] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-[#F3F1ED]">
                Notifications
              </h3>

              <p className="mt-1 text-xs text-[#B7B8B8]">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={fetchNotifications}
                title="Refresh"
                className="rounded-lg p-2 text-[#B7B8B8] hover:bg-white/10 hover:text-white"
              >
                <RefreshCw size={15} />
              </button>

              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
                title="Mark all as read"
                className="rounded-lg p-2 text-[#B7B8B8] hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={16} />
              </button>

              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                title="Close"
                className="rounded-lg p-2 text-[#B7B8B8] hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loadingNotifications ? (
              <div className="flex justify-center py-10">
                <RefreshCw className="animate-spin text-[#D95B53]" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell
                  size={28}
                  className="mx-auto mb-3 text-[#777B7E]"
                />

                <p className="text-sm font-semibold text-[#F3F1ED]">
                  No notifications
                </p>

                <p className="mt-1 text-xs text-[#B7B8B8]">
                  You're all caught up!
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                />
              ))
            )}
          </div>

          <div className="border-t border-white/10 px-4 py-2">
            <p className="text-center text-[10px] text-[#85898C]">
              Showing your latest 50 notifications
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
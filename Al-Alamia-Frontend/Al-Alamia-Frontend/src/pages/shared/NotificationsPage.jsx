import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Inbox,
  CircleDot,
} from "lucide-react";

import {
  getNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/notificationServices";

import NotificationItem from "../../components/notifications/NotificationItem";

function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);

    try {
      const unreadOnly = filter === "unread";

      const [notificationsData, countData] = await Promise.all([
        getNotifications(unreadOnly, 100),
        getUnreadNotificationsCount(),
      ]);

      setNotifications(
        Array.isArray(notificationsData) ? notificationsData : []
      );

      setUnreadCount(countData.count ?? 0);
    } catch (error) {
      toast.error("Failed to load notifications.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;

    try {
      await markNotificationAsRead(notification.id);

      if (filter === "unread") {
        setNotifications((previous) =>
          previous.filter((item) => item.id !== notification.id)
        );
      } else {
        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      setUnreadCount((previous) => Math.max(0, previous - 1));

      toast.success("Notification marked as read.");
    } catch (error) {
      toast.error("Failed to mark notification as read.");
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      await markAllNotificationsAsRead();

      if (filter === "unread") {
        setNotifications([]);
      } else {
        setNotifications((previous) =>
          previous.map((item) => ({ ...item, isRead: true }))
        );
      }

      setUnreadCount(0);

      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error("Failed to mark notifications as read.");
    }
  };

  const unreadNotifications = notifications.filter(
    (notification) => !notification.isRead
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#D95B53]">
            <Bell size={18} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Your Updates
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#F3F1ED] sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-[#B7B8B8]">
            Stay updated with the latest activity on your account.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          disabled={loading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-[#D0D0CE] transition hover:bg-white/10 hover:text-white disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.08] bg-[#383B3E] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#B7B8B8]">
                Total Notifications
              </p>

              <p className="mt-2 text-3xl font-bold text-[#F3F1ED]">
                {notifications.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.07] text-[#D95B53]">
              <Inbox size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#383B3E] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#B7B8B8]">
                Unread Notifications
              </p>

              <p className="mt-2 text-3xl font-bold text-[#F08077]">
                {unreadCount}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D95B53]/10 text-[#F08077]">
              <CircleDot size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#383B3E]">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                filter === "all"
                  ? "bg-[#D95B53] text-white"
                  : "text-[#B7B8B8] hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              All
            </button>

            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                filter === "unread"
                  ? "bg-[#D95B53] text-white"
                  : "text-[#B7B8B8] hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              Unread
            </button>
          </div>

          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#F08077] transition hover:bg-[#D95B53]/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={16} />
            Mark all as read
          </button>
        </div>

        <div>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <RefreshCw
                size={28}
                className="animate-spin text-[#D95B53]"
              />

              <p className="mt-3 text-sm text-[#B7B8B8]">
                Loading notifications...
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.05] text-[#777B7E]">
                <Bell size={30} />
              </div>

              <h3 className="mt-4 text-base font-bold text-[#F3F1ED]">
                {filter === "unread"
                  ? "No unread notifications"
                  : "No notifications yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-[#B7B8B8]">
                {filter === "unread"
                  ? "You're all caught up. There are no unread notifications."
                  : "When something happens on your account, you'll see it here."}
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

        {!loading && notifications.length > 0 && (
          <div className="border-t border-white/[0.08] px-5 py-3">
            <p className="text-center text-xs text-[#85898C]">
              Showing {notifications.length} notifications
              {filter === "unread" && ` · ${unreadNotifications.length} unread`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default NotificationsPage;
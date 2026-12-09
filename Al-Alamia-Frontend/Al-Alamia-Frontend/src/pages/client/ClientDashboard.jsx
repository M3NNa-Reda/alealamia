import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import ClientLayout from "../../layouts/ClientLayout";
import { getMyProjects } from "../../services/projectServices";
import { getMyMeetings } from "../../services/meetingServices";
import api from "../../services/api";

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const projectStatusMap = {
  0: "Pending",
  1: "Under Review",
  2: "Price Set",
  3: "In Progress",
  4: "Completed",
  5: "Cancelled",
};

const meetingStatusMap = {
  0: "Pending",
  1: "Accepted",
  2: "Rejected",
};

const getStatus = (status) => {
  if (status === null || status === undefined) return "Unknown";

  if (typeof status === "number" || /^\d+$/.test(String(status))) {
    return projectStatusMap[Number(status)] || "Unknown";
  }

  return String(status)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .trim();
};

const getMeetingStatus = (status) => {
  if (status === null || status === undefined) return "Unknown";

  if (typeof status === "number" || /^\d+$/.test(String(status))) {
    return meetingStatusMap[Number(status)] || "Unknown";
  }

  return String(status)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .trim();
};

const getStatusType = (status) => {
  const value = getStatus(status).toLowerCase();

  if (value === "completed") {
    return "completed";
  }

  if (value === "in progress") {
    return "active";
  }

  if (
    value === "pending" ||
    value === "under review" ||
    value === "price set"
  ) {
    return "pending";
  }

  return "other";
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatShortDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  loading,
  link,
}) {
  const content = (
    <div className="group relative overflow-hidden rounded-2xl border border-[#292929] bg-[#191919] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#48403E]">
      <div
        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl opacity-10 ${accent}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[12px] font-medium text-[#929292]">{title}</p>

          <div className="mt-4 text-[32px] font-semibold tracking-tight text-[#F2F0EC]">
            {loading ? (
              <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-[#303030]" />
            ) : (
              value
            )}
          </div>

          <p className="mt-2 text-[11px] text-[#777777]">{subtitle}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.035] text-[#D75A54]">
          <Icon size={20} strokeWidth={1.7} />
        </div>
      </div>

      {link && (
        <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-[#777777]">
          <span>View details</span>
          <ArrowUpRight
            size={14}
            className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E45C55]"
          />
        </div>
      )}
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
}

function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#292929] bg-[#191919] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292929] px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-[15px] font-semibold text-[#EEECE8]">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-[11px] text-[#777777]">{subtitle}</p>
          )}
        </div>

        {action}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function EmptyMessage({ icon: Icon, title, description }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#242424] text-[#777777]">
        <Icon size={21} strokeWidth={1.5} />
      </div>

      <p className="text-sm font-medium text-[#DAD7D2]">{title}</p>

      <p className="mt-2 max-w-xs text-xs leading-6 text-[#777777]">
        {description}
      </p>
    </div>
  );
}

function ProjectActivityChart({ projects }) {
  const months = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      const count = projects.filter((project) => {
        if (!project.createdAt) return false;

        const created = new Date(project.createdAt);

        return (
          created.getFullYear() === date.getFullYear() &&
          created.getMonth() === date.getMonth()
        );
      }).length;

      return {
        label: date.toLocaleDateString("en-US", { month: "short" }),
        count,
      };
    });
  }, [projects]);

  const maxCount = Math.max(...months.map((month) => month.count), 1);

  return (
    <div>
      <div className="mb-7 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-semibold text-[#F0EDE9]">
            {projects.length}
          </p>

          <p className="mt-1 text-[11px] text-[#777777]">
            Projects in your workspace
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-[#999999]">
          <span className="h-2 w-2 rounded-full bg-[#D94A45]" />
          Created projects
        </div>
      </div>

      <div className="grid h-[175px] grid-cols-6 items-end gap-3 border-b border-[#333333] pb-0">
        {months.map((month) => {
          const height =
            month.count === 0 ? 4 : Math.max((month.count / maxCount) * 100, 9);

          return (
            <div
              key={month.label}
              className="flex h-full flex-col items-center justify-end gap-3"
            >
              <span className="text-[10px] tabular-nums text-[#929292]">
                {month.count}
              </span>

              <div className="flex h-[125px] w-full items-end justify-center">
                <div
                  className="w-full max-w-[38px] rounded-t-md bg-gradient-to-t from-[#8D2926] to-[#E65B54] transition-all duration-500"
                  style={{ height: `${height}%` }}
                />
              </div>

              <span className="mb-3 text-[10px] text-[#858585]">
                {month.label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[10px] text-[#686868]">
        Project creation activity over the last six months
      </p>
    </div>
  );
}

function ProjectStatusChart({ projects }) {
  const groups = [
    {
      key: "active",
      label: "Active",
      color: "bg-[#D95B53]",
      hex: "#D95B53",
    },
    {
      key: "completed",
      label: "Completed",
      color: "bg-[#6B9D83]",
      hex: "#6B9D83",
    },
    {
      key: "pending",
      label: "Pending",
      color: "bg-[#C69A59]",
      hex: "#C69A59",
    },
    {
      key: "other",
      label: "Other",
      color: "bg-[#777777]",
      hex: "#777777",
    },
  ];

  const counts = groups.map((group) => ({
    ...group,
    count: projects.filter(
      (project) => getStatusType(project.status) === group.key
    ).length,
  }));

  const total = projects.length;

  const gradient =
    total === 0
      ? "#333333 0% 100%"
      : counts
          .map((group, index) => {
            const start = counts
              .slice(0, index)
              .reduce((sum, item) => sum + item.count, 0);

            const end = start + group.count;

            return `${group.hex} ${(start / total) * 100}% ${(end / total) * 100}%`;
          })
          .join(", ");

  return (
    <div>
      <div className="mb-7 flex items-center gap-5">
        <div
          className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        >
          <div className="flex h-[94px] w-[94px] flex-col items-center justify-center rounded-full bg-[#191919]">
            <span className="text-2xl font-semibold text-white">{total}</span>

            <span className="mt-1 text-[9px] uppercase tracking-wider text-[#777777]">
              Projects
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          {counts.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${item.color}`} />

                <span className="text-[11px] text-[#999999]">
                  {item.label}
                </span>
              </div>

              <span className="text-xs font-semibold tabular-nums text-[#E7E4DF]">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[10px] leading-5 text-[#686868]">
        Status groups are calculated from the status values returned by the
        projects API.
      </p>
    </div>
  );
}

function ClientDashboard() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [markingRead, setMarkingRead] = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(false);

    const results = await Promise.allSettled([
      getMyProjects(),
      getMyMeetings(),
      api.get("/notifications", {
        params: { unreadOnly: false, take: 5 },
      }),
      api.get("/notifications/unread-count"),
    ]);

    let hasError = false;

    if (results[0].status === "fulfilled") {
      setProjects(getArray(results[0].value));
    } else {
      setProjects([]);
      hasError = true;
    }

    if (results[1].status === "fulfilled") {
      setMeetings(getArray(results[1].value));
    } else {
      setMeetings([]);
      hasError = true;
    }

    if (results[2].status === "fulfilled") {
      setNotifications(getArray(results[2].value.data));
    } else {
      setNotifications([]);
      hasError = true;
    }

    if (results[3].status === "fulfilled") {
      setUnreadCount(Number(results[3].value.data?.count) || 0);
    } else {
      setUnreadCount(0);
      hasError = true;
    }

    setError(hasError);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const activeProjects = projects.filter(
    (project) => getStatusType(project.status) === "active"
  ).length;

  const completedProjects = projects.filter(
    (project) => getStatusType(project.status) === "completed"
  ).length;

  const upcomingMeetings = [...meetings]
    .filter((meeting) => {
      if (!meeting.proposedAt) return false;

      const meetingDate = new Date(meeting.proposedAt);

      if (
        Number.isNaN(meetingDate.getTime()) ||
        meetingDate.getTime() < Date.now()
      ) {
        return false;
      }

      const status = getMeetingStatus(meeting.status);

      return status === "Pending" || status === "Accepted";
    })
    .sort(
      (a, b) =>
        new Date(a.proposedAt).getTime() -
        new Date(b.proposedAt).getTime()
    )
    .slice(0, 4);

  const recentProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const fullName = user?.fullName || "Client";
  const firstName = fullName.trim().split(/\s+/)[0];

  const stats = [
    {
      title: "Total projects",
      value: projects.length,
      subtitle: "All your projects",
      icon: FolderKanban,
      link: "/client/projects",
      accent: "bg-[#D94A45]",
    },
    {
      title: "Active projects",
      value: activeProjects,
      subtitle: "Currently in progress",
      icon: Activity,
      link: "/client/projects",
      accent: "bg-[#C69A59]",
    },
    {
      title: "Completed projects",
      value: completedProjects,
      subtitle: "Successfully completed",
      icon: CheckCircle2,
      link: "/client/projects",
      accent: "bg-[#6B9D83]",
    },
    {
      title: "Total meetings",
      value: meetings.length,
      subtitle: "Your meeting requests",
      icon: CalendarDays,
      link: "/client/meetings",
      accent: "bg-[#8799B5]",
    },
  ];

  const handleMarkAsRead = async (id) => {
    const notification = notifications.find((item) => item.id === id);

    if (!notification || notification.isRead) return;

    setMarkingRead(id);

    try {
      await api.post(`/notifications/${id}/read`);

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch {
      toast.error("Unable to mark notification as read. Please try again.");
    } finally {
      setMarkingRead(null);
    }
  };

  return (
    <ClientLayout>
      <div className="mx-auto max-w-[1500px] space-y-7 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D95B53]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D95B53]" />
              Overview
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#F2F0EC] sm:text-3xl">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2 text-xs text-[#858585] sm:text-sm">
              Here's what's happening with your workspace today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchDashboard}
              disabled={loading}
              title="Refresh dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#303030] bg-[#191919] text-[#999999] transition hover:border-[#555555] hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <Link
              to="/client/projects/create"
              className="flex h-10 items-center gap-2 rounded-xl bg-[#D9433D] px-4 text-xs font-semibold text-white transition hover:bg-[#EB554E]"
            >
              <Plus size={16} />
              New project
            </Link>
          </div>
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#713A36] bg-[#2B1B1A] px-4 py-3 text-xs text-[#E6A39D]">
            <span>
              Some dashboard information could not be loaded. Please try
              refreshing.
            </span>

            <button
              type="button"
              onClick={fetchDashboard}
              className="font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              {...stat}
              loading={loading}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Panel
            title="Project activity"
            subtitle="Your project creation overview"
            action={
              <span className="rounded-lg border border-[#343434] px-3 py-1.5 text-[10px] text-[#999999]">
                Last 6 months
              </span>
            }
          >
            {loading ? (
              <div className="h-[230px] animate-pulse rounded-xl bg-[#222222]" />
            ) : (
              <ProjectActivityChart projects={projects} />
            )}
          </Panel>

          <Panel
            title="Project status"
            subtitle="A breakdown of your workspace"
          >
            {loading ? (
              <div className="h-[230px] animate-pulse rounded-xl bg-[#222222]" />
            ) : (
              <ProjectStatusChart projects={projects} />
            )}
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Panel
            title="Recent projects"
            subtitle="Your latest project updates"
            action={
              <Link
                to="/client/projects"
                className="flex items-center gap-1 text-[11px] font-semibold text-[#D95B53] hover:text-[#F07870]"
              >
                View all <ArrowUpRight size={14} />
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex animate-pulse gap-4">
                    <div className="h-10 w-10 rounded-xl bg-[#2A2A2A]" />

                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-3 w-1/3 rounded bg-[#2A2A2A]" />
                      <div className="h-2.5 w-1/2 rounded bg-[#242424]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentProjects.length === 0 ? (
              <EmptyMessage
                icon={BriefcaseBusiness}
                title="No projects yet"
                description="Your projects will appear here once you create your first request."
              />
            ) : (
              <div className="divide-y divide-[#292929]">
                {recentProjects.map((project) => (
                  <Link
                    key={project.id}
                    to={`/client/projects/${project.id}`}
                    className="group flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#343434] bg-[#222222] text-[#D95B53]">
                      <FolderKanban size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#EAE7E2] transition group-hover:text-white">
                        {project.title || "Untitled project"}
                      </p>

                      <p className="mt-1.5 text-[10px] text-[#777777]">
                        Created {formatDate(project.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-lg bg-[#242424] px-2.5 py-1.5 text-[10px] text-[#A5A19C]">
                        {getStatus(project.status)}
                      </span>

                      <ArrowUpRight
                        size={15}
                        className="text-[#777777] transition group-hover:text-[#D95B53]"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Panel>

          <div className="space-y-5">
            <Panel
              title="Upcoming meetings"
              subtitle="Your pending and accepted meetings"
              action={
                <Link
                  to="/client/meetings"
                  className="text-[11px] font-semibold text-[#D95B53] hover:text-[#F07870]"
                >
                  View all
                </Link>
              }
            >
              {loading ? (
                <div className="h-32 animate-pulse rounded-xl bg-[#222222]" />
              ) : upcomingMeetings.length === 0 ? (
                <EmptyMessage
                  icon={CalendarDays}
                  title="Nothing scheduled"
                  description="Upcoming pending and accepted meetings will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {upcomingMeetings.map((meeting) => {
                    const status = getMeetingStatus(meeting.status);

                    return (
                      <div
                        key={meeting.id}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[#30201F] text-[#E47A72]">
                          <CalendarDays size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#EAE7E2]">
                            Meeting #{meeting.id}
                          </p>

                          <p className="mt-1 text-[10px] text-[#777777]">
                            {formatDate(meeting.proposedAt)}
                          </p>
                        </div>

                        <span
                          className={`rounded-lg px-2 py-1 text-[10px] ${
                            status === "Accepted"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Panel>

            <Panel
              title="Notifications"
              subtitle={`${unreadCount} unread notifications`}
              action={<Bell size={17} className="text-[#D95B53]" />}
            >
              {loading ? (
                <div className="h-32 animate-pulse rounded-xl bg-[#222222]" />
              ) : notifications.length === 0 ? (
                <EmptyMessage
                  icon={Bell}
                  title="You're all caught up"
                  description="New updates will appear here."
                />
              ) : (
                <div className="space-y-4">
                  {notifications.slice(0, 4).map((notification) => (
                    <div
                      key={notification.id}
                      className="flex items-start gap-3"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          notification.isRead
                            ? "bg-[#555555]"
                            : "bg-[#D95B53]"
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#E5E2DE]">
                          {notification.title || "Notification"}
                        </p>

                        <p className="mt-1 text-[10px] leading-5 text-[#858585]">
                          {notification.message || "No additional details."}
                        </p>

                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-[9px] text-[#666666]">
                            {formatShortDate(notification.createdAt)}
                          </span>

                          {!notification.isRead && (
                            <button
                              type="button"
                              disabled={markingRead === notification.id}
                              onClick={() =>
                                handleMarkAsRead(notification.id)
                              }
                              className="text-[9px] font-semibold text-[#D95B53] hover:text-[#F07870] disabled:opacity-50"
                            >
                              {markingRead === notification.id
                                ? "Updating..."
                                : "Mark as read"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/client/projects/create"
            className="group flex items-center justify-between rounded-xl border border-[#292929] bg-[#191919] p-5 transition hover:border-[#75413E]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34201F] text-[#D95B53]">
                <Plus size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#EAE7E2]">
                  Create a project
                </p>

                <p className="mt-1 text-[10px] text-[#777777]">
                  Start a new request
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={16}
              className="text-[#777777] group-hover:text-[#D95B53]"
            />
          </Link>

          <Link
            to="/client/meetings"
            className="group flex items-center justify-between rounded-xl border border-[#292929] bg-[#191919] p-5 transition hover:border-[#75413E]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#252C35] text-[#91A8C7]">
                <CalendarDays size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#EAE7E2]">
                  Manage meetings
                </p>

                <p className="mt-1 text-[10px] text-[#777777]">
                  View your schedule
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={16}
              className="text-[#777777] group-hover:text-[#D95B53]"
            />
          </Link>

          <Link
            to="/client/profile"
            className="group flex items-center justify-between rounded-xl border border-[#292929] bg-[#191919] p-5 transition hover:border-[#75413E]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#29342D] text-[#8EBA9B]">
                <Users size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#EAE7E2]">
                  Your profile
                </p>

                <p className="mt-1 text-[10px] text-[#777777]">
                  Manage your information
                </p>
              </div>
            </div>

            <ArrowUpRight
              size={16}
              className="text-[#777777] group-hover:text-[#D95B53]"
            />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#292929] pt-5 text-[10px] text-[#626262]">
          <span>AL-ALAMIA / CLIENT OVERVIEW</span>
          <span>© {new Date().getFullYear()} Al-Alamia</span>
        </div>
      </div>
    </ClientLayout>
  );
}

export default ClientDashboard;
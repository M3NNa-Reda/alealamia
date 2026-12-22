import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { BrandMark, Wordmark } from "../components/brand/BrandMark.jsx";
import { LangSwitch } from "../i18n/index.jsx";
import { toast } from "react-toastify";
import {
  Users,
  UserCheck,
  FolderKanban,
  ListTodo,
  ShieldCheck,
  CalendarDays,
  Headset,
  Megaphone,
  ShieldBan,
  BriefcaseBusiness,
  Package,
  Layers,
  History,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import NotificationBell from "../components/notifications/NotificationBell";

const navigationItems = [
  {
    title: "User Management",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Pending Freelancers",
    path: "/admin/freelancers",
    icon: UserCheck,
  },
  {
    title: "Blocked Freelancers",
    path: "/admin/blocked-freelancers",
    icon: ShieldBan,
  },
  {
    title: "Projects",
    path: "/admin/projects",
    icon: FolderKanban,
  },
  {
    title: "Tasks",
    path: "/admin/tasks",
    icon: ListTodo,
  },
  {
    title: "Services",
    path: "/admin/services",
    icon: BriefcaseBusiness,
  },
  {
    title: "Solutions",
    path: "/admin/solutions",
    icon: Package,
  },
  {
    title: "Tracks & Skills",
    path: "/admin/tracks",
    icon: Layers,
  },
  {
    title: "Marketing Packages",
    path: "/admin/marketing/packages",
    icon: Megaphone,
  },
  {
    title: "Meetings",
    path: "/admin/meetings",
    icon: CalendarDays,
  },
  {
    title: "Support Tickets",
    path: "/admin/support",
    icon: Headset,
  },
  {
    title: "Activity",
    path: "/admin/activity",
    icon: History,
  },
];

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = () => {
    if (
      location.pathname.startsWith("/admin/freelancers/") &&
      location.pathname !== "/admin/freelancers/"
    ) {
      return "Freelancer Details";
    }

    const currentItem = navigationItems.find(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
    );

    return currentItem?.title || "Admin Management";
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/login", { replace: true });
  };

  const fullName = user?.fullName || "Administrator";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#303336] text-[#F3F1ED] md:flex">
      <aside className="flex w-full shrink-0 flex-col border-b border-[#4A4D50] bg-[#272A2D] md:min-h-screen md:w-64 md:border-b-0 md:border-e">
        <div className="border-b border-[#4A4D50] px-6 py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 p-1.5">
              <BrandMark size={32} tone="dark" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                <Wordmark variant="caps" />
              </h1>

              <p className="mt-1 text-xs text-[#A7A9AB]">
                ADMIN PANEL
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#85898C]">
            Management
          </p>

          <div className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#D95B53]/15 text-[#E98A83]"
                        : "text-[#B7B8B8] hover:bg-[#383B3E] hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-[#4A4D50] p-5">
          <div className="flex items-center gap-3 rounded-lg bg-[#303336] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D95B53]/15">
              <ShieldCheck size={18} className="text-[#D95B53]" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {fullName}
              </p>

              <p className="text-xs text-[#85898C]">
                Administrator
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#383B3E]/95 px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.08)] backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B7B8B8]">
              Admin Workspace
            </p>

            <h2 className="truncate text-lg font-bold tracking-tight text-[#F3F1ED] sm:text-xl">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <NotificationBell />

            <div className="hidden h-9 w-px bg-white/10 sm:block" />

            <div className="flex items-center gap-3 rounded-xl p-1.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D95B53]/30 bg-[#D95B53]/15 text-sm font-bold text-[#F08077]">
                {initials}
              </div>

              <div className="hidden sm:block">
                <p className="max-w-36 truncate text-sm font-semibold text-[#F3F1ED]">
                  {fullName}
                </p>

                <p className="mt-0.5 text-[11px] text-[#B7B8B8]">
                  Administrator
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden text-[#B7B8B8] sm:block"
              />
            </div>

            <LangSwitch className="text-[#F3F1ED]" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-[#D95B53]/25 bg-[#D95B53]/10 px-3 py-2.5 text-sm font-semibold text-[#F08077] transition duration-200 hover:border-[#D95B53]/40 hover:bg-[#D95B53]/20 hover:text-[#FFAAA3]"
            >
              <LogOut size={16} />
              <span className="hidden xl:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
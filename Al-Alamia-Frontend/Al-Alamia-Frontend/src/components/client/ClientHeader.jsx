import { useLocation, useNavigate } from "react-router-dom";
import { LangSwitch } from "../../i18n/index.jsx";
import { toast } from "react-toastify";
import { useAuth } from "../../context/useAuth";
import {
  LogOut,
  ChevronDown,
} from "lucide-react";

import NotificationBell from "../notifications/NotificationBell";

function ClientHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;

    if (path === "/client/dashboard") return "Dashboard";
    if (path === "/client/profile") return "My Profile";
    if (path === "/client/projects") return "My Projects";
    if (path === "/client/projects/create") return "Create Project";
    if (path.startsWith("/client/projects/")) return "Project Details";
    if (path === "/client/meetings") return "Meetings";
    if (path === "/client/settings") return "Account Settings";

    return "Client Workspace";
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/login", { replace: true });
  };

  const fullName = user?.fullName || "Client";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#383B3E]/95 px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.08)] backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B7B8B8]">
          Client Workspace
        </p>

        <h2 className="truncate text-lg font-bold tracking-tight text-[#F3F1ED] sm:text-xl">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <NotificationBell />

        <div className="hidden h-9 w-px bg-white/10 sm:block" />

        <button
          type="button"
          onClick={() => navigate("/client/profile")}
          title="View Profile"
          className="flex items-center gap-3 rounded-xl p-1.5 text-start transition hover:bg-white/[0.06]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D95B53]/30 bg-[#D95B53]/15 text-sm font-bold text-[#F08077]">
            {initials}
          </div>

          <div className="hidden sm:block">
            <p className="max-w-36 truncate text-sm font-semibold text-[#F3F1ED]">
              {fullName}
            </p>

            <p className="mt-0.5 text-[11px] text-[#B7B8B8]">
              Client Account
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-[#B7B8B8] sm:block"
          />
        </button>

        <LangSwitch className="text-[#F3F1ED]" />

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-[#D95B53]/25 bg-[#D95B53]/10 px-3 py-2.5 text-sm font-semibold text-[#F08077] transition duration-200 hover:border-[#D95B53]/40 hover:bg-[#D95B53]/20 hover:text-[#FFAAA3]"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default ClientHeader;
import { NavLink } from "react-router-dom";
import { BrandMark, Wordmark } from "../../components/brand/BrandMark.jsx";
import {
  LayoutDashboard,
  UserRound,
  FolderKanban,
  CalendarDays,
  Settings,
  Headset,
  ArrowUpRight,
  Bell,
} from "lucide-react";

function ClientSidebar() {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/client/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Notifications",
      path: "/client/notifications",
      icon: Bell,
    },
    {
      name: "My Profile",
      path: "/client/profile",
      icon: UserRound,
    },
    {
      name: "My Projects",
      path: "/client/projects",
      icon: FolderKanban,
      end: true,
    },
    {
      name: "Meetings",
      path: "/client/meetings",
      icon: CalendarDays,
    },
    {
      name: "Support Tickets",
      path: "/client/support",
      icon: Headset,
    },
    {
      name: "Account Settings",
      path: "/client/settings",
      icon: Settings,
    },
  ];

  return (
    <aside className="hidden min-h-[calc(100vh-80px)] w-64 shrink-0 flex-col border-e border-white/[0.08] bg-[#383B3E] px-5 py-8 md:flex">
      <div className="mb-10 border-b border-white/[0.09] px-3 pb-7">
        <h1 className="text-2xl font-black tracking-[0.12em] text-[#F3F1ED]">
          <BrandMark size={28} tone="color" className="me-2 inline-block align-middle" />
          <Wordmark variant="capsAccent" accent="text-[#D95B53]" />
        </h1>

        <p className="mt-2 text-[10px] font-semibold tracking-[0.25em] text-[#B7B8B8]">
          CLIENT WORKSPACE
        </p>
      </div>

      <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B7B8B8]">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 overflow-hidden rounded-xl border px-4 py-3.5 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "border-[#D95B53]/30 bg-[#D95B53]/15 text-[#F3F1ED] shadow-sm"
                    : "border-transparent text-[#D0D0CE] hover:border-white/[0.07] hover:bg-white/[0.06] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 start-0 top-2 w-[3px] rounded-e-full bg-[#D95B53]" />
                  )}

                  <Icon
                    size={19}
                    strokeWidth={1.8}
                    className={
                      isActive
                        ? "text-[#F08077]"
                        : "text-[#B7B8B8] transition-colors group-hover:text-white"
                    }
                  />

                  <span className="flex-1">{item.name}</span>

                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D95B53]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-10 rounded-2xl border border-white/[0.09] bg-[#45494C] p-5">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D95B53]/20 bg-[#D95B53]/10 text-[#F08077]">
          <Headset size={20} />
        </div>

        <h3 className="text-sm font-semibold text-[#F3F1ED]">
          Need Assistance?
        </h3>

        <p className="mt-2 text-xs leading-5 text-[#C3C3C1]">
          Our team is ready to help you with your projects.
        </p>

        <NavLink
          to="/client/support"
          className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#F08077] transition hover:text-[#FFAAA3]"
        >
          Contact Support
          <ArrowUpRight size={14} />
        </NavLink>
      </div>
    </aside>
  );
}

export default ClientSidebar;
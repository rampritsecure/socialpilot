import Link from "next/link";
import { LayoutDashboard, CalendarDays, PenSquare, Settings, Users } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col glass-panel border-r border-slate-800">
      <div className="flex h-16 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-brand-cyan shadow-glow" />
          <span className="text-lg font-semibold tracking-tight text-white">Social Pilot</span>
        </Link>
      </div>

      <div className="flex-1 overflow-auto py-4">
        <nav className="space-y-1 px-4">
          <NavItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" active />
          <NavItem href="/dashboard/calendar" icon={CalendarDays} label="Calendar" />
          <NavItem href="/dashboard/posts" icon={PenSquare} label="Drafts" />
          <NavItem href="/dashboard/accounts" icon={Users} label="Accounts" />
        </nav>
      </div>

      <div className="p-4">
        <NavItem href="/dashboard/settings" icon={Settings} label="Settings" />
      </div>
    </aside>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  active = false,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all ${
        active
          ? "bg-slate-800/50 text-white shadow-glow"
          : "text-slate-400 hover:bg-slate-800/30 hover:text-white"
      }`}
    >
      <Icon
        className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors ${
          active ? "text-brand-cyan" : "text-slate-500 group-hover:text-slate-300"
        }`}
        aria-hidden="true"
      />
      {label}
    </Link>
  );
}

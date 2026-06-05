import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-slate-950">
      {/* Grid Pattern Overlay */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-40" />

      {/* Glow Orbs for ambient background */}
      <div className="pointer-events-none fixed -top-[20%] -left-[10%] h-[500px] w-[500px] rounded-full bg-brand-purple/20 blur-[120px]" />
      <div className="pointer-events-none fixed top-[20%] -right-[10%] h-[400px] w-[400px] rounded-full bg-brand-cyan/20 blur-[120px]" />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:w-64">
          <Sidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col">
          <Header />
          <main className="flex-1 p-6 sm:p-8 lg:p-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

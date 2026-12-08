import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import {
  Bell, BookOpenCheck, CalendarDays, ClipboardList, FileBarChart, GraduationCap, LayoutDashboard,
  LogOut, Menu, Settings, ShieldCheck, Users, UserCog, Building2, Armchair, CalendarX2, Loader2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { notificationsFor, setSession, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

type Item = { to: string; label: string; icon: LucideIcon };
const NAV: Record<Role, Item[]> = {
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/students", label: "Students", icon: GraduationCap },
    { to: "/admin/faculty", label: "Faculty", icon: Users },
    { to: "/admin/staff", label: "Non-Teaching Staff", icon: UserCog },
    { to: "/admin/exams", label: "Exam Management", icon: BookOpenCheck },
    { to: "/admin/timetable", label: "Timetable", icon: CalendarDays },
    { to: "/admin/halls", label: "Halls", icon: Building2 },
    { to: "/admin/seating", label: "Seating Allocation", icon: Armchair },
    { to: "/admin/duties", label: "Duty Allocation", icon: ClipboardList },
    { to: "/admin/reports", label: "Reports", icon: FileBarChart },
    { to: "/admin/notifications", label: "Notifications", icon: Bell },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ],
  faculty: [
    { to: "/faculty", label: "Dashboard", icon: LayoutDashboard },
    { to: "/faculty/availability", label: "Availability", icon: CalendarX2 },
    { to: "/faculty/notifications", label: "Notifications", icon: Bell },
  ],
  student: [
    { to: "/student", label: "Dashboard", icon: LayoutDashboard },
    { to: "/student/notifications", label: "Notifications", icon: Bell },
  ],
};

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-elegant">
        <GraduationCap className="size-5" />
      </span>
      <span className="font-display text-lg font-semibold">ExamPlanner</span>
    </div>
  );
}
export { Logo };

function SideNav({ role, onNav }: { role: Role; onNav?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV[role].map((i) => (
        <Link
          key={i.to}
          to={i.to}
          onClick={onNav}
          activeOptions={{ exact: i.to.split("/").length === 2 }}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{ className: "!bg-sidebar-primary !text-sidebar-primary-foreground shadow-elegant" }}
        >
          <i.icon className="size-4" /> {i.label}
        </Link>
      ))}
    </nav>
  );
}

export function RoleLayout({ role }: { role: Role }) {
  const { ready, session, data } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && session?.role !== role) navigate({ to: "/", replace: true });
  }, [ready, session, role, navigate]);

  if (!ready || session?.role !== role)
    return <div className="grid min-h-screen place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;

  const unread = notificationsFor(data, session).filter((n) => !n.readBy.includes(session.userId)).length;
  const logout = () => { setSession(null); navigate({ to: "/", replace: true }); };

  const sidebar = (onNav?: () => void): ReactNode => (
    <div className="flex h-full flex-col bg-sidebar p-4 text-sidebar-foreground">
      <div className="px-2 pb-6 pt-1 text-sidebar-accent-foreground"><Logo /></div>
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">{role} portal</p>
      <div className="flex-1 overflow-y-auto"><SideNav role={role} onNav={onNav} /></div>
      <button onClick={logout} className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-sidebar-accent">
        <LogOut className="size-4" /> Logout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block no-print">{sidebar()}</aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {sidebar(() => setOpen(false))}
        </SheetContent>
      </Sheet>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/85 px-4 backdrop-blur sm:px-6 no-print">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></Button>
        <div className="lg:hidden"><Logo /></div>
        <p className="hidden text-sm text-muted-foreground lg:block">{data.settings.collegeName} · AY {data.settings.academicYear}</p>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild aria-label="Notifications">
            <Link to={`/${role}/notifications`} className="relative">
              <Bell />
              {unread > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">{unread}</span>}
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm hover:bg-muted">
                <span className="grid size-7 place-items-center rounded-full bg-gradient-primary text-xs font-semibold text-primary-foreground">
                  {session.name.replace(/^(Dr|Prof|Mr|Ms)\.\s*/, "").slice(0, 1)}
                </span>
                <span className="hidden max-w-[140px] truncate sm:inline">{session.name}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p className="truncate">{session.name}</p>
                <p className="text-xs font-normal capitalize text-muted-foreground">{role}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {role === "admin" && <DropdownMenuItem onClick={() => navigate({ to: "/admin/settings" })}><Settings /> Settings</DropdownMenuItem>}
              <DropdownMenuItem onClick={logout}><LogOut /> Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
      <p className="pb-6 text-center text-[11px] text-muted-foreground no-print">
        <ShieldCheck className="mr-1 inline size-3" /> Prototype with demo sign-in. Data is stored only in this browser.
      </p>
    </div>
  );
}

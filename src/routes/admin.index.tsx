import { createFileRoute, Link } from "@tanstack/react-router";
import { Armchair, BookOpenCheck, Building2, CalendarClock, ClipboardList, GraduationCap, Hourglass, UserCog, Users, Plus, Upload } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, Pill, StatCard } from "@/components/app/ui-bits";
import { useData } from "@/lib/store";
import { listSlots } from "@/lib/seating";
import { fmtDate } from "@/lib/csv";
import { EXAM_TYPES } from "@/lib/types";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const d = useData();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = d.exams.filter((e) => e.date >= today && e.status === "Scheduled").sort((a, b) => a.date.localeCompare(b.date));
  const slots = listSlots(d);
  const pendingDutySlots = slots.filter((s) => {
    const p = d.plans.find((x) => x.date === s.date && x.slot === s.slot);
    return p && !d.duties.some((x) => x.date === s.date && x.slot === s.slot && x.status === "Confirmed");
  }).length;
  const chart = ["Computer", "IT", "ENTC", "Mechanical", "Civil"].map((b) => ({
    branch: b,
    ...Object.fromEntries(EXAM_TYPES.map((t) => [t, d.exams.filter((e) => e.branch === b && e.type === t).length])),
  }));

  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        description="Overview of the current examination cycle."
        actions={
          <>
            <Button variant="outline" asChild><Link to="/admin/timetable"><Upload /> Upload timetable</Link></Button>
            <Button variant="outline" asChild><Link to="/admin/exams"><Plus /> New exam</Link></Button>
            <Button variant="hero" asChild><Link to="/admin/seating"><Armchair /> Generate seating</Link></Button>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Students" value={d.students.filter((s) => s.active).length} icon={GraduationCap} />
        <StatCard label="Total Faculty" value={d.faculty.length} icon={Users} />
        <StatCard label="Non-Teaching Staff" value={d.staff.length} icon={UserCog} />
        <StatCard label="Examination Halls" value={d.halls.filter((h) => h.available).length} icon={Building2} tone="navy" />
        <StatCard label="Upcoming Exams" value={upcoming.length} icon={BookOpenCheck} tone="success" />
        <StatCard label="Pending Availability Requests" value={d.unavailability.filter((u) => u.status === "Pending").length} icon={Hourglass} tone="warning" />
        <StatCard label="Seating Plans Awaiting Approval" value={d.plans.filter((p) => p.status === "Draft").length} icon={CalendarClock} tone="warning" />
        <StatCard label="Pending Duty Allocations" value={pendingDutySlots} icon={ClipboardList} tone="warning" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Examination overview by branch">
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="branch" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Insem" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Endsem" fill="var(--chart-5)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Unit Test" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Recent notifications" action={<Link to="/admin/notifications" className="text-xs font-medium text-primary hover:underline">View all</Link>}>
          <ul className="space-y-3">
            {d.notifications.slice(0, 5).map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                <div><p className="text-sm font-medium">{n.title}</p><p className="text-xs text-muted-foreground">{n.body}</p></div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Upcoming examinations" className="mt-6" action={<Link to="/admin/exams" className="text-xs font-medium text-primary hover:underline">Manage</Link>}>
        <div className="-m-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
              <tr>{["Date", "Time", "Subject", "Branch", "Year", "Type"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {upcoming.slice(0, 8).map((e) => (
                <tr key={e.id} className="border-t">
                  <td className="px-5 py-3 whitespace-nowrap">{fmtDate(e.date)}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{e.slot}</td>
                  <td className="px-5 py-3">{e.subject}</td>
                  <td className="px-5 py-3">{e.branch}</td>
                  <td className="px-5 py-3">{e.year}</td>
                  <td className="px-5 py-3"><Pill>{e.type}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

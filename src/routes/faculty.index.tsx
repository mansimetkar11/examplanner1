import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, ClipboardList, Hourglass, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel, Pill, StatCard } from "@/components/app/ui-bits";
import { DutyHistory } from "@/components/app/people";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/csv";

export const Route = createFileRoute("/faculty/")({ component: Page });

function Page() {
  const { data: d, session } = useStore();
  const me = d.faculty.find((f) => f.id === session?.userId);
  if (!me) return null;
  const today = new Date().toISOString().slice(0, 10);
  const mine = d.duties.filter((x) => x.personId === me.id && x.status === "Confirmed");
  const upcoming = mine.filter((x) => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const reqs = d.unavailability.filter((u) => u.personId === me.id);
  return (
    <>
      <PageHeader title={`Welcome, ${me.name}`} description={`${me.designation} · ${me.dept} · ${me.empId}`}
        actions={<Button variant="hero" asChild><Link to="/faculty/availability">Submit unavailability</Link></Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Upcoming duties" value={upcoming.length} icon={CalendarClock} />
        <StatCard label="Total duties" value={mine.length} icon={ClipboardList} tone="navy" />
        <StatCard label="Pending requests" value={reqs.filter((r) => r.status === "Pending").length} icon={Hourglass} tone="warning" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming duty schedule">
          {upcoming.length === 0 ? <EmptyState icon={CalendarClock} title="No confirmed duties yet" body="You'll be notified when the exam cell confirms a duty." /> : (
            <div className="space-y-3">
              {upcoming.map((x) => {
                const h = d.halls.find((h) => h.id === x.hallId);
                return (
                  <div key={x.id} className="flex items-center gap-4 rounded-xl border p-3">
                    <div className="grid size-12 place-items-center rounded-xl bg-gradient-primary text-center text-primary-foreground">
                      <span className="text-[10px] leading-none">{fmtDate(x.date).split(" ")[1]}</span>
                      <span className="font-display text-lg font-semibold leading-none">{fmtDate(x.date).split(" ")[0]}</span>
                    </div>
                    <div><p className="font-medium">{x.slot}</p><p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3" /> Hall {h?.number} · {h?.name}, {h?.building}</p></div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
        <Panel title="Availability requests" action={<Link to="/faculty/availability" className="text-xs font-medium text-primary hover:underline">Manage</Link>}>
          {reqs.length === 0 ? <p className="text-sm text-muted-foreground">No requests submitted.</p> : (
            <ul className="divide-y">
              {reqs.map((r) => <li key={r.id} className="flex items-center justify-between py-2 text-sm"><span>{fmtDate(r.date)} · {r.slot}</span><Pill>{r.status}</Pill></li>)}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="Duty history" className="mt-6"><DutyHistory personId={me.id} /></Panel>
    </>
  );
}

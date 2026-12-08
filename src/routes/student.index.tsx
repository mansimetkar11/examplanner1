import { createFileRoute } from "@tanstack/react-router";
import { Armchair, BookOpen, CalendarDays, MapPin, Megaphone } from "lucide-react";
import { EmptyState, PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { PublishedTimetable } from "@/components/app/PublishedTimetable";
import { notificationsFor, useStore } from "@/lib/store";
import { fmtDate } from "@/lib/csv";

export const Route = createFileRoute("/student/")({ component: Page });

function Page() {
  const { data: d, session } = useStore();
  const me = d.students.find((s) => s.id === session?.userId);
  if (!me || !session) return null;
  const today = new Date().toISOString().slice(0, 10);
  const exams = d.exams.filter((e) => e.published && e.branch === me.branch && e.year === me.year && e.status !== "Cancelled");
  const upcoming = exams.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const seatFor = (date: string, slot: string) => {
    const p = d.plans.find((x) => x.date === date && x.slot === slot && x.status === "Published");
    const s = p?.seats.find((x) => x.studentId === me.id);
    return s ? { seat: s, hall: d.halls.find((h) => h.id === s.hallId) } : null;
  };
  const subjects = [...new Set(exams.map((e) => `${e.subject} (${e.code})`))];
  const notes = notificationsFor(d, session).slice(0, 4);

  return (
    <>
      <PageHeader title={`Hello, ${me.name.split(" ")[0]}`} description={`${me.prn} · ${me.branch} · ${me.year}`} />

      <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Upcoming exams</h2>
      {upcoming.length === 0 ? <EmptyState icon={CalendarDays} title="No upcoming exams" body="Your timetable will appear once it is published." /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.slice(0, 6).map((e) => {
            const s = seatFor(e.date, e.slot);
            return (
              <div key={e.id} className="rounded-2xl border bg-card p-4 shadow-card transition-all hover:shadow-elegant">
                <div className="flex items-start justify-between gap-2"><p className="font-semibold">{e.subject}</p><Pill>{e.type}</Pill></div>
                <p className="mt-1 text-sm text-muted-foreground">{fmtDate(e.date)} · {e.slot}</p>
                {s ? (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-accent p-3"><p className="flex items-center gap-1 text-xs text-accent-foreground"><MapPin className="size-3" /> Hall</p><p className="font-display text-lg font-semibold">{s.hall?.number}</p><p className="truncate text-xs text-muted-foreground">{s.hall?.name}</p></div>
                    <div className="rounded-xl bg-navy p-3 text-navy-foreground"><p className="flex items-center gap-1 text-xs opacity-80"><Armchair className="size-3" /> Bench</p><p className="font-display text-lg font-semibold">{s.seat.bench}{d.plans.find((p) => p.date === e.date && p.slot === e.slot)?.type === "Unit Test" ? (s.seat.pos === 1 ? "-L" : "-R") : ""}</p></div>
                  </div>
                ) : <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">Hall and bench will appear after the seating plan is published.</p>}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div><h2 className="mb-3 text-sm font-semibold text-muted-foreground">My timetable</h2><PublishedTimetable exams={exams} /></div>
        <div className="space-y-6">
          <Panel title="Subjects"><ul className="space-y-2 text-sm">{subjects.map((s) => <li key={s} className="flex items-center gap-2"><BookOpen className="size-4 text-primary" /> {s}</li>)}</ul></Panel>
          <Panel title="Announcements">
            <ul className="space-y-3">{notes.map((n) => <li key={n.id} className="flex gap-2 text-sm"><Megaphone className="mt-0.5 size-4 shrink-0 text-primary" /><div><p className="font-medium">{n.title}</p><p className="text-xs text-muted-foreground">{n.body}</p></div></li>)}</ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

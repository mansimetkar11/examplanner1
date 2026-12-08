import { CalendarDays } from "lucide-react";
import { EmptyState, Pill } from "./ui-bits";
import { fmtDate } from "@/lib/csv";
import type { Exam } from "@/lib/types";

export function PublishedTimetable({ exams }: { exams: Exam[] }) {
  if (!exams.length) return <EmptyState icon={CalendarDays} title="No published timetable yet" />;
  const byDate = new Map<string, Exam[]>();
  [...exams].sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)).forEach((e) => {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date)!.push(e);
  });
  return (
    <div className="space-y-4">
      {[...byDate.entries()].map(([date, list]) => (
        <div key={date} className="rounded-2xl border bg-card shadow-card">
          <div className="flex items-center gap-2 border-b px-5 py-3 text-sm font-semibold"><CalendarDays className="size-4 text-primary" /> {fmtDate(date)}</div>
          <div className="divide-y">
            {list.map((e) => (
              <div key={e.id} className="grid grid-cols-2 gap-2 px-5 py-3 text-sm sm:grid-cols-[130px_1fr_140px_100px]">
                <span className="text-muted-foreground">{e.slot}</span>
                <span className="font-medium">{e.subject} <span className="text-muted-foreground">({e.code})</span></span>
                <span>{e.branch} · {e.year}</span>
                <span><Pill>{e.type}</Pill></span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

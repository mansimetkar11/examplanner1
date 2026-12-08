import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/ui-bits";
import { useData } from "@/lib/store";
import { downloadCsv } from "@/lib/csv";
import type { AppState } from "@/lib/types";

export const Route = createFileRoute("/admin/reports")({ component: Page });

const REPORTS: { title: string; desc: string; file: string; rows: (d: AppState) => Record<string, unknown>[] }[] = [
  { title: "Branch-wise student list", desc: "All students sorted by branch and year.", file: "students-by-branch.csv",
    rows: (d) => [...d.students].sort((a, b) => (a.branch + a.year + a.prn).localeCompare(b.branch + b.year + b.prn)).map((s) => ({ PRN: s.prn, Name: s.name, Branch: s.branch, Year: s.year, Email: s.email, Status: s.active ? "Active" : "Inactive" })) },
  { title: "Hall-wise seating plans", desc: "Every seat in every plan, by hall and bench.", file: "hall-seating.csv",
    rows: (d) => d.plans.flatMap((p) => p.seats.map((s) => {
      const st = d.students.find((x) => x.id === s.studentId); const h = d.halls.find((x) => x.id === s.hallId); const e = d.exams.find((x) => x.id === s.examId);
      return { Date: p.date, Slot: p.slot, Type: p.type, Status: p.status, Hall: h?.number, Bench: s.bench, Seat: s.pos, PRN: st?.prn, Name: st?.name, Subject: e?.subject };
    })).sort((a, b) => `${a.Date}${a.Hall}${String(a.Bench).padStart(3, "0")}`.localeCompare(`${b.Date}${b.Hall}${String(b.Bench).padStart(3, "0")}`)) },
  { title: "Student-wise hall & bench", desc: "Each student's hall and bench per exam slot.", file: "student-seats.csv",
    rows: (d) => d.plans.flatMap((p) => p.seats.map((s) => {
      const st = d.students.find((x) => x.id === s.studentId); const h = d.halls.find((x) => x.id === s.hallId);
      return { PRN: st?.prn, Name: st?.name, Branch: st?.branch, Date: p.date, Slot: p.slot, Hall: h?.number, Bench: s.bench };
    })).sort((a, b) => String(a.PRN).localeCompare(String(b.PRN))) },
  { title: "Faculty duty schedule", desc: "Invigilation duties assigned to faculty.", file: "faculty-duties.csv",
    rows: (d) => d.duties.filter((x) => x.personType === "faculty").map((x) => { const f = d.faculty.find((y) => y.id === x.personId); const h = d.halls.find((y) => y.id === x.hallId); return { Date: x.date, Slot: x.slot, Hall: h?.number, Faculty: f?.name, Department: f?.dept, Status: x.status }; }) },
  { title: "Non-teaching staff duties", desc: "Duties assigned to non-teaching staff.", file: "staff-duties.csv",
    rows: (d) => d.duties.filter((x) => x.personType === "staff").map((x) => { const s = d.staff.find((y) => y.id === x.personId); const h = d.halls.find((y) => y.id === x.hallId); return { Date: x.date, Slot: x.slot, Hall: h?.number, Staff: s?.name, Role: s?.role, Status: x.status }; }) },
  { title: "Examination timetable", desc: "All exams with date, time, branch and year.", file: "timetable.csv",
    rows: (d) => [...d.exams].sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot)).map((e) => ({ Date: e.date, Time: e.slot, Subject: e.subject, Code: e.code, Branch: e.branch, Year: e.year, Type: e.type, Status: e.status, Published: e.published ? "Yes" : "No" })) },
];

function Page() {
  const d = useData();
  return (
    <>
      <PageHeader title="Reports & Downloads" description="Export CSV files (open in Excel) or print this page."
        actions={<Button variant="outline" onClick={() => window.print()}><Printer /> Print</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => {
          const rows = r.rows(d);
          return (
            <div key={r.file} className="flex flex-col rounded-2xl border bg-card p-5 shadow-card transition-all hover:shadow-elegant">
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary"><FileSpreadsheet className="size-5" /></span>
              <h3 className="mt-4 font-semibold">{r.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{r.desc}</p>
              <p className="mt-3 text-xs text-muted-foreground">{rows.length} rows</p>
              <Button className="mt-3 no-print" variant="outline" onClick={() => { if (!rows.length) return toast.info("Nothing to export yet"); downloadCsv(r.file, rows); }}>
                <Download /> Download CSV
              </Button>
            </div>
          );
        })}
      </div>
    </>
  );
}

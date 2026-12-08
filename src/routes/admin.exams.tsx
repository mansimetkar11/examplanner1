import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CrudTable } from "@/components/app/CrudTable";
import { PageHeader } from "@/components/app/ui-bits";
import { examFields } from "@/components/app/examFields";
import { uid, update, useData } from "@/lib/store";
import { fmtDate } from "@/lib/csv";
import { SLOTS, type Exam } from "@/lib/types";

export const Route = createFileRoute("/admin/exams")({ component: Page });

function Page() {
  const d = useData();
  const [view, setView] = useState<Exam | null>(null);
  const count = (e: Exam) => d.students.filter((s) => s.active && s.branch === e.branch && s.year === e.year).length;
  return (
    <>
      <PageHeader title="Exam Management" description="Create and manage Insem, Endsem and Unit Test examinations." />
      <CrudTable<Exam>
        entity="Exam"
        rows={[...d.exams].sort((a, b) => a.date.localeCompare(b.date))}
        searchKeys={["subject", "code"]}
        filterKeys={["type", "branch", "year", "status"]}
        blank={() => ({ id: uid("e"), subject: "", code: "", branch: "Computer", year: "SE", semester: "III", academicYear: d.settings.academicYear, type: "Insem", date: "", slot: SLOTS[0], status: "Scheduled", published: false })}
        fields={examFields}
        rowActions={(r) => <Button variant="ghost" size="icon" aria-label="Details" onClick={() => setView(r)}><Eye /></Button>}
        onSave={(row, isNew) => update((x) => ({ ...x, exams: isNew ? [...x.exams, row] : x.exams.map((s) => (s.id === row.id ? row : s)) }))}
        onDelete={(row) => update((x) => ({ ...x, exams: x.exams.filter((s) => s.id !== row.id) }))}
      />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{view?.subject}</DialogTitle></DialogHeader>
          {view && (
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Code", view.code], ["Type", view.type], ["Date", fmtDate(view.date)], ["Time", view.slot],
                ["Branch", view.branch], ["Year", view.year], ["Semester", view.semester], ["Academic year", view.academicYear],
                ["Status", view.status], ["Timetable", view.published ? "Published" : "Not published"], ["Students", String(count(view))],
              ].map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

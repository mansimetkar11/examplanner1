import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CalendarDays, Megaphone, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CrudTable } from "@/components/app/CrudTable";
import { CsvImport, type ImportRow } from "@/components/app/CsvImport";
import { examFields } from "@/components/app/examFields";
import { PublishedTimetable } from "@/components/app/PublishedTimetable";
import { Confirm, EmptyState, PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { getData, notify, uid, update, useData } from "@/lib/store";
import { fmtDate } from "@/lib/csv";
import { BRANCHES, EXAM_TYPES, SLOTS, YEARS, type AppState, type Exam, type ExamType } from "@/lib/types";

export const Route = createFileRoute("/admin/timetable")({ component: Page });

function conflicts(exams: Exam[]) {
  const seen = new Map<string, Exam>();
  const out: string[] = [];
  for (const e of exams) {
    if (e.status === "Cancelled") continue;
    const k = `${e.branch}|${e.year}|${e.date}|${e.slot}`;
    const p = seen.get(k);
    if (p) out.push(`${e.branch} ${e.year} has "${p.subject}" and "${e.subject}" on ${fmtDate(e.date)} ${e.slot}`);
    else seen.set(k, e);
  }
  return out;
}

function validate(rows: Record<string, string>[]): ImportRow<Exam>[] {
  const d: AppState = getData();
  return rows.map((r) => {
    const issues: string[] = [];
    for (const k of ["date", "slot", "subject", "code", "branch", "year", "type"]) if (!r[k]) issues.push(`missing ${k}`);
    if (r.date && !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) issues.push("date must be YYYY-MM-DD");
    if (r.branch && !BRANCHES.includes(r.branch as never)) issues.push("unknown branch");
    if (r.year && !YEARS.includes(r.year as never)) issues.push("unknown year");
    if (r.type && !EXAM_TYPES.includes(r.type as ExamType)) issues.push("type must be Insem/Endsem/Unit Test");
    if (d.exams.some((e) => e.branch === r.branch && e.year === r.year && e.date === r.date && e.slot === r.slot)) issues.push("clashes with existing exam");
    return {
      raw: r,
      issues,
      value: { id: uid("e"), date: r.date, slot: r.slot, subject: r.subject, code: r.code, branch: r.branch, year: r.year, type: r.type as ExamType, semester: r.semester || "III", academicYear: d.settings.academicYear, status: "Scheduled", published: false },
    };
  });
}

function Page() {
  const d = useData();
  const drafts = d.exams.filter((e) => !e.published);
  const clash = conflicts(d.exams);
  const missing = drafts.filter((e) => !e.date || !e.subject || !e.code);

  const publish = (type: ExamType, value: boolean) => {
    const n = d.exams.filter((e) => e.type === type && e.published !== value).length;
    if (!n) return toast.info(`No ${type} entries to ${value ? "publish" : "unpublish"}`);
    update((x) => ({ ...x, exams: x.exams.map((e) => (e.type === type ? { ...e, published: value } : e)) }));
    if (value) notify({ audience: "all", category: "Timetable", title: `${type} timetable published`, body: `The ${type} examination timetable has been published (${n} new or updated entries).` });
    toast.success(`${type} timetable ${value ? "published" : "moved back to draft"}`);
  };

  return (
    <>
      <PageHeader
        title="Timetable"
        description="Create entries manually or upload a CSV, review, then publish."
        actions={
          <CsvImport<Exam>
            label="Timetable"
            columns={["date", "slot", "subject", "code", "branch", "year", "type"]}
            sample={[
              { date: "2026-12-07", slot: SLOTS[0], subject: "Operating Systems", code: "CS304", branch: "Computer", year: "TE", type: "Unit Test" },
              { date: "2026-12-07", slot: SLOTS[0], subject: "Data Analytics", code: "IT304", branch: "IT", year: "TE", type: "Unit Test" },
            ]}
            validate={validate}
            onImport={(rows) => update((x) => ({ ...x, exams: [...x.exams, ...rows] }))}
          />
        }
      />

      {(clash.length > 0 || missing.length > 0) && (
        <div className="mb-6 rounded-2xl border border-warning/50 bg-warning/10 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-warning-foreground"><AlertTriangle className="size-4" /> Please review before publishing</p>
          <ul className="mt-2 list-disc space-y-0.5 pl-6 text-warning-foreground">
            {clash.map((c) => <li key={c}>Conflict: {c}</li>)}
            {missing.map((e) => <li key={e.id}>Missing values in "{e.subject || e.code || "untitled"}"</li>)}
          </ul>
        </div>
      )}

      <Tabs defaultValue="review">
        <TabsList>
          <TabsTrigger value="review">Review & publish</TabsTrigger>
          <TabsTrigger value="drafts">Draft entries ({drafts.length})</TabsTrigger>
          <TabsTrigger value="published">Published view</TabsTrigger>
        </TabsList>

        <TabsContent value="review" className="mt-4 grid gap-4 md:grid-cols-3">
          {EXAM_TYPES.map((t) => {
            const all = d.exams.filter((e) => e.type === t);
            const pending = all.filter((e) => !e.published).length;
            return (
              <Panel key={t} title={t} action={<Pill>{pending ? "Draft" : all.length ? "Published" : "Draft"}</Pill>}>
                <p className="text-sm text-muted-foreground">{all.length} entries · {pending} unpublished</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Confirm
                    title={`Publish ${t} timetable?`}
                    body={clash.length ? "There are conflicts listed above. Students and faculty will still be notified." : "Students and faculty will be notified in the app."}
                    confirmLabel="Publish"
                    onConfirm={() => publish(t, true)}
                    trigger={<Button size="sm" disabled={!pending}><Megaphone /> {all.length - pending ? "Republish" : "Publish"}</Button>}
                  />
                  <Button size="sm" variant="outline" disabled={all.length === pending} onClick={() => publish(t, false)}><Undo2 /> Unpublish</Button>
                </div>
              </Panel>
            );
          })}
        </TabsContent>

        <TabsContent value="drafts" className="mt-4">
          <CrudTable<Exam>
            entity="Timetable entry"
            rows={drafts.sort((a, b) => a.date.localeCompare(b.date))}
            searchKeys={["subject", "code"]}
            filterKeys={["type", "branch"]}
            fields={examFields}
            blank={() => ({ id: uid("e"), subject: "", code: "", branch: "Computer", year: "SE", semester: "III", academicYear: d.settings.academicYear, type: "Unit Test", date: "", slot: SLOTS[0], status: "Scheduled", published: false })}
            onSave={(row, isNew) => update((x) => ({ ...x, exams: isNew ? [...x.exams, row] : x.exams.map((s) => (s.id === row.id ? { ...row, published: false } : s)) }))}
            onDelete={(row) => update((x) => ({ ...x, exams: x.exams.filter((s) => s.id !== row.id) }))}
          />
        </TabsContent>

        <TabsContent value="published" className="mt-4">
          <PublishedTimetable exams={d.exams.filter((e) => e.published)} />
        </TabsContent>
      </Tabs>
    </>
  );
}


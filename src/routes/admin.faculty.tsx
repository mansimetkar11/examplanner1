import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye } from "lucide-react";
import { AvailabilityRequests, DutyHistory } from "@/components/app/people";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CrudTable } from "@/components/app/CrudTable";
import { PageHeader } from "@/components/app/ui-bits";
import { uid, update, useData } from "@/lib/store";
import { BRANCHES, type Faculty } from "@/lib/types";

export const Route = createFileRoute("/admin/faculty")({ component: Page });

function Page() {
  const d = useData();
  const [view, setView] = useState<Faculty | null>(null);
  return (
    <>
      <PageHeader title="Faculty Management" description="Faculty records, availability requests and duty history." />
      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">Faculty list</TabsTrigger>
          <TabsTrigger value="req">Availability requests ({d.unavailability.filter((u) => u.status === "Pending" && d.faculty.some((f) => f.id === u.personId)).length})</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="mt-4">
          <CrudTable<Faculty>
            entity="Faculty"
            rows={d.faculty}
            searchKeys={["name", "empId", "email"]}
            filterKeys={["dept"]}
            blank={() => ({ id: uid("f"), empId: "", name: "", dept: "Computer", designation: "Assistant Professor", email: "" })}
            fields={[
              { key: "empId", label: "Faculty ID", required: true, unique: true },
              { key: "name", label: "Name", required: true },
              { key: "dept", label: "Department", type: "select", options: BRANCHES, required: true },
              { key: "designation", label: "Designation", type: "select", options: ["Professor", "Associate Professor", "Assistant Professor"] },
              { key: "email", label: "Email", type: "email", required: true, unique: true },
            ]}
            rowActions={(r) => <Button variant="ghost" size="icon" aria-label="View profile" onClick={() => setView(r)}><Eye /></Button>}
            onSave={(row, isNew) => update((x) => ({ ...x, faculty: isNew ? [...x.faculty, row] : x.faculty.map((s) => (s.id === row.id ? row : s)) }))}
            onDelete={(row) => update((x) => ({ ...x, faculty: x.faculty.filter((s) => s.id !== row.id), duties: x.duties.filter((y) => y.personId !== row.id) }))}
          />
        </TabsContent>
        <TabsContent value="req" className="mt-4"><AvailabilityRequests type="faculty" /></TabsContent>
      </Tabs>
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{view?.name}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {[["Faculty ID", view.empId], ["Department", view.dept], ["Designation", view.designation], ["Email", view.email]].map(([k, v]) => (
                  <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="break-all font-medium">{v}</dd></div>
                ))}
              </dl>
              <div><p className="mb-2 text-sm font-semibold">Duty history</p><DutyHistory personId={view.id} /></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

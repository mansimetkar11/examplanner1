import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CrudTable } from "@/components/app/CrudTable";
import { PageHeader } from "@/components/app/ui-bits";
import { uid, update, useData } from "@/lib/store";
import type { Staff } from "@/lib/types";
import { AvailabilityRequests, DutyHistory } from "@/components/app/people";

export const Route = createFileRoute("/admin/staff")({ component: Page });

function Page() {
  const d = useData();
  const [view, setView] = useState<Staff | null>(null);
  return (
    <>
      <PageHeader title="Non-Teaching Staff" description="Staff who can be assigned when faculty are not enough." />
      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">Staff list</TabsTrigger>
          <TabsTrigger value="req">Availability</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="mt-4">
          <CrudTable<Staff>
            entity="Staff member"
            rows={d.staff}
            searchKeys={["name", "empId", "email"]}
            filterKeys={["role"]}
            blank={() => ({ id: uid("st"), empId: "", name: "", role: "Lab Assistant", email: "" })}
            fields={[
              { key: "empId", label: "Staff ID", required: true, unique: true },
              { key: "name", label: "Name", required: true },
              { key: "role", label: "Role", type: "select", options: ["Lab Assistant", "Office Clerk", "Exam Section Assistant", "Peon"] },
              { key: "email", label: "Email", type: "email", required: true },
            ]}
            rowActions={(r) => <Button variant="ghost" size="icon" aria-label="View" onClick={() => setView(r)}><Eye /></Button>}
            onSave={(row, isNew) => update((x) => ({ ...x, staff: isNew ? [...x.staff, row] : x.staff.map((s) => (s.id === row.id ? row : s)) }))}
            onDelete={(row) => update((x) => ({ ...x, staff: x.staff.filter((s) => s.id !== row.id), duties: x.duties.filter((y) => y.personId !== row.id) }))}
          />
        </TabsContent>
        <TabsContent value="req" className="mt-4"><AvailabilityRequests type="staff" /></TabsContent>
      </Tabs>
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{view?.name}</DialogTitle></DialogHeader>
          {view && (
            <div className="space-y-4 text-sm">
              <p>{view.empId} · {view.role} · {view.email}</p>
              <div><p className="mb-2 font-semibold">Assigned examination duties</p><DutyHistory personId={view.id} /></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

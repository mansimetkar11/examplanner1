import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Confirm, PageHeader, Panel } from "@/components/app/ui-bits";
import { resetDemoData, update, useData } from "@/lib/store";

export const Route = createFileRoute("/admin/settings")({ component: Page });

function Page() {
  const d = useData();
  const [s, setS] = useState(d.settings);
  return (
    <>
      <PageHeader title="Settings" description="College details and seating defaults." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="General">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label>College name</Label><Input value={s.collegeName} onChange={(e) => setS({ ...s, collegeName: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Academic year</Label><Input value={s.academicYear} onChange={(e) => setS({ ...s, academicYear: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Default benches per new hall</Label><Input type="number" value={s.defaultBenches} onChange={(e) => setS({ ...s, defaultBenches: Number(e.target.value) })} /></div>
            <Button onClick={() => {
              if (!s.collegeName.trim() || s.defaultBenches < 1) return toast.error("Enter a college name and a positive bench count");
              update((x) => ({ ...x, settings: s })); toast.success("Settings saved");
            }}><Save /> Save</Button>
          </div>
        </Panel>
        <Panel title="Seating rules">
          <ul className="space-y-2 text-sm">
            <li><b>Insem:</b> 1 student per bench</li>
            <li><b>Endsem:</b> 1 student per bench</li>
            <li><b>Unit Test:</b> up to 2 students per bench, different branches paired where possible</li>
            <li>Only available halls are used; no student is seated twice in a slot.</li>
          </ul>
        </Panel>
        <Panel title="Demo data">
          <p className="mb-4 text-sm text-muted-foreground">All data is stored in this browser. Reset to restore the original sample data.</p>
          <Confirm destructive title="Reset all demo data?" body="All your changes will be lost." confirmLabel="Reset" onConfirm={() => { resetDemoData(); toast.success("Demo data restored"); }}
            trigger={<Button variant="outline"><RotateCcw /> Reset demo data</Button>} />
        </Panel>
      </div>
    </>
  );
}

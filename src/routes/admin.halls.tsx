import { createFileRoute } from "@tanstack/react-router";
import { CrudTable } from "@/components/app/CrudTable";
import { PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { Progress } from "@/components/ui/progress";
import { getData, uid, update, useData } from "@/lib/store";
import type { Hall } from "@/lib/types";

export const Route = createFileRoute("/admin/halls")({ component: Page });

function Page() {
  const d = useData();
  const latest = [...d.plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  return (
    <>
      <PageHeader title="Hall Management" description="Examination halls, bench capacity and availability." />
      <CrudTable<Hall>
        entity="Hall"
        rows={d.halls}
        searchKeys={["number", "name", "building"]}
        filterKeys={["building"]}
        blank={() => ({ id: uid("h"), number: "", name: "", building: "Main Building", floor: "Ground", benches: getData().settings.defaultBenches, available: true })}
        fields={[
          { key: "number", label: "Hall No.", required: true, unique: true },
          { key: "name", label: "Name", required: true },
          { key: "building", label: "Building", required: true },
          { key: "floor", label: "Floor", type: "select", options: ["Ground", "First", "Second", "Third"] },
          { key: "benches", label: "Benches", type: "number", required: true },
          { key: "available", label: "Available", type: "boolean", render: (r) => <Pill>{r.available ? "Available" : "Unavailable"}</Pill> },
        ]}
        onSave={(row, isNew) => update((x) => ({ ...x, halls: isNew ? [...x.halls, row] : x.halls.map((s) => (s.id === row.id ? row : s)) }))}
        onDelete={(row) => update((x) => ({ ...x, halls: x.halls.map((h) => (h.id === row.id ? { ...h, available: false } : h)) }))}
        deleteLabel="Deactivate"
      />
      <Panel title={latest ? `Occupancy — latest plan (${latest.type}, ${latest.date})` : "Hall occupancy"} className="mt-6">
        {!latest ? (
          <p className="text-sm text-muted-foreground">Generate a seating plan to see occupancy.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {d.halls.filter((h) => h.available).map((h) => {
              const used = latest.seats.filter((s) => s.hallId === h.id).length;
              const cap = h.benches * (latest.type === "Unit Test" ? 2 : 1);
              return (
                <div key={h.id} className="rounded-xl border p-4">
                  <div className="flex justify-between text-sm"><span className="font-medium">Hall {h.number}</span><span className="text-muted-foreground">{used}/{cap}</span></div>
                  <Progress value={(used / cap) * 100} className="mt-2" />
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, CheckCheck, ClipboardList, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Confirm, EmptyState, PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { notify, uid, update, useData } from "@/lib/store";
import { autoAssign, isUnavailable, personName } from "@/lib/duties";
import { fmtDate } from "@/lib/csv";

export const Route = createFileRoute("/admin/duties")({ component: Page });

function Page() {
  const d = useData();
  const plans = [...d.plans].sort((a, b) => a.date.localeCompare(b.date));
  const [pid, setPid] = useState(plans[0]?.id ?? "");
  const plan = plans.find((p) => p.id === pid);
  const [shortage, setShortage] = useState<string[]>([]);

  if (!plans.length)
    return (
      <>
        <PageHeader title="Faculty Duty Allocation" />
        <EmptyState icon={ClipboardList} title="No seating plans yet" body="Duties are assigned per hall in use, so generate a seating plan first."
          action={<Button asChild><Link to="/admin/seating">Go to seating</Link></Button>} />
      </>
    );

  const duties = plan ? d.duties.filter((x) => x.date === plan.date && x.slot === plan.slot) : [];
  const hallIds = plan ? [...new Set(plan.seats.map((s) => s.hallId))] : [];
  const people = [
    ...d.faculty.map((f) => ({ id: f.id, label: `${f.name} (${f.dept})`, type: "faculty" as const })),
    ...d.staff.map((s) => ({ id: s.id, label: `${s.name} (Staff)`, type: "staff" as const })),
  ];

  const run = () => {
    if (!plan) return;
    const r = autoAssign(d, plan);
    update((x) => ({ ...x, duties: r.duties }));
    setShortage(r.shortage);
    toast.success(`${r.added.length} duties generated${r.added.some((x) => x.personType === "staff") ? " (includes non-teaching staff)" : ""}`);
  };

  const assign = (hallId: string, personId: string) => {
    if (!plan) return;
    const p = people.find((x) => x.id === personId)!;
    if (duties.some((x) => x.personId === personId && x.hallId !== hallId)) return toast.error("This person already has a duty in this slot.");
    if (isUnavailable(d, personId, plan.date, plan.slot)) toast.warning("Note: this person has approved unavailability for this slot.");
    update((x) => ({
      ...x,
      duties: [
        ...x.duties.filter((y) => !(y.date === plan.date && y.slot === plan.slot && y.hallId === hallId)),
        { id: uid("d"), date: plan.date, slot: plan.slot, hallId, personId, personType: p.type, status: "Pending" },
      ],
    }));
  };

  const confirmAll = () => {
    if (!plan) return;
    update((x) => ({ ...x, duties: x.duties.map((y) => (y.date === plan.date && y.slot === plan.slot ? { ...y, status: "Confirmed" } : y)) }));
    duties.forEach((x) => {
      const h = d.halls.find((h) => h.id === x.hallId);
      notify({ audience: x.personId, category: "Duty", title: "Invigilation duty assigned", body: `${fmtDate(plan.date)}, ${plan.slot} — Hall ${h?.number} (${h?.name}).` });
    });
    toast.success("Duties confirmed and notified");
  };

  return (
    <>
      <PageHeader title="Faculty Duty Allocation" description="One invigilator per hall. Prefers the hall's majority department, skips approved unavailability and overlaps." />
      <Panel title="Select seating plan">
        <div className="flex flex-col gap-3 lg:flex-row">
          <Select value={pid} onValueChange={(v) => { setPid(v); setShortage([]); }}>
            <SelectTrigger className="h-11 flex-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              {plans.map((p) => <SelectItem key={p.id} value={p.id}>{fmtDate(p.date)} · {p.slot} · {p.type} · {p.status}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="hero" className="h-11" onClick={run}><Sparkles /> Auto-assign</Button>
          <Confirm title="Confirm all duties?" body="Assigned faculty and staff will be notified in the app." onConfirm={confirmAll}
            trigger={<Button className="h-11" variant="outline" disabled={duties.length < hallIds.length || duties.every((x) => x.status === "Confirmed")}><CheckCheck /> Confirm duties</Button>} />
        </div>
        {(shortage.length > 0 || (duties.length > 0 && duties.length < hallIds.length)) && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-warning/15 px-3 py-2 text-sm text-warning-foreground">
            <AlertTriangle className="size-4" /> Not enough available invigilators — {hallIds.length - duties.length} hall(s) uncovered. Assign manually or add staff.
          </p>
        )}
      </Panel>

      <Panel title="Hall-wise duty chart" className="mt-6">
        <div className="-m-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
              <tr>{["Hall", "Students", "Invigilator", "Status"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {hallIds.map((hid) => {
                const h = d.halls.find((x) => x.id === hid)!;
                const duty = duties.find((x) => x.hallId === hid);
                return (
                  <tr key={hid} className="border-t">
                    <td className="px-5 py-3 whitespace-nowrap font-medium">Hall {h.number} <span className="font-normal text-muted-foreground">· {h.name}</span></td>
                    <td className="px-5 py-3">{plan!.seats.filter((s) => s.hallId === hid).length}</td>
                    <td className="px-5 py-2 min-w-[240px]">
                      <Select value={duty?.personId ?? ""} onValueChange={(v) => assign(hid, v)}>
                        <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                        <SelectContent>
                          {people.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.label}{isUnavailable(d, p.id, plan!.date, plan!.slot) ? " — unavailable" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-5 py-3">{duty ? <Pill>{duty.status}</Pill> : <span className="text-xs text-destructive">Uncovered</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Faculty availability calendar" className="mt-6">
        <div className="-m-5 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-muted/60 text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-2">Faculty</th>
                {plans.map((p) => <th key={p.id} className="px-2 py-2 whitespace-nowrap">{fmtDate(p.date).slice(0, 6)}</th>)}
                <th className="px-4 py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {d.faculty.map((f) => (
                <tr key={f.id} className="border-t">
                  <td className="px-4 py-2 whitespace-nowrap">{f.name}</td>
                  {plans.map((p) => {
                    const busy = d.duties.some((x) => x.personId === f.id && x.date === p.date && x.slot === p.slot);
                    const off = isUnavailable(d, f.id, p.date, p.slot);
                    return <td key={p.id} className="px-2 py-2"><span className={`inline-block rounded px-1.5 py-0.5 ${busy ? "bg-primary text-primary-foreground" : off ? "bg-destructive/15 text-destructive" : "bg-muted text-muted-foreground"}`}>{busy ? "Duty" : off ? "Off" : "Free"}</span></td>;
                  })}
                  <td className="px-4 py-2 font-semibold">{d.duties.filter((x) => x.personId === f.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="mt-3 text-xs text-muted-foreground">Invigilator names: {duties.map((x) => personName(d, x.personId)).join(", ") || "none yet"}</p>
    </>
  );
}

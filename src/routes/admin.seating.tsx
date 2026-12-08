import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, Armchair, CheckCircle2, Megaphone, ShieldCheck, Sparkles, Trash2, Users, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Confirm, EmptyState, PageHeader, Panel, Pill, StatCard } from "@/components/app/ui-bits";
import { notify, uid, update, useData } from "@/lib/store";
import { generateSeating, listSlots, perBench, slotCandidates, validateSeats } from "@/lib/seating";
import { fmtDate } from "@/lib/csv";
import type { Seat, SeatingPlan } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/seating")({ component: Page });

function Page() {
  const d = useData();
  const slots = listSlots(d);
  const [key, setKey] = useState(slots[0]?.key ?? "");
  const slot = slots.find((s) => s.key === key);
  const plan = slot ? d.plans.find((p) => p.date === slot.date && p.slot === slot.slot) : undefined;
  const halls = d.halls.filter((h) => h.available);
  const candidates = slot ? slotCandidates(d, slot) : [];
  const capacity = slot ? halls.reduce((n, h) => n + h.benches * perBench(slot.type), 0) : 0;

  const savePlan = (p: SeatingPlan) => update((x) => ({ ...x, plans: [...x.plans.filter((y) => y.id !== p.id && !(y.date === p.date && y.slot === p.slot)), p] }));

  const generate = () => {
    if (!slot) return;
    const r = generateSeating(d, slot);
    savePlan({ id: uid("p"), date: slot.date, slot: slot.slot, type: slot.type, status: "Draft", seats: r.seats, unseated: r.unseated, createdAt: new Date().toISOString() });
    if (r.unseated.length) toast.warning(`${r.unseated.length} students could not be seated — add or enable halls.`);
    else toast.success(`Seated ${r.seats.length} students in ${new Set(r.seats.map((s) => s.hallId)).size} halls`);
  };

  return (
    <>
      <PageHeader title="Seating Allocation" description="Insem & Endsem: 1 student per bench. Unit Test: 2 per bench, students of different branches paired together." />

      <Panel title="1. Select examination slot">
        {slots.length === 0 ? (
          <EmptyState icon={Armchair} title="No exams scheduled" body="Create exams first in Exam Management." />
        ) : (
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <Select value={key} onValueChange={setKey}>
                <SelectTrigger className="h-11"><SelectValue placeholder="Choose a slot" /></SelectTrigger>
                <SelectContent>
                  {slots.map((s) => (
                    <SelectItem key={s.key} value={s.key}>
                      {fmtDate(s.date)} · {s.slot} · {s.type} · {s.exams.length} papers
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {plan?.status === "Published" ? (
              <Confirm title="Regenerate published plan?" body="This replaces the published plan with a new draft. Students will lose their current seats until republished." onConfirm={generate}
                trigger={<Button variant="outline" className="h-11"><Sparkles /> Regenerate</Button>} />
            ) : (
              <Button variant="hero" className="h-11" onClick={generate} disabled={!slot}><Sparkles /> {plan ? "Regenerate" : "Generate"} seating plan</Button>
            )}
          </div>
        )}
        {slot && (
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Students in slot" value={candidates.length} icon={Users} />
            <StatCard label="Available halls" value={halls.length} icon={Building2} tone="navy" />
            <StatCard label={`Capacity (${perBench(slot.type)}/bench)`} value={capacity} icon={Armchair} tone={capacity < candidates.length ? "warning" : "success"} />
            <StatCard label="Plan status" value={plan ? plan.status : "—"} icon={ShieldCheck} tone="primary" />
          </div>
        )}
        {slot && capacity < candidates.length && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertTriangle className="size-4" /> Capacity is short by {candidates.length - capacity} seats. Enable more halls before generating.
          </p>
        )}
      </Panel>

      {plan && slot && <PlanEditor key={plan.id + plan.createdAt} plan={plan} onSave={savePlan} />}
    </>
  );
}

function PlanEditor({ plan, onSave }: { plan: SeatingPlan; onSave: (p: SeatingPlan) => void }) {
  const d = useData();
  const usedHalls = d.halls.filter((h) => plan.seats.some((s) => s.hallId === h.id) || h.available);
  const [hallId, setHallId] = useState(usedHalls.find((h) => plan.seats.some((s) => s.hallId === h.id))?.id ?? usedHalls[0]?.id);
  const [sel, setSel] = useState<string | null>(null);
  const hall = d.halls.find((h) => h.id === hallId);
  const students = useMemo(() => new Map(d.students.map((s) => [s.id, s])), [d.students]);
  const cap = perBench(plan.type);
  const errors = validateSeats(plan.seats, plan.type);
  const posKey = (s: Pick<Seat, "hallId" | "bench" | "pos">) => `${s.hallId}-${s.bench}-${s.pos}`;
  const seatAt = new Map(plan.seats.map((s) => [posKey(s), s]));

  const click = (target: { hallId: string; bench: number; pos: 1 | 2 }) => {
    const k = posKey(target);
    if (!sel) { if (seatAt.has(k)) setSel(k); return; }
    if (sel === k) return setSel(null);
    const a = seatAt.get(sel)!;
    const b = seatAt.get(k);
    const seats = plan.seats.map((s) => {
      if (s === a) return { ...s, ...target };
      if (b && s === b) return { ...s, hallId: a.hallId, bench: a.bench, pos: a.pos };
      return s;
    });
    onSave({ ...plan, seats, status: "Draft" });
    setSel(null);
    toast.success(b ? "Students swapped" : "Student moved");
  };

  const setStatus = (status: SeatingPlan["status"]) => {
    onSave({ ...plan, status });
    if (status === "Published")
      notify({ audience: "student", category: "Seating", title: "Seating plan published", body: `Hall and bench numbers for ${plan.type} on ${fmtDate(plan.date)} (${plan.slot}) are now available.` });
    toast.success(`Seating plan ${status.toLowerCase()}`);
  };

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
      <Panel title="2. Hall-wise layout" action={<span className="text-xs text-muted-foreground">Click a student, then another seat to move or swap</span>}>
        <div className="mb-4 flex flex-wrap gap-2">
          {usedHalls.map((h) => {
            const n = plan.seats.filter((s) => s.hallId === h.id).length;
            return (
              <button key={h.id} onClick={() => setHallId(h.id)} className={cn("rounded-lg border px-3 py-1.5 text-sm transition-colors", hallId === h.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>
                Hall {h.number} <span className="opacity-70">({n})</span>
              </button>
            );
          })}
        </div>
        {hall && (
          <>
            <div className="mb-3 rounded-lg bg-navy py-1.5 text-center text-xs font-medium tracking-wider text-navy-foreground">INVIGILATOR DESK · {hall.name}</div>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-5">
              {Array.from({ length: hall.benches }, (_, i) => i + 1).map((bench) => (
                <div key={bench} className="rounded-xl border bg-muted/40 p-1.5">
                  <p className="px-1 text-[10px] font-semibold text-muted-foreground">Bench {bench}</p>
                  <div className={cn("mt-1 grid gap-1", cap === 2 && "grid-cols-2")}>
                    {Array.from({ length: cap }, (_, p) => (p + 1) as 1 | 2).map((pos) => {
                      const k = `${hall.id}-${bench}-${pos}`;
                      const seat = seatAt.get(k);
                      const st = seat && students.get(seat.studentId);
                      return (
                        <button key={pos} onClick={() => click({ hallId: hall.id, bench, pos })}
                          className={cn("min-h-11 rounded-lg border px-1.5 py-1 text-left text-[11px] leading-tight transition-all",
                            st ? "bg-card hover:border-primary" : "border-dashed text-muted-foreground hover:bg-accent",
                            sel === k && "ring-2 ring-primary")}>
                          {st ? (<><span className="block font-mono font-semibold">{st.prn}</span><span className="block truncate text-muted-foreground">{st.branch} {st.year}</span></>) : "Empty"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Panel>

      <div className="space-y-6">
        <Panel title="3. Validate">
          {errors.length === 0 && plan.unseated.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" /> All {plan.seats.length} students seated once. Rules satisfied.</p>
          ) : (
            <ul className="space-y-1 text-sm text-destructive">
              {plan.unseated.length > 0 && <li className="flex gap-2"><AlertTriangle className="size-4 shrink-0" /> {plan.unseated.length} students not seated (insufficient capacity).</li>}
              {errors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}
        </Panel>
        <Panel title="4. Review & publish" action={<Pill>{plan.status}</Pill>}>
          <div className="space-y-2">
            <Button className="w-full" variant="outline" disabled={plan.status !== "Draft" || errors.length > 0} onClick={() => setStatus("Approved")}><ShieldCheck /> Approve plan</Button>
            <Confirm title="Publish seating plan?" body="Students will see their hall and bench numbers." confirmLabel="Publish" onConfirm={() => setStatus("Published")}
              trigger={<Button className="w-full" disabled={plan.status !== "Approved"}><Megaphone /> Publish</Button>} />
            <Confirm destructive title="Delete this plan?" body="The seating for this slot will be removed." onConfirm={() => { update((x) => ({ ...x, plans: x.plans.filter((p) => p.id !== plan.id) })); toast.success("Plan deleted"); }}
              trigger={<Button className="w-full" variant="ghost"><Trash2 className="text-destructive" /> Delete plan</Button>} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Manual changes move the plan back to Draft for re-approval.</p>
        </Panel>
      </div>
    </div>
  );
}

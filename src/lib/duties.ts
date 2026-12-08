import type { AppState, Duty, SeatingPlan } from "./types";
import { uid } from "./store";

export function isUnavailable(d: AppState, personId: string, date: string, slot: string) {
  return d.unavailability.some(
    (u) => u.personId === personId && u.status === "Approved" && u.date === date && (u.slot === "Full day" || u.slot === slot),
  );
}

/** Auto-assign one invigilator per hall used in a seating plan. */
export function autoAssign(d: AppState, plan: SeatingPlan) {
  const hallIds = [...new Set(plan.seats.map((s) => s.hallId))];
  const existing = d.duties.filter((x) => !(x.date === plan.date && x.slot === plan.slot));
  const load = new Map<string, number>();
  existing.forEach((x) => load.set(x.personId, (load.get(x.personId) ?? 0) + 1));
  const busy = new Set<string>();
  const duties: Duty[] = [];
  const shortage: string[] = [];
  const studentBranch = new Map(d.students.map((s) => [s.id, s.branch]));

  for (const hallId of hallIds) {
    // Majority branch in this hall decides the preferred department.
    const counts = new Map<string, number>();
    plan.seats.filter((s) => s.hallId === hallId).forEach((s) => {
      const b = studentBranch.get(s.studentId) ?? "";
      counts.set(b, (counts.get(b) ?? 0) + 1);
    });
    const dept = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const free = d.faculty.filter((f) => !busy.has(f.id) && !isUnavailable(d, f.id, plan.date, plan.slot));
    const byLoad = (a: { id: string }, b: { id: string }) => (load.get(a.id) ?? 0) - (load.get(b.id) ?? 0);
    const pick = free.filter((f) => f.dept === dept).sort(byLoad)[0] ?? free.sort(byLoad)[0];
    if (pick) {
      busy.add(pick.id);
      load.set(pick.id, (load.get(pick.id) ?? 0) + 1);
      duties.push({ id: uid("d"), date: plan.date, slot: plan.slot, hallId, personId: pick.id, personType: "faculty", status: "Pending" });
      continue;
    }
    const st = d.staff.filter((s) => !busy.has(s.id) && !isUnavailable(d, s.id, plan.date, plan.slot)).sort(byLoad)[0];
    if (st) {
      busy.add(st.id);
      duties.push({ id: uid("d"), date: plan.date, slot: plan.slot, hallId, personId: st.id, personType: "staff", status: "Pending" });
    } else shortage.push(hallId);
  }
  return { duties: [...existing, ...duties], added: duties, shortage };
}

export function personName(d: AppState, id: string) {
  return d.faculty.find((f) => f.id === id)?.name ?? d.staff.find((s) => s.id === id)?.name ?? "Unknown";
}

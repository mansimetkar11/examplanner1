import type { AppState, Exam, ExamType, Seat, Student } from "./types";

export const perBench = (t: ExamType) => (t === "Unit Test" ? 2 : 1);
export const slotKey = (date: string, slot: string) => `${date}|${slot}`;

export interface Slot {
  key: string;
  date: string;
  slot: string;
  type: ExamType;
  exams: Exam[];
}

export function listSlots(d: AppState): Slot[] {
  const map = new Map<string, Slot>();
  for (const e of d.exams) {
    if (e.status === "Cancelled") continue;
    const k = slotKey(e.date, e.slot);
    if (!map.has(k)) map.set(k, { key: k, date: e.date, slot: e.slot, type: e.type, exams: [] });
    map.get(k)!.exams.push(e);
  }
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** Students appearing in a slot, with the exam they write. No student appears twice. */
export function slotCandidates(d: AppState, s: Slot) {
  const seen = new Set<string>();
  const out: { student: Student; exam: Exam }[] = [];
  for (const exam of s.exams) {
    for (const st of d.students) {
      if (!st.active || st.branch !== exam.branch || st.year !== exam.year || seen.has(st.id)) continue;
      seen.add(st.id);
      out.push({ student: st, exam });
    }
  }
  return out;
}

export function generateSeating(d: AppState, s: Slot) {
  const halls = d.halls.filter((h) => h.available).sort((a, b) => a.number.localeCompare(b.number));
  const cap = perBench(s.type);
  const candidates = slotCandidates(d, s);
  const capacity = halls.reduce((n, h) => n + h.benches * cap, 0);

  let order = candidates;
  if (cap === 2) {
    // Interleave by branch-year group so bench partners are, where possible, from different groups.
    const groups = new Map<string, typeof candidates>();
    for (const c of candidates) {
      const g = c.student.branch;
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push(c);
    }
    const queues = [...groups.values()];
    order = [];
    while (queues.some((q) => q.length)) {
      queues.sort((a, b) => b.length - a.length);
      const a = queues[0].shift();
      if (a) order.push(a);
      const other = queues.find((q, i) => i > 0 && q.length);
      const b = other ? other.shift() : queues[0].shift();
      if (b) order.push(b);
    }
  }

  const seats: Seat[] = [];
  let i = 0;
  for (const h of halls) {
    for (let bench = 1; bench <= h.benches && i < order.length; bench++) {
      for (let pos = 1 as 1 | 2; pos <= cap && i < order.length; pos = (pos + 1) as 1 | 2) {
        seats.push({ hallId: h.id, bench, pos, studentId: order[i].student.id, examId: order[i].exam.id });
        i++;
      }
    }
  }
  const unseated = order.slice(i).map((c) => c.student.id);
  return { seats, unseated, capacity, required: candidates.length };
}

export function validateSeats(seats: Seat[], type: ExamType) {
  const errors: string[] = [];
  const ids = new Set<string>();
  const positions = new Set<string>();
  for (const s of seats) {
    if (ids.has(s.studentId)) errors.push(`Student ${s.studentId} is assigned more than once.`);
    ids.add(s.studentId);
    const p = `${s.hallId}-${s.bench}-${s.pos}`;
    if (positions.has(p)) errors.push(`Bench position ${p} has two students.`);
    positions.add(p);
    if (s.pos > perBench(type)) errors.push(`${type} allows only ${perBench(type)} student per bench.`);
  }
  return [...new Set(errors)];
}

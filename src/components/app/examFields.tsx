import type { Field } from "./CrudTable";
import { Pill } from "./ui-bits";
import { fmtDate } from "@/lib/csv";
import { BRANCHES, EXAM_TYPES, SLOTS, YEARS, type Exam } from "@/lib/types";

export const examFields: Field<Exam>[] = [
  { key: "date", label: "Date", type: "date", required: true, render: (r) => fmtDate(r.date) },
  { key: "slot", label: "Time slot", type: "select", options: SLOTS, required: true },
  { key: "subject", label: "Subject", required: true },
  { key: "code", label: "Code", required: true },
  { key: "branch", label: "Branch", type: "select", options: BRANCHES, required: true },
  { key: "year", label: "Year", type: "select", options: YEARS, required: true },
  { key: "semester", label: "Semester", type: "select", options: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"], hideInTable: true },
  { key: "academicYear", label: "Academic year", hideInTable: true },
  { key: "type", label: "Type", type: "select", options: EXAM_TYPES, required: true, render: (r) => <Pill>{r.type}</Pill> },
  { key: "status", label: "Status", type: "select", options: ["Scheduled", "Completed", "Cancelled"], render: (r) => <Pill>{r.status}</Pill> },
];

import { createFileRoute } from "@tanstack/react-router";
import { CrudTable } from "@/components/app/CrudTable";
import { CsvImport, type ImportRow } from "@/components/app/CsvImport";
import { PageHeader, Pill } from "@/components/app/ui-bits";
import { getData, uid, update, useData } from "@/lib/store";
import { BRANCHES, YEARS, type Student } from "@/lib/types";

export const Route = createFileRoute("/admin/students")({ component: Page });

function validate(rows: Record<string, string>[]): ImportRow<Student>[] {
  const existing = new Set(getData().students.map((s) => s.prn.toLowerCase()));
  const inFile = new Set<string>();
  return rows.map((r) => {
    const issues: string[] = [];
    for (const k of ["prn", "name", "branch", "year", "email"]) if (!r[k]) issues.push(`missing ${k}`);
    const prn = (r.prn ?? "").toLowerCase();
    if (prn && existing.has(prn)) issues.push("PRN already exists");
    if (prn && inFile.has(prn)) issues.push("duplicate in file");
    inFile.add(prn);
    if (r.branch && !BRANCHES.includes(r.branch as never)) issues.push("unknown branch");
    if (r.year && !YEARS.includes(r.year as never)) issues.push("year must be FE/SE/TE/BE");
    if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) issues.push("invalid email");
    return { raw: r, issues, value: { id: uid("s"), prn: r.prn, name: r.name, branch: r.branch, year: r.year, email: r.email, active: true } };
  });
}

function Page() {
  const d = useData();
  return (
    <>
      <PageHeader title="Student Management" description="Add, edit, import and deactivate students." />
      <CrudTable<Student>
        entity="Student"
        rows={d.students}
        searchKeys={["name", "prn", "email"]}
        filterKeys={["branch", "year"]}
        blank={() => ({ id: uid("s"), prn: "", name: "", branch: "Computer", year: "SE", email: "", active: true })}
        fields={[
          { key: "prn", label: "PRN", required: true, unique: true },
          { key: "name", label: "Name", required: true },
          { key: "branch", label: "Branch", type: "select", options: BRANCHES, required: true },
          { key: "year", label: "Year", type: "select", options: YEARS, required: true },
          { key: "email", label: "Email", type: "email", required: true, unique: true },
          { key: "active", label: "Active", type: "boolean", render: (r) => <Pill>{r.active ? "Active" : "Inactive"}</Pill> },
        ]}
        onSave={(row, isNew) => update((x) => ({ ...x, students: isNew ? [...x.students, row] : x.students.map((s) => (s.id === row.id ? row : s)) }))}
        onDelete={(row) => update((x) => ({ ...x, students: x.students.filter((s) => s.id !== row.id) }))}
        toolbar={
          <CsvImport<Student>
            label="Students"
            columns={["prn", "name", "branch", "year", "email"]}
            sample={[
              { prn: "7224CS101", name: "Tanvi Gokhale", branch: "Computer", year: "SE", email: "tanvi.g@student.examplanner.edu" },
              { prn: "7223IT102", name: "Omkar Salunkhe", branch: "IT", year: "TE", email: "omkar.s@student.examplanner.edu" },
            ]}
            validate={validate}
            onImport={(rows) => update((x) => ({ ...x, students: [...x.students, ...rows] }))}
          />
        }
      />
    </>
  );
}

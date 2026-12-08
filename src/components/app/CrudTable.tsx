import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2, Inbox } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Confirm, EmptyState } from "./ui-bits";

export interface Field<T> {
  key: keyof T & string;
  label: string;
  type?: "text" | "email" | "number" | "select" | "date" | "boolean";
  options?: readonly string[];
  required?: boolean;
  unique?: boolean;
  hideInTable?: boolean;
  render?: (row: T) => ReactNode;
}

interface Props<T extends { id: string }> {
  rows: T[];
  fields: Field<T>[];
  entity: string;
  searchKeys: (keyof T & string)[];
  filterKeys?: (keyof T & string)[];
  blank: () => T;
  onSave: (row: T, isNew: boolean) => void;
  onDelete?: (row: T) => void;
  deleteLabel?: string;
  rowActions?: (row: T) => ReactNode;
  toolbar?: ReactNode;
}

export function CrudTable<T extends { id: string }>(p: Props<T>) {
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ row: T; isNew: boolean } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return p.rows.filter(
      (r) =>
        (!s || p.searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(s))) &&
        Object.entries(filters).every(([k, v]) => !v || v === "all" || String(r[k as keyof T]) === v),
    );
  }, [p.rows, p.searchKeys, q, filters]);

  const save = () => {
    if (!editing) return;
    const e: Record<string, string> = {};
    for (const f of p.fields) {
      const v = editing.row[f.key];
      if (f.required && (v === "" || v === undefined || v === null)) e[f.key] = `${f.label} is required`;
      else if (f.type === "email" && v && !/^\S+@\S+\.\S+$/.test(String(v))) e[f.key] = "Enter a valid email";
      else if (f.type === "number" && (Number.isNaN(Number(v)) || Number(v) <= 0)) e[f.key] = "Enter a positive number";
      else if (f.unique && p.rows.some((r) => r.id !== editing.row.id && String(r[f.key]).toLowerCase() === String(v).toLowerCase()))
        e[f.key] = `${f.label} already exists`;
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    p.onSave(editing.row, editing.isNew);
    toast.success(`${p.entity} ${editing.isNew ? "added" : "updated"}`);
    setEditing(null);
  };

  const set = (k: string, v: unknown) => editing && setEditing({ ...editing, row: { ...editing.row, [k]: v } });
  const tableFields = p.fields.filter((f) => !f.hideInTable);

  return (
    <div className="rounded-2xl border bg-card shadow-card">
      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${p.entity.toLowerCase()}s…`} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-2">
          {p.filterKeys?.map((k) => {
            const f = p.fields.find((x) => x.key === k);
            const opts = f?.options ?? [...new Set(p.rows.map((r) => String(r[k])))].sort();
            return (
              <Select key={k} value={filters[k] ?? "all"} onValueChange={(v) => setFilters({ ...filters, [k]: v })}>
                <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All {f?.label ?? k}</SelectItem>
                  {opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            );
          })}
          {p.toolbar}
          <Button onClick={() => { setErrors({}); setEditing({ row: p.blank(), isNew: true }); }}>
            <Plus /> Add {p.entity}
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-6"><EmptyState icon={Inbox} title={`No ${p.entity.toLowerCase()}s found`} body="Try changing your search or filters." /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {tableFields.map((f) => <th key={f.key} className="px-4 py-3 font-medium whitespace-nowrap">{f.label}</th>)}
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t transition-colors hover:bg-muted/40">
                  {tableFields.map((f) => (
                    <td key={f.key} className="px-4 py-3 whitespace-nowrap">{f.render ? f.render(r) : String(r[f.key] ?? "")}</td>
                  ))}
                  <td className="px-4 py-2 text-right whitespace-nowrap">
                    {p.rowActions?.(r)}
                    <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => { setErrors({}); setEditing({ row: { ...r }, isNew: false }); }}>
                      <Pencil />
                    </Button>
                    {p.onDelete && (
                      <Confirm
                        destructive
                        title={`${p.deleteLabel ?? "Delete"} ${p.entity.toLowerCase()}?`}
                        body="This change is saved in this browser's demo data."
                        confirmLabel={p.deleteLabel ?? "Delete"}
                        onConfirm={() => { p.onDelete!(r); toast.success(`${p.entity} ${(p.deleteLabel ?? "deleted").toLowerCase()}d`.replace("dd", "d")); }}
                        trigger={<Button variant="ghost" size="icon" aria-label={p.deleteLabel ?? "Delete"}><Trash2 className="text-destructive" /></Button>}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="border-t px-4 py-2.5 text-xs text-muted-foreground">{rows.length} of {p.rows.length} records</div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editing?.isNew ? "Add" : "Edit"} {p.entity}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              {p.fields.map((f) => {
                const v = editing.row[f.key];
                return (
                  <div key={f.key} className={f.type === "boolean" ? "flex items-center justify-between gap-2 sm:col-span-2" : "space-y-1.5"}>
                    <Label htmlFor={f.key}>{f.label}{f.required && " *"}</Label>
                    {f.type === "select" ? (
                      <Select value={String(v ?? "")} onValueChange={(x) => set(f.key, x)}>
                        <SelectTrigger id={f.key}><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>{f.options?.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : f.type === "boolean" ? (
                      <Switch id={f.key} checked={!!v} onCheckedChange={(x) => set(f.key, x)} />
                    ) : (
                      <Input id={f.key} type={f.type ?? "text"} value={String(v ?? "")} onChange={(e) => set(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)} />
                    )}
                    {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
                  </div>
                );
              })}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

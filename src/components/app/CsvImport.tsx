import { useState } from "react";
import { FileUp, AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadCsv, parseCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";

export interface ImportRow<T> {
  raw: Record<string, string>;
  value: T | null;
  issues: string[];
}

interface Props<T> {
  label: string;
  columns: string[];
  sample: Record<string, string>[];
  validate: (rows: Record<string, string>[]) => ImportRow<T>[];
  onImport: (rows: T[]) => void;
}

/** CSV upload with validation preview. Excel users can "Save as CSV". */
export function CsvImport<T>({ label, columns, sample, validate, onImport }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ImportRow<T>[] | null>(null);
  const [fileName, setFileName] = useState("");

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) {
      toast.error("Please upload a .csv file (in Excel use File → Save As → CSV).");
      return;
    }
    setFileName(f.name);
    const parsed = parseCsv(await f.text());
    const missing = columns.filter((c) => !(c in (parsed[0] ?? {})));
    if (!parsed.length || missing.length) {
      toast.error(missing.length ? `Missing columns: ${missing.join(", ")}` : "The file has no rows.");
      setRows(null);
      return;
    }
    setRows(validate(parsed));
  };

  const valid = rows?.filter((r) => r.value && !r.issues.length) ?? [];
  const close = () => { setOpen(false); setRows(null); setFileName(""); };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><FileUp /> Import CSV</Button>
      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Import {label}</DialogTitle>
            <DialogDescription>Required columns: {columns.join(", ")}. Excel sheets can be saved as CSV.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm hover:bg-muted">
              <FileUp className="size-4 text-primary" />
              {fileName || "Choose CSV file"}
              <input type="file" accept=".csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            <Button variant="ghost" size="sm" onClick={() => downloadCsv(`${label.toLowerCase().replace(/\s+/g, "-")}-template.csv`, sample)}>
              <Download /> Sample template
            </Button>
          </div>
          {rows && (
            <>
              <div className="flex gap-4 text-sm">
                <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="size-4" /> {valid.length} ready</span>
                <span className="inline-flex items-center gap-1 text-destructive"><AlertTriangle className="size-4" /> {rows.length - valid.length} with issues (skipped)</span>
              </div>
              <div className="max-h-80 overflow-auto rounded-lg border">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-muted text-left">
                    <tr>{columns.map((c) => <th key={c} className="px-3 py-2">{c}</th>)}<th className="px-3 py-2">Status</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} className={cn("border-t", r.issues.length && "bg-destructive/5")}>
                        {columns.map((c) => (
                          <td key={c} className={cn("px-3 py-1.5", !r.raw[c] && "bg-warning/20")}>{r.raw[c] || "—"}</td>
                        ))}
                        <td className="px-3 py-1.5">{r.issues.length ? <span className="text-destructive">{r.issues.join("; ")}</span> : <span className="text-success">OK</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={close}>Cancel</Button>
            <Button disabled={!valid.length} onClick={() => { onImport(valid.map((v) => v.value!)); toast.success(`${valid.length} ${label.toLowerCase()} imported`); close(); }}>
              Import {valid.length || ""} rows
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

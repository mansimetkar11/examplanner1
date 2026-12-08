import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Panel, Pill } from "@/components/app/ui-bits";
import { notify, uid, update, useStore } from "@/lib/store";
import { fmtDate } from "@/lib/csv";
import { SLOTS } from "@/lib/types";

export const Route = createFileRoute("/faculty/availability")({ component: Page });

function Page() {
  const { data: d, session } = useStore();
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("Full day");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!session) return null;
  const mine = d.unavailability.filter((u) => u.personId === session.userId).sort((a, b) => a.date.localeCompare(b.date));

  const submit = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (!date) return setErr("Choose a date");
    if (date < today) return setErr("Date cannot be in the past");
    if (reason.trim().length < 5) return setErr("Please give a short reason");
    if (mine.some((u) => u.date === date && (u.slot === slot || u.slot === "Full day" || slot === "Full day"))) return setErr("You already have a request for this date");
    setErr(null);
    update((x) => ({ ...x, unavailability: [...x.unavailability, { id: uid("u"), personId: session.userId, date, slot, reason: reason.trim(), status: "Pending" }] }));
    notify({ audience: "admin", category: "Availability", title: "New availability request", body: `${session.name} is unavailable on ${fmtDate(date)} (${slot}).` });
    setDate(""); setReason("");
    toast.success("Request submitted for approval");
  };

  return (
    <>
      <PageHeader title="My Availability" description="Tell the exam cell when you can't take invigilation duty." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Panel title="Submit unavailable date">
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="date">Date</Label><Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Time slot</Label>
              <Select value={slot} onValueChange={setSlot}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Full day", ...SLOTS].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label htmlFor="r">Reason</Label><Textarea id="r" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button className="w-full" onClick={submit}><Send /> Submit request</Button>
          </div>
        </Panel>
        <Panel title="My requests">
          {mine.length === 0 ? <p className="text-sm text-muted-foreground">No requests yet.</p> : (
            <ul className="divide-y">
              {mine.map((u) => (
                <li key={u.id} className="flex items-center gap-3 py-3 text-sm">
                  <div className="flex-1"><p className="font-medium">{fmtDate(u.date)} · {u.slot}</p><p className="text-muted-foreground">{u.reason}</p></div>
                  <Pill>{u.status}</Pill>
                  {u.status === "Pending" && (
                    <Button variant="ghost" size="icon" aria-label="Withdraw" onClick={() => { update((x) => ({ ...x, unavailability: x.unavailability.filter((y) => y.id !== u.id) })); toast.success("Request withdrawn"); }}>
                      <Trash2 className="text-destructive" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

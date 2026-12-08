import { Check, X, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Pill } from "./ui-bits";
import { notify, update, useData } from "@/lib/store";
import { fmtDate } from "@/lib/csv";

export function AvailabilityRequests({ type }: { type: "faculty" | "staff" }) {
  const d = useData();
  const people = type === "faculty" ? d.faculty : d.staff;
  const list = d.unavailability.filter((u) => people.some((p) => p.id === u.personId)).sort((a, b) => a.date.localeCompare(b.date));
  const decide = (id: string, status: "Approved" | "Rejected") => {
    const u = d.unavailability.find((x) => x.id === id)!;
    update((x) => ({ ...x, unavailability: x.unavailability.map((r) => (r.id === id ? { ...r, status } : r)) }));
    notify({ audience: u.personId, category: "Availability", title: `Availability request ${status.toLowerCase()}`, body: `Your request for ${fmtDate(u.date)} (${u.slot}) was ${status.toLowerCase()}.` });
    toast.success(`Request ${status.toLowerCase()}`);
  };
  if (!list.length) return <EmptyState icon={CalendarCheck} title="No availability requests" />;
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
          <tr>{["Name", "Date", "Slot", "Reason", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {list.map((u) => (
            <tr key={u.id} className="border-t">
              <td className="px-4 py-3 whitespace-nowrap">{people.find((p) => p.id === u.personId)?.name}</td>
              <td className="px-4 py-3 whitespace-nowrap">{fmtDate(u.date)}</td>
              <td className="px-4 py-3 whitespace-nowrap">{u.slot}</td>
              <td className="px-4 py-3">{u.reason}</td>
              <td className="px-4 py-3"><Pill>{u.status}</Pill></td>
              <td className="px-4 py-2 text-right whitespace-nowrap">
                {u.status === "Pending" && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => decide(u.id, "Approved")}><Check /> Approve</Button>
                    <Button size="sm" variant="ghost" className="ml-1 text-destructive" onClick={() => decide(u.id, "Rejected")}><X /> Reject</Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DutyHistory({ personId }: { personId: string }) {
  const d = useData();
  const list = d.duties.filter((x) => x.personId === personId).sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) return <p className="text-sm text-muted-foreground">No duties assigned yet.</p>;
  return (
    <ul className="divide-y rounded-lg border">
      {list.map((x) => {
        const h = d.halls.find((h) => h.id === x.hallId);
        return (
          <li key={x.id} className="flex items-center justify-between px-3 py-2 text-sm">
            <span>{fmtDate(x.date)} · {x.slot} · Hall {h?.number}</span>
            <Pill>{x.status}</Pill>
          </li>
        );
      })}
    </ul>
  );
}


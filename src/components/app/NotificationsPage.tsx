import { useState } from "react";
import { Bell, CheckCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notificationsFor, update, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { EmptyState, PageHeader, Pill } from "./ui-bits";

export function NotificationsPage() {
  const { data, session } = useStore();
  const [tab, setTab] = useState<"all" | "unread">("all");
  if (!session) return null;
  const me = session.userId;
  const list = notificationsFor(data, session).filter((n) => tab === "all" || !n.readBy.includes(me));
  const mark = (ids: string[], read: boolean) =>
    update((d) => ({
      ...d,
      notifications: d.notifications.map((n) =>
        ids.includes(n.id) ? { ...n, readBy: read ? [...new Set([...n.readBy, me])] : n.readBy.filter((x) => x !== me) } : n,
      ),
    }));

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Updates about timetables, seating plans, duties and schedule changes."
        actions={<Button variant="outline" onClick={() => mark(list.map((n) => n.id), true)}><CheckCheck /> Mark all read</Button>}
      />
      <div className="mb-4 inline-flex rounded-xl bg-muted p-1">
        {(["all", "unread"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded-lg px-4 py-1.5 text-sm capitalize", tab === t ? "bg-card shadow-card" : "text-muted-foreground")}>{t}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" body="New updates will appear here." />
      ) : (
        <div className="space-y-2">
          {list.map((n) => {
            const read = n.readBy.includes(me);
            return (
              <div key={n.id} className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card sm:flex-row sm:items-center", !read && "border-primary/30 bg-accent/40")}>
                <span className={cn("mt-0.5 size-2 shrink-0 rounded-full", read ? "bg-border" : "bg-primary")} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{n.title}</p>
                    <Pill>{n.category}</Pill>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString("en-IN")}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => mark([n.id], !read)}>Mark {read ? "unread" : "read"}</Button>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Mail className="size-3.5" /> In-app only. Email delivery is not set up yet.
      </p>
    </>
  );
}

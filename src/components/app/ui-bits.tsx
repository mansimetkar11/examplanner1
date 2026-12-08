import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground sm:text-[1.7rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 no-print">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b px-5 py-3.5">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "primary" }: { label: string; value: ReactNode; icon: LucideIcon; tone?: "primary" | "warning" | "success" | "navy" }) {
  const tones = {
    primary: "bg-accent text-primary",
    warning: "bg-warning/15 text-warning-foreground",
    success: "bg-success/12 text-success",
    navy: "bg-navy text-navy-foreground",
  };
  return (
    <div className="group rounded-2xl border bg-card p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-elegant">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
        </div>
        <span className={cn("grid size-10 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}

const pillTones: Record<string, string> = {
  Pending: "bg-warning/15 text-warning-foreground",
  Draft: "bg-muted text-muted-foreground",
  Approved: "bg-accent text-accent-foreground",
  Published: "bg-success/12 text-success",
  Confirmed: "bg-success/12 text-success",
  Rejected: "bg-destructive/10 text-destructive",
  Cancelled: "bg-destructive/10 text-destructive",
  Scheduled: "bg-accent text-accent-foreground",
  Completed: "bg-muted text-muted-foreground",
  Available: "bg-success/12 text-success",
  Unavailable: "bg-destructive/10 text-destructive",
  Active: "bg-success/12 text-success",
  Inactive: "bg-muted text-muted-foreground",
  Insem: "bg-accent text-primary",
  Endsem: "bg-navy text-navy-foreground",
  "Unit Test": "bg-warning/15 text-warning-foreground",
};
export function Pill({ children }: { children: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", pillTones[children] ?? "bg-muted text-muted-foreground")}>
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-accent text-primary">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Confirm({ trigger, title, body, onConfirm, confirmLabel = "Confirm", destructive }: { trigger: ReactNode; title: string; body: string; onConfirm: () => void; confirmLabel?: string; destructive?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className={destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""} onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, ShieldCheck, Armchair, ClipboardList, CalendarDays, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Logo } from "@/components/app/AppShell";
import { getData, setSession, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import hero from "@/assets/login-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — ExamPlanner" },
      { name: "description", content: "Sign in to ExamPlanner, the smart examination seating and faculty duty management system." },
      { property: "og:title", content: "Sign in — ExamPlanner" },
      { property: "og:description", content: "Simplifying Exams. Organizing Success." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

// Demo-only credentials. Replace with real authentication when a backend is connected.
const DEMO: Record<Role, { id: string; password: string }> = {
  admin: { id: "admin@examplanner.edu", password: "admin123" },
  faculty: { id: "faculty@examplanner.edu", password: "faculty123" },
  student: { id: "7224CS001", password: "student123" },
};

function Login() {
  const navigate = useNavigate();
  const { ready, session } = useStore();
  const [role, setRole] = useState<Role>("admin");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ id?: string; pw?: string; form?: string }>({});

  useEffect(() => {
    if (ready && session) navigate({ to: `/${session.role}`, replace: true });
  }, [ready, session, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!id.trim()) er.id = "Please enter your email or PRN";
    if (!pw) er.pw = "Please enter your password";
    else if (pw.length < 6) er.pw = "Password must be at least 6 characters";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => {
      const d = getData();
      const key = id.trim().toLowerCase();
      let user: { id: string; name: string } | undefined;
      if (role === "admin" && key === DEMO.admin.id && pw === DEMO.admin.password) user = { id: "admin", name: "Exam Controller" };
      if (role === "faculty" && pw === DEMO.faculty.password) user = d.faculty.find((f) => f.email.toLowerCase() === key);
      if (role === "student" && pw === DEMO.student.password)
        user = d.students.find((s) => s.active && (s.email.toLowerCase() === key || s.prn.toLowerCase() === key));
      setLoading(false);
      if (!user) {
        setErrors({ form: "Incorrect credentials for the selected role." });
        return;
      }
      setSession({ role, userId: user.id, name: user.name }, remember);
      toast.success(`Welcome, ${user.name}`);
      navigate({ to: `/${role}` });
    }, 700);
  };

  const fill = (r: Role) => { setRole(r); setId(DEMO[r].id); setPw(DEMO[r].password); setErrors({}); };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-gradient-hero lg:block">
        <img src={hero} alt="Examination hall with neatly arranged benches" width={1024} height={1280} className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-between p-12 text-navy-foreground">
          <Logo />
          <div className="max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary-glow">Smart Examination Management System</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight">Simplifying Exams.<br />Organizing Success.</h2>
            <div className="mt-8 grid gap-3">
              {[
                [Armchair, "Rule-based automatic seating for Insem, Endsem and Unit Tests"],
                [ClipboardList, "Fair invigilation duties that respect faculty availability"],
                [CalendarDays, "Timetables, halls and bench numbers for every student"],
              ].map(([Icon, t], i) => {
                const I = Icon as typeof Armchair;
                return (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-navy-foreground/10 bg-navy-foreground/5 px-4 py-3 text-sm backdrop-blur">
                    <I className="size-4 text-primary-glow" /> {t as string}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-gradient-soft px-5 py-10">
        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-6 flex justify-center lg:hidden"><Logo /></div>
            <h1 className="text-3xl font-semibold">ExamPlanner</h1>
            <p className="mt-1 text-sm text-muted-foreground">Smart Examination Management System</p>
          </div>

          <form onSubmit={submit} noValidate className="rounded-2xl border bg-card p-6 shadow-card sm:p-8">
            <Label className="text-xs text-muted-foreground">Sign in as</Label>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
              {(["admin", "faculty", "student"] as Role[]).map((r) => (
                <button type="button" key={r} onClick={() => { setRole(r); setErrors({}); }}
                  className={cn("rounded-lg py-2 text-sm font-medium capitalize transition-all", role === r ? "bg-card text-primary shadow-card" : "text-muted-foreground hover:text-foreground")}>
                  {r}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-1.5">
              <Label htmlFor="id">{role === "student" ? "Email or PRN" : "Email"}</Label>
              <Input id="id" value={id} onChange={(e) => setId(e.target.value)} placeholder={role === "student" ? "e.g. 7224CS001" : "name@examplanner.edu"} aria-invalid={!!errors.id} className="h-11" />
              {errors.id && <p className="text-xs text-destructive">{errors.id}</p>}
            </div>
            <div className="mt-4 space-y-1.5">
              <Label htmlFor="pw">Password</Label>
              <div className="relative">
                <Input id="pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" aria-invalid={!!errors.pw} className="h-11 pr-10" />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.pw && <p className="text-xs text-destructive">{errors.pw}</p>}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm"><Checkbox checked={remember} onCheckedChange={(v) => setRemember(!!v)} /> Remember me</label>
              <Popover>
                <PopoverTrigger asChild><button type="button" className="text-sm font-medium text-primary hover:underline">Forgot password?</button></PopoverTrigger>
                <PopoverContent className="text-sm">Password reset is not available in the demo. Contact the examination cell, or use a demo account below.</PopoverContent>
              </Popover>
            </div>
            {errors.form && <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{errors.form}</p>}
            <Button type="submit" variant="hero" size="lg" className="mt-6 h-11 w-full" disabled={loading}>
              {loading ? <><Loader2 className="animate-spin" /> Signing in…</> : "Sign in"}
            </Button>
          </form>

          <div className="mt-5 rounded-2xl border border-dashed bg-card/60 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><Info className="size-3.5" /> Demo access — click to fill</p>
            <div className="mt-3 grid gap-2">
              {(Object.keys(DEMO) as Role[]).map((r) => (
                <button key={r} type="button" onClick={() => fill(r)} className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors hover:bg-accent">
                  <span className="font-semibold capitalize">{r}</span>
                  <span className="font-mono text-muted-foreground">{DEMO[r].id} · {DEMO[r].password}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground"><ShieldCheck className="size-3" /> Prototype sign-in only — not production secure.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

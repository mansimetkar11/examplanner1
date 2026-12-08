import { createFileRoute } from "@tanstack/react-router";
import { RoleLayout } from "@/components/app/AppShell";

export const Route = createFileRoute("/student")({
  head: () => ({ meta: [{ title: "Student — ExamPlanner" }, { name: "robots", content: "noindex" }] }),
  component: () => <RoleLayout role="student" />,
});

import { createFileRoute } from "@tanstack/react-router";
import { RoleLayout } from "@/components/app/AppShell";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — ExamPlanner" }, { name: "robots", content: "noindex" }] }),
  component: () => <RoleLayout role="admin" />,
});

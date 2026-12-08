import { createFileRoute } from "@tanstack/react-router";
import { RoleLayout } from "@/components/app/AppShell";

export const Route = createFileRoute("/faculty")({
  head: () => ({ meta: [{ title: "Faculty — ExamPlanner" }, { name: "robots", content: "noindex" }] }),
  component: () => <RoleLayout role="faculty" />,
});

import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/components/app/NotificationsPage";

export const Route = createFileRoute("/faculty/notifications")({ component: NotificationsPage });

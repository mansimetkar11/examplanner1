import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { NotificationsPage } from "@/components/app/NotificationsPage";
import { Panel } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { notify } from "@/lib/store";

export const Route = createFileRoute("/admin/notifications")({ component: Page });

function Page() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [aud, setAud] = useState("all");
  return (
    <>
      <NotificationsPage />
      <Panel title="Send an announcement" className="mt-8">
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Select value={aud} onValueChange={setAud}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Everyone</SelectItem>
              <SelectItem value="faculty">Faculty</SelectItem>
              <SelectItem value="student">Students</SelectItem>
            </SelectContent>
          </Select>
          <Textarea className="sm:col-span-2" placeholder="Message" value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <Button className="mt-3" onClick={() => {
          if (!title.trim() || !body.trim()) return toast.error("Title and message are required");
          notify({ audience: aud, category: "General", title, body });
          setTitle(""); setBody(""); toast.success("Announcement sent");
        }}><Send /> Send</Button>
      </Panel>
    </>
  );
}

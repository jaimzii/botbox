import { BarChart3, Calendar, Grid2x2, Inbox, MessageSquare, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { icon: Inbox, label: "Inbox", live: true },
  { icon: MessageSquare, label: "Messages" },
  { icon: Calendar, label: "Calendar" },
  { icon: Users, label: "Contacts" },
  { icon: Grid2x2, label: "Apps" },
  { icon: BarChart3, label: "Stats" },
  { icon: Settings, label: "Settings" },
];

// Navigation placeholders in v1: only Inbox is live.
export function Rail() {
  return (
    <nav className="flex w-14 shrink-0 flex-col items-center gap-1 bg-slate-900 py-3">
      {ITEMS.map(({ icon: Icon, label, live }) => (
        <button key={label} title={live ? label : `${label} (soon)`} aria-label={label} aria-current={live ? "page" : undefined} disabled={!live}
          className={cn("flex h-10 w-10 items-center justify-center rounded-lg", live ? "bg-slate-700 text-white" : "cursor-not-allowed text-slate-500")}>
          <Icon className="h-5 w-5" />
        </button>
      ))}
      <div className="mt-auto flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-semibold text-white" title="the owner">J</div>
    </nav>
  );
}

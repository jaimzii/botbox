"use client";
import { Archive, Filter, Search } from "lucide-react";
import type { Message, Triage } from "@/lib/types";
import { TRIAGE_CLASSES } from "@/lib/triage";
import { cn } from "@/lib/utils";
import { Avatar, DomainTag, TriageBadge } from "./badges";
import { Selector, type SelectorOption } from "./selector";

const CHANNELS = [
  { id: "all", label: "All", live: false },
  { id: "email", label: "Email", live: true },
  { id: "sms", label: "SMS", live: false },
  { id: "slack", label: "Slack", live: false },
  { id: "whatsapp", label: "WhatsApp", live: false },
];

function group(messages: Message[]) {
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  const startYesterday = new Date(startToday); startYesterday.setDate(startYesterday.getDate() - 1);
  const buckets: Record<string, Message[]> = { Today: [], Yesterday: [], Earlier: [] };
  for (const m of messages) {
    const t = new Date(m.receivedAt);
    (t >= startToday ? buckets.Today : t >= startYesterday ? buckets.Yesterday : buckets.Earlier).push(m);
  }
  // Urgent rows surface first inside their day group; otherwise newest first.
  for (const k of Object.keys(buckets)) {
    buckets[k].sort((a, b) => Number(b.triage === "urgent") - Number(a.triage === "urgent") || +new Date(b.receivedAt) - +new Date(a.receivedAt));
  }
  return Object.entries(buckets).filter(([, v]) => v.length);
}

const timeLabel = (iso: string) => {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString([], { month: "short", day: "numeric" });
};

interface Props {
  selectorOptions: SelectorOption[]; selectorValue: string; onSelector: (v: string) => void;
  categories: string[]; category: string; onCategory: (c: string) => void;
  triage: Triage | ""; onTriage: (t: Triage | "") => void;
  search: string; onSearch: (s: string) => void;
  messages: Message[]; selectedId: string | null; onSelect: (id: string) => void;
  archivedCount: number; showArchived: boolean; onToggleArchived: () => void;
  loading: boolean;
}

export function InboxColumn(p: Props) {
  const q = p.search.trim().toLowerCase();
  const visible = q ? p.messages.filter((m) => [m.subject, m.senderName, m.senderAddress, m.snippet].some((s) => s.toLowerCase().includes(q))) : p.messages;
  return (
    <section className="flex w-[400px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <header className="flex items-center gap-1 px-4 pt-4">
        <h1 className="text-xl font-semibold">Inbox</h1>
        <Selector value={p.selectorValue} options={p.selectorOptions} onChange={p.onSelector} />
      </header>

      <div className="flex items-center gap-2 px-4 pt-3">
        <label className="flex flex-1 items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
          <Search className="h-4 w-4 text-slate-400" />
          <input value={p.search} onChange={(e) => p.onSearch(e.target.value)} placeholder="Search mail" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
        </label>
        <TriageFilter value={p.triage} onChange={p.onTriage} />
      </div>

      <div role="tablist" className="flex gap-0.5 px-3 pt-3">
        {CHANNELS.map((c) => (
          <button key={c.id} role="tab" aria-selected={c.id === "email"} disabled={!c.live}
            title={c.live ? undefined : "Coming soon"}
            className={cn("flex items-center gap-1 rounded-md px-1.5 py-1 text-[13px]", c.id === "email" ? "bg-slate-900 text-white" : "cursor-not-allowed text-slate-400")}>
            {c.label}
            {!c.live && <span className="rounded bg-slate-100 px-1 text-[8px] uppercase text-slate-400">soon</span>}
          </button>
        ))}
      </div>

      {p.categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {["", ...p.categories].map((c) => (
            <button key={c || "all"} onClick={() => p.onCategory(c)}
              className={cn("rounded-full border px-2.5 py-0.5 text-xs", p.category === c ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600 hover:bg-slate-50")}>
              {c || "All"}
            </button>
          ))}
        </div>
      )}

      <button onClick={p.onToggleArchived}
        className={cn("mx-4 mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-slate-50", p.showArchived ? "bg-slate-100 font-medium" : "text-slate-600")}>
        <span className="flex items-center gap-2"><Archive className="h-4 w-4" />Archived</span>
        <span className="text-xs text-slate-500">{p.archivedCount}</span>
      </button>

      <div className="mt-2 flex-1 overflow-y-auto pb-4">
        {p.loading && !visible.length && <p className="px-4 py-6 text-sm text-slate-400">Loading…</p>}
        {!p.loading && !visible.length && <p className="px-4 py-6 text-sm text-slate-400">No messages.</p>}
        {group(visible).map(([label, items]) => (
          <div key={label}>
            <h2 className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</h2>
            {items.map((m) => (
              <button key={m.id} onClick={() => p.onSelect(m.id)}
                className={cn("flex w-full gap-3 px-4 py-2.5 text-left hover:bg-slate-50", p.selectedId === m.id && "bg-indigo-50 hover:bg-indigo-50")}>
                <Avatar name={m.senderName} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {!m.read && <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500" aria-label="unread" />}
                    <span className={cn("truncate text-sm", m.read ? "text-slate-700" : "font-semibold text-slate-900")}>{m.senderName}</span>
                    <DomainTag domain={m.domain} />
                    <span className="ml-auto shrink-0 text-xs text-slate-400">{timeLabel(m.receivedAt)}</span>
                  </div>
                  <p className={cn("truncate text-sm", m.read ? "text-slate-500" : "text-slate-800")}>{m.subject}</p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <p className="min-w-0 flex-1 truncate text-xs text-slate-400">{m.snippet}</p>
                    <TriageBadge triage={m.triage} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function TriageFilter({ value, onChange }: { value: Triage | ""; onChange: (t: Triage | "") => void }) {
  return (
    <label className={cn("relative flex h-9 w-9 items-center justify-center rounded-lg", value ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500")} title="Filter by triage">
      <Filter className="h-4 w-4" />
      <select aria-label="Triage filter" value={value} onChange={(e) => onChange(e.target.value as Triage | "")} className="absolute inset-0 cursor-pointer opacity-0">
        <option value="">All triage</option>
        {TRIAGE_CLASSES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
      </select>
    </label>
  );
}

"use client";
import { Calendar, Download, FileText, Link as LinkIcon, Send } from "lucide-react";
import type { Message } from "@/lib/types";
import { formatSize } from "@/lib/utils";
import { Avatar, DomainTag, TriageBadge } from "./badges";

const CHIPS = ["Accept & thank", "Ask for the brief early", "Need more time"];

// Remote HTML mail renders in a script-less sandboxed iframe. Plain text renders as text.
function Body({ html }: { html: string }) {
  if (!/<[a-z][\s\S]*>/i.test(html)) return <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{html}</p>;
  const doc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'"><base target="_blank"><body style="font:14px/1.5 system-ui;margin:0;color:#1e293b">${html}`;
  return <iframe sandbox="" srcDoc={doc} title="Message body" className="h-72 w-full rounded border border-slate-100" />;
}

export function ThreadPanel({ thread, selected }: { thread: Message[]; selected: Message | null }) {
  if (!selected) {
    return <section className="flex flex-1 items-center justify-center text-sm text-slate-400">Select a message to read it.</section>;
  }
  const first = thread.find((m) => m.summary || m.alsoOn) ?? selected;
  const invite = thread.map((m) => m.invite).find(Boolean);
  const last = thread[thread.length - 1] ?? selected;
  return (
    <section className="flex min-w-0 flex-1 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <h2 className="truncate text-lg font-semibold">{selected.subject || "(no subject)"}</h2>
        {first.alsoOn && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">Also on {first.alsoOn}</span>}
        <span className="ml-auto flex shrink-0 items-center gap-2"><DomainTag domain={selected.domain} /><TriageBadge triage={selected.triage} /></span>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
        {first.summary && <p className="rounded-lg bg-indigo-50 px-4 py-2.5 text-sm text-indigo-900">{first.summary}</p>}

        {thread.map((m) => (
          <article key={m.id} className="flex gap-3">
            <Avatar name={m.senderName} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold">{m.senderName}</span>
                <span className="truncate text-xs text-slate-400">{m.senderAddress}</span>
                <time className="ml-auto shrink-0 text-xs text-slate-400">{new Date(m.receivedAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time>
              </div>
              <div className="mt-2"><Body html={m.body} /></div>
              {m.attachments.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {m.attachments.map((a) => (
                    <li key={a.name} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                      <FileText className="h-4 w-4 text-slate-400" />
                      <span>{a.name}</span>
                      <span className="text-xs text-slate-400">{formatSize(a.size)}</span>
                      {a.url
                        ? <a href={a.url} download aria-label={`Download ${a.name}`}><Download className="h-4 w-4 text-slate-500" /></a>
                        : <Download className="h-4 w-4 text-slate-300" aria-label="Download not available in v1" />}
                    </li>
                  ))}
                </ul>
              )}
              {m.reactions && m.reactions.length > 0 && (
                <div className="mt-2 flex gap-1.5">
                  {m.reactions.map((r) => <span key={r.emoji} className="rounded-full border border-slate-200 px-2 py-0.5 text-xs">{r.emoji} {r.count}</span>)}
                </div>
              )}
            </div>
          </article>
        ))}

        {invite && (
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                <Calendar className="h-4 w-4" />
                <span className="text-[10px] font-semibold">{new Date(invite.start).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{invite.title}</p>
                <p className="text-sm text-slate-500">
                  {new Date(invite.start).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })} – {new Date(invite.end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </p>
                {invite.link && <p className="mt-1 flex items-center gap-1 truncate text-sm text-indigo-600"><LinkIcon className="h-3.5 w-3.5" />{invite.link}</p>}
              </div>
            </div>
            {/* Display only in v1: no calendar action code path exists. */}
            <div className="mt-3 flex gap-2">
              {["Accept", "Maybe", "Decline"].map((l) => (
                <button key={l} type="button" disabled title="Display only in v1" className="cursor-not-allowed rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-500">{l}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reply area: display only in v1. Drafting and sending are not wired. */}
      <footer className="border-t border-slate-200 px-6 py-4">
        <p className="text-xs font-medium text-slate-500">Draft a reply</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CHIPS.map((c) => <button key={c} type="button" disabled className="cursor-not-allowed rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-500">{c}</button>)}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
          <span className="shrink-0 text-xs text-slate-400">To: {last.senderName}</span>
          <input disabled placeholder="Replies are not available in v1" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
          <button type="button" disabled aria-label="Send (not available in v1)" className="cursor-not-allowed rounded-md bg-slate-200 p-1.5 text-slate-400"><Send className="h-4 w-4" /></button>
        </div>
      </footer>
    </section>
  );
}

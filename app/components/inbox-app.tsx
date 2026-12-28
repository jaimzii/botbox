"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Account, Message, Triage } from "@/lib/types";
import { CATEGORIES } from "@/lib/categories";
import { DOMAIN_LABEL } from "@/lib/accounts";
import { InboxColumn } from "./inbox-column";
import { Rail } from "./rail";
import type { SelectorOption } from "./selector";
import { ThreadPanel } from "./thread-panel";

const STALE_MS = 10 * 60 * 1000;

export function InboxApp() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [mock, setMock] = useState(false);
  const [domain, setDomain] = useState("all"); // selector value: "all" or an account id
  const [category, setCategory] = useState("");
  const [triage, setTriage] = useState<Triage | "">("");
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [archivedCount, setArchivedCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ message: Message; thread: Message[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);

  // The selector mode is data, so it can switch to Persona or Category later.
  const options: SelectorOption[] = useMemo(
    () => [{ value: "all", label: "All domains" }, ...accounts.map((a) => ({ value: a.id, label: DOMAIN_LABEL[a.domain] }))],
    [accounts],
  );
  const categories = domain === "all" ? [] : CATEGORIES[accounts.find((a) => a.id === domain)?.domain ?? "work"];

  const loadAccounts = useCallback(async () => {
    const r = await fetch("/api/accounts");
    const j = await r.json();
    if (!r.ok) throw new Error(j.error ?? "Could not load accounts");
    setAccounts(j.accounts);
    setMock(j.mock);
    return j.accounts as Account[];
  }, []);

  const loadMessages = useCallback(async () => {
    const sp = new URLSearchParams({ folder: "inbox" });
    if (category) sp.set("category", category);
    if (triage) sp.set("triage", triage);
    if (showArchived) sp.set("archived", "true");
    const r = await fetch(`/api/accounts/${domain}/messages?${sp}`);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error ?? "Could not load messages");
    setMessages(j.messages);
    setArchivedCount(j.archivedCount);
  }, [domain, category, triage, showArchived]);

  const sync = useCallback(async () => {
    setSyncing(true);
    try {
      const r = await fetch("/api/sync", { method: "POST" });
      const j = await r.json();
      if (!j.ok) {
        const failed = (j.results ?? []).filter((x: { error?: string }) => x.error).map((x: { accountId: string; error: string }) => `${x.accountId}: ${x.error}`);
        setError(`Sync failed, showing older mail. ${failed.join(" | ") || j.error || ""}`);
      } else setError("");
      await loadAccounts();
      await loadMessages();
    } catch (e) {
      setError(`Sync failed, showing older mail. ${e instanceof Error ? e.message : ""}`);
    } finally { setSyncing(false); }
  }, [loadAccounts, loadMessages]);

  // On open: load, then sync if the oldest last-sync is missing or more than 10 minutes old.
  useEffect(() => {
    (async () => {
      try {
        const accts = await loadAccounts();
        const stale = accts.some((a) => !a.lastSyncedAt || Date.now() - +new Date(a.lastSyncedAt) > STALE_MS);
        if (stale && !mock) void sync();
      } catch (e) { setError(e instanceof Error ? e.message : "Load failed"); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLoading(true);
    loadMessages().then(() => setError((e) => (e.startsWith("Sync failed") ? e : ""))).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [loadMessages]);

  useEffect(() => {
    if (!selectedId) { setThread(null); return; }
    fetch(`/api/messages/${selectedId}`).then((r) => r.json()).then((j) => setThread(j.message ? j : null)).catch(() => setThread(null));
  }, [selectedId]);

  const oldest = accounts.map((a) => a.lastSyncedAt).filter(Boolean).sort()[0];
  const synced = oldest ? new Date(oldest).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "never";

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-1.5 text-xs text-slate-500">
        <span>Last synced: {mock ? "mock data" : synced}</span>
        {syncing && <span>Syncing…</span>}
        {!mock && !syncing && <button onClick={sync} className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-50">Sync now</button>}
        {mock && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">Mock mode</span>}
        {error && <span role="alert" className="ml-auto truncate text-red-600">{error}</span>}
      </div>
      <div className="flex min-h-0 flex-1">
        <Rail />
        <InboxColumn
          selectorOptions={options} selectorValue={domain}
          onSelector={(v) => { setDomain(v); setCategory(""); setSelectedId(null); }}
          categories={categories} category={category} onCategory={setCategory}
          triage={triage} onTriage={setTriage} search={search} onSearch={setSearch}
          messages={messages} selectedId={selectedId} onSelect={setSelectedId}
          archivedCount={archivedCount} showArchived={showArchived} onToggleArchived={() => setShowArchived((v) => !v)}
          loading={loading}
        />
        <ThreadPanel thread={thread?.thread ?? []} selected={thread?.message ?? null} />
      </div>
    </div>
  );
}

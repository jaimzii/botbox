// Data access. Mock mode serves sample data; otherwise reads Supabase. Routes never talk to Zoho.
import type { Account, Message } from "./types";
import { ACCOUNT_CONFIG, isMock } from "./accounts";
import { MOCK_MESSAGES } from "./mock";
import { db } from "./supabase";
import { normalizeSubject } from "./utils";

export interface MessageFilter {
  accountId: string; // account id or "all"
  folder?: string;
  category?: string;
  triage?: string;
  archived?: boolean;
  limit?: number;
}

const publicAccount = ({ envPrefix: _p, ...a }: (typeof ACCOUNT_CONFIG)[number], lastSyncedAt: string | null): Account => ({ ...a, lastSyncedAt });

export async function listAccounts(): Promise<Account[]> {
  if (isMock()) return ACCOUNT_CONFIG.map((a) => publicAccount(a, new Date().toISOString()));
  const { data, error } = await db().from("accounts").select("id,last_synced_at");
  if (error) throw new Error(error.message);
  const synced = new Map((data ?? []).map((r) => [r.id as string, r.last_synced_at as string | null]));
  return ACCOUNT_CONFIG.map((a) => publicAccount(a, synced.get(a.id) ?? null));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fromRow = (r: any): Message => ({
  id: r.id, accountId: r.account_id, domain: r.domain, category: r.category, triage: r.triage,
  senderName: r.sender_name, senderAddress: r.sender_address, subject: r.subject, snippet: r.snippet,
  body: r.body, receivedAt: r.received_at, folder: r.folder, read: r.read, archived: r.archived,
  attachments: r.attachments ?? [],
});

export async function listMessages(f: MessageFilter): Promise<Message[]> {
  const limit = Math.min(f.limit ?? 100, 200);
  const archived = f.archived ?? false;
  if (isMock()) {
    return MOCK_MESSAGES.filter((x) =>
      (f.accountId === "all" || x.accountId === f.accountId) && x.folder === (f.folder ?? "inbox") &&
      x.archived === archived && (!f.category || x.category === f.category) && (!f.triage || x.triage === f.triage),
    ).sort((a, b) => +new Date(b.receivedAt) - +new Date(a.receivedAt)).slice(0, limit);
  }
  let q = db().from("messages").select("*").eq("folder", f.folder ?? "inbox").eq("archived", archived);
  if (f.accountId !== "all") q = q.eq("account_id", f.accountId);
  if (f.category) q = q.eq("category", f.category);
  if (f.triage) q = q.eq("triage", f.triage);
  const { data, error } = await q.order("received_at", { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map(fromRow);
}

export async function countArchived(accountId: string): Promise<number> {
  if (isMock()) return MOCK_MESSAGES.filter((x) => x.archived && (accountId === "all" || x.accountId === accountId)).length;
  let q = db().from("messages").select("id", { count: "exact", head: true }).eq("archived", true);
  if (accountId !== "all") q = q.eq("account_id", accountId);
  const { count, error } = await q;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function getMessage(id: string): Promise<{ message: Message; thread: Message[] } | null> {
  if (isMock()) {
    const message = MOCK_MESSAGES.find((x) => x.id === id);
    if (!message) return null;
    return { message, thread: threadOf(message, MOCK_MESSAGES) };
  }
  const { data, error } = await db().from("messages").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const message = fromRow(data);
  const { data: sibs } = await db().from("messages").select("*").eq("account_id", message.accountId).ilike("subject", `%${normalizeSubject(message.subject).replace(/[%_]/g, "")}%`).order("received_at");
  return { message, thread: threadOf(message, (sibs ?? []).map(fromRow)) };
}

// A thread is the messages in the same account sharing a normalized subject, oldest first.
function threadOf(message: Message, pool: Message[]): Message[] {
  const key = normalizeSubject(message.subject);
  const t = pool.filter((x) => x.accountId === message.accountId && normalizeSubject(x.subject) === key);
  return (t.length ? t : [message]).sort((a, b) => +new Date(a.receivedAt) - +new Date(b.receivedAt));
}

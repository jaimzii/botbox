// One-way Zoho -> Supabase sync. Never writes to Zoho. A failure leaves existing rows untouched.
import { ACCOUNT_CONFIG, isMock } from "./accounts";
import { categorize } from "./categories";
import { classify } from "./triage";
import { db } from "./supabase";
import { getAttachments, getContent, listInbox } from "./zoho";

export interface SyncResult { accountId: string; fetched: number; inserted: number; error?: string }

function parseSender(item: { sender?: string; fromAddress?: string }) {
  const address = (item.fromAddress ?? "").trim();
  const name = (item.sender ?? "").replace(/^"|"$/g, "").trim() || address;
  return { name, address };
}

export async function runSync(): Promise<{ ok: boolean; results: SyncResult[] }> {
  if (isMock()) return { ok: true, results: [] };
  const results: SyncResult[] = [];
  for (const acct of ACCOUNT_CONFIG) {
    try {
      const items = await listInbox(acct, 30);
      const { data: existing, error: exErr } = await db().from("messages").select("id,zoho_message_id").eq("account_id", acct.id).in("zoho_message_id", items.map((i) => i.messageId));
      if (exErr) throw new Error(exErr.message);
      const known = new Set((existing ?? []).map((r) => r.zoho_message_id as string));

      await db().from("accounts").upsert({
        id: acct.id, domain: acct.domain, primary_email: acct.primaryEmail, aliases: acct.aliases, zoho_account_id: acct.zohoAccountId,
      });

      // Only new messages are inserted, so read/archived/category/triage already in the DB are never overwritten.
      const rows = [];
      for (const it of items.filter((i) => !known.has(i.messageId))) {
        const s = parseSender(it);
        const body = await getContent(acct, it.folderId, it.messageId).catch(() => "");
        const attachments = it.hasAttachment === "1" ? await getAttachments(acct, it.folderId, it.messageId).catch(() => []) : [];
        const category = categorize(acct.domain, s.address);
        const subject = it.subject ?? "";
        const snippet = it.summary ?? "";
        rows.push({
          account_id: acct.id, zoho_message_id: it.messageId, folder: "inbox", sender_name: s.name, sender_address: s.address,
          subject, snippet, body, received_at: new Date(Number(it.receivedTime) || Date.now()).toISOString(), domain: acct.domain,
          category, triage: classify(s.address, subject, snippet, category), read: it.status === "1", archived: false, attachments, raw: it,
        });
      }
      if (rows.length) {
        const { error } = await db().from("messages").insert(rows);
        if (error) throw new Error(error.message);
      }
      await db().from("accounts").update({ last_synced_at: new Date().toISOString() }).eq("id", acct.id);
      results.push({ accountId: acct.id, fetched: items.length, inserted: rows.length });
    } catch (e) {
      results.push({ accountId: acct.id, fetched: 0, inserted: 0, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return { ok: results.every((r) => !r.error), results };
}

// Read-only Zoho Mail client. Server-side only. Every mailbox call here is a GET.
// The only POST is the OAuth refresh-token exchange. There is no send/delete/move/flag code.
import { ACCOUNT_CONFIG } from "./accounts";

type AccountCfg = (typeof ACCOUNT_CONFIG)[number];

const API = "https://mail.zoho.com/api";
const AUTH = "https://accounts.zoho.com/oauth/v2/token"; // US data center
const tokens = new Map<string, { token: string; exp: number }>();

export function credsFor(acct: AccountCfg) {
  const p = acct.envPrefix;
  const clientId = process.env[`${p}CLIENT_ID`];
  const clientSecret = process.env[`${p}CLIENT_SECRET`];
  const refreshToken = process.env[`${p}REFRESH_TOKEN`];
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(`Missing Zoho credentials for ${acct.primaryEmail}: set ${p}CLIENT_ID, ${p}CLIENT_SECRET, ${p}REFRESH_TOKEN.`);
  }
  return { clientId, clientSecret, refreshToken };
}

async function accessToken(acct: AccountCfg): Promise<string> {
  const cached = tokens.get(acct.id);
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const c = credsFor(acct);
  const res = await fetch(AUTH, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: c.refreshToken, client_id: c.clientId, client_secret: c.clientSecret, grant_type: "refresh_token" }),
  });
  const json = (await res.json()) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !json.access_token) throw new Error(`Zoho token refresh failed for ${acct.primaryEmail}: ${json.error ?? res.status}`);
  tokens.set(acct.id, { token: json.access_token, exp: Date.now() + (json.expires_in ?? 3600) * 1000 });
  return json.access_token;
}

async function zohoGet<T>(acct: AccountCfg, path: string): Promise<T> {
  const token = await accessToken(acct);
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Zoho-oauthtoken ${token}`, Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`Zoho GET ${path.split("?")[0]} failed: ${res.status}`);
  return ((await res.json()) as { data: T }).data;
}

export interface ZohoListItem {
  messageId: string;
  folderId: string;
  subject?: string;
  sender?: string;
  fromAddress?: string;
  summary?: string;
  receivedTime?: string;
  status?: string; // "1" read, "0" unread
  hasAttachment?: string;
}

export const listInbox = (a: AccountCfg, limit = 30) =>
  zohoGet<ZohoListItem[]>(a, `/accounts/${a.zohoAccountId}/messages/view?folderId=${a.inboxFolderId}&limit=${limit}&sortBy=date&sortorder=false`);

export async function getContent(a: AccountCfg, folderId: string, messageId: string): Promise<string> {
  const d = await zohoGet<{ content?: string }>(a, `/accounts/${a.zohoAccountId}/folders/${folderId}/messages/${messageId}/content`);
  return d.content ?? "";
}

export async function getAttachments(a: AccountCfg, folderId: string, messageId: string) {
  const d = await zohoGet<{ attachments?: { attachmentName: string; attachmentSize: number | string }[] }>(
    a, `/accounts/${a.zohoAccountId}/folders/${folderId}/messages/${messageId}/attachmentinfo`);
  return (d.attachments ?? []).map((x) => ({ name: x.attachmentName, size: Number(x.attachmentSize) || 0, url: null as string | null }));
}

export type Domain = "work" | "personal";
export type Triage = "urgent" | "needs-reply" | "fyi" | "noise";

export interface Attachment {
  name: string;
  size: number;
  url: string | null;
}

export interface Invite {
  title: string;
  start: string;
  end: string;
  link?: string;
}

export interface Message {
  id: string;
  accountId: string;
  domain: Domain;
  category: string | null;
  triage: Triage;
  senderName: string;
  senderAddress: string;
  subject: string;
  snippet: string;
  body: string;
  receivedAt: string;
  folder: string;
  read: boolean;
  archived: boolean;
  attachments: Attachment[];
  // Display extras. Populated by mock data only in v1; sync does not fill them.
  invite?: Invite | null;
  summary?: string | null;
  alsoOn?: string | null;
  reactions?: { emoji: string; count: number }[];
}

export interface Account {
  id: string;
  domain: Domain;
  primaryEmail: string;
  aliases: string[];
  zohoAccountId: string;
  inboxFolderId: string;
  lastSyncedAt: string | null;
}

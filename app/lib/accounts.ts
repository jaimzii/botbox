import type { Account, Domain } from "./types";

// Account config. Addresses and Zoho IDs come from env; the defaults are placeholders.
// envPrefix picks the credential env vars: each domain has its own Zoho OAuth client.
export const ACCOUNT_CONFIG: (Omit<Account, "lastSyncedAt"> & { envPrefix: string })[] = (
  [
    { id: "work", envPrefix: "ZOHO_WORK_" },
    { id: "personal", envPrefix: "ZOHO_PERSONAL_" },
  ] as const
).map(({ id, envPrefix }) => ({
  id,
  domain: id,
  primaryEmail: process.env[`${envPrefix}EMAIL`] || `me@${id}.example.com`,
  aliases: [],
  zohoAccountId: process.env[`${envPrefix}ACCOUNT_ID`] || "",
  inboxFolderId: process.env[`${envPrefix}INBOX_FOLDER_ID`] || "",
  envPrefix,
}));

export const DOMAIN_LABEL: Record<Domain, string> = {
  work: "Work",
  personal: "Personal",
};

export const isMock = () => process.env.BOTBOX_MOCK === "true";

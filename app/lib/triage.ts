import type { Triage } from "./types";

// Triage classes from workflows/triage.md. v1 assigns them by rule at sync time, not by a model.
export const TRIAGE_CLASSES: { id: Triage; label: string }[] = [
  { id: "urgent", label: "Urgent" },
  { id: "needs-reply", label: "Needs reply" },
  { id: "fyi", label: "FYI" },
  { id: "noise", label: "Noise" },
];

// rules/urgent-senders.md is still a TODO. Add addresses or domains here once it is filled in.
export const URGENT_SENDERS: string[] = [];

const NOISE_PREFIXES = ["noreply@", "no-reply@", "newsletter@", "notifications@", "notification@", "mailer-daemon@", "marketing@", "news@", "updates@"];
const REPLY_HINTS = /\?|\bplease (reply|confirm|let me know)\b|\brsvp\b|\bcan you\b|\bcould you\b|\bwould you\b|\baction required\b/i;

export function classify(senderAddress: string, subject: string, snippet: string, category: string | null): Triage {
  const addr = senderAddress.toLowerCase();
  const host = addr.split("@")[1] ?? "";
  if (URGENT_SENDERS.some((s) => addr === s || host === s || host.endsWith("." + s))) return "urgent";
  if (NOISE_PREFIXES.some((p) => addr.startsWith(p))) return "noise";
  if (category === "Socials" || category === "Alerts") return "noise";
  if (REPLY_HINTS.test(subject) || REPLY_HINTS.test(snippet)) return "needs-reply";
  return "fyi";
}

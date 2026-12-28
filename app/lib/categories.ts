import type { Domain } from "./types";

// Category rules. Edit this file only; components never hardcode categories.
// First matching rule wins. Match by full sender address, address prefix ("support@"),
// or sender domain (matches subdomains too). These are starter rules: adjust to your real senders.
export interface CategoryRule {
  category: string;
  addresses?: string[];
  prefixes?: string[];
  domains?: string[];
}

export const CATEGORIES: Record<Domain, string[]> = {
  work: ["Funding", "Support", "Socials", "Networking", "Incubator/Accelerator"],
  personal: ["Socials", "Job Hunt", "Home", "Alerts"],
};

export const CATEGORY_RULES: Record<Domain, CategoryRule[]> = {
  work: [
    { category: "Incubator/Accelerator", domains: ["ycombinator.com", "techstars.com", "500.co", "plugandplaytechcenter.com"] },
    { category: "Funding", domains: ["wefunder.com", "republic.com", "angel.co", "mercury.com", "carta.com"] },
    { category: "Support", prefixes: ["support@", "help@", "helpdesk@"], domains: ["zendesk.com", "intercom.io"] },
    { category: "Networking", domains: ["lu.ma", "luma.com", "eventbrite.com", "meetup.com"] },
    { category: "Socials", domains: ["linkedin.com", "x.com", "twitter.com", "facebookmail.com", "instagram.com"] },
  ],
  personal: [
    { category: "Job Hunt", domains: ["indeed.com", "greenhouse.io", "lever.co", "ashbyhq.com", "glassdoor.com", "wellfound.com"], addresses: ["jobs-noreply@linkedin.com", "jobalerts-noreply@linkedin.com"] },
    { category: "Socials", domains: ["linkedin.com", "x.com", "twitter.com", "facebookmail.com", "instagram.com"] },
    { category: "Home", domains: ["zillow.com", "redfin.com", "comcast.com", "xfinity.com"] },
    { category: "Alerts", prefixes: ["alerts@", "security@", "no-reply@accounts."], domains: ["github.com"] },
  ],
};

export function categorize(domain: Domain, senderAddress: string): string | null {
  const addr = senderAddress.toLowerCase().trim();
  const host = addr.split("@")[1] ?? "";
  for (const rule of CATEGORY_RULES[domain]) {
    if (rule.addresses?.includes(addr)) return rule.category;
    if (rule.prefixes?.some((p) => addr.startsWith(p))) return rule.category;
    if (rule.domains?.some((d) => host === d || host.endsWith("." + d))) return rule.category;
  }
  return null;
}

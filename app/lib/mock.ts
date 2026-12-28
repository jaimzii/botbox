import type { Message, Domain, Triage } from "./types";
import { categorize } from "./categories";

const now = Date.now();
const ago = (mins: number) => new Date(now - mins * 60_000).toISOString();
const inHours = (h: number) => new Date(now + h * 3_600_000).toISOString();

function m(
  n: number, domain: Domain, name: string, addr: string, subject: string, body: string, minsAgo: number, triage: Triage,
  extra: Partial<Message> = {},
): Message {
  return {
    id: `mock-${n}`, accountId: domain, domain, category: categorize(domain, addr), triage,
    senderName: name, senderAddress: addr, subject, snippet: body.replace(/\s+/g, " ").slice(0, 110), body,
    receivedAt: ago(minsAgo), folder: "inbox", read: false, archived: false, attachments: [], ...extra,
  };
}

export const MOCK_MESSAGES: Message[] = [
  m(1, "work", "Priya Raman", "priya@northbeam.vc", "Confirmed: Thursday 2pm, intro call",
    "Hi the owner,\n\nConfirming Thursday at 2pm PT. I attached the agenda. Could you send the product brief early so the partners can read it before we talk?\n\nBest,\nPriya",
    35, "urgent", {
      attachments: [{ name: "Intro-call-agenda.pdf", size: 184_320, url: null }],
      summary: "Thursday 2pm PT intro call confirmed; agenda attached; Priya asks for the brief early.",
      alsoOn: "WhatsApp",
      invite: { title: "Acme x Northbeam intro call", start: inHours(60), end: inHours(60.5), link: "https://meet.example.com/northbeam-intro" },
      reactions: [{ emoji: "👍", count: 1 }],
    }),
  m(2, "work", "Wefunder", "updates@wefunder.com", "Your campaign page is live", "Your campaign draft was approved and the page is live. Share it with your network to start collecting reservations.", 140, "noise"),
  m(3, "work", "Dana at Support", "support@example.com", "Pilot user can't connect Zoho", "A pilot user reports the Zoho connection fails at the consent step. Can you take a look today? Screenshot attached.", 260, "needs-reply", {
    attachments: [{ name: "consent-error.png", size: 412_000, url: null }],
  }),
  m(4, "work", "Luma", "hello@lu.ma", "SF founders mixer, Tuesday", "You're invited: founders mixer in SF on Tuesday evening. 40 spots left.", 1700, "fyi", { read: true }),
  m(5, "work", "Techstars", "programs@techstars.com", "Application window opens next week", "Our next accelerator application window opens Monday. Here is what to prepare.", 1900, "fyi"),
  m(6, "work", "Marcus Lee", "marcus@angelgroup.co", "Re: seed round follow-up", "Thanks for the deck. Two questions on retention and the pilot numbers. Could you reply when you have a moment?", 4300, "needs-reply", { read: true }),
  m(7, "personal", "Greenhouse", "no-reply@greenhouse.io", "Interview scheduled: Staff Engineer", "Your interview with Acme has been scheduled for Friday at 10am.", 55, "urgent", {
    invite: { title: "Acme: Staff Engineer interview", start: inHours(80), end: inHours(81), link: "https://meet.example.com/acme-interview" },
  }),
  m(8, "personal", "Indeed", "alert@indeed.com", "12 new jobs for Staff Engineer", "New jobs matching your search are waiting.", 200, "noise"),
  m(9, "personal", "Zillow", "alerts@zillow.com", "Price drop on a saved home", "A home you saved dropped in price by $15,000.", 380, "fyi"),
  m(10, "personal", "GitHub", "noreply@github.com", "[botbox] security alert", "A dependency has a new advisory. Review it in the Security tab.", 1500, "noise", { read: true }),
  m(11, "personal", "LinkedIn", "notifications@linkedin.com", "You appeared in 9 searches this week", "See who is looking at your profile.", 1600, "noise"),
  m(12, "personal", "Sam Rivera", "sam@example.com", "Dinner Sunday?", "Are we still on for Sunday dinner? Let me know what time works.", 5000, "needs-reply", { read: true }),
];

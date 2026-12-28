# Triage workflow

Runs when new mail lands in botbox or is read from Zoho.

## Steps

1. **Read** the message (subject, sender, body, attachments noted, not opened unless needed).
2. **Classify** into one of:
   - `urgent` — needs the owner today (see `rules/urgent-senders.md`).
   - `needs-reply` — a reply is warranted; draft it, do not send.
   - `fyi` — worth knowing, no action. Goes in the daily digest.
   - `noise` — newsletters, promos, notifications. Digest one-liner or skip.
3. **Act per class**: urgent → surface immediately; needs-reply → draft + queue for approval; fyi/noise → digest.
4. **Never** delete, unsubscribe, or send without the owner's explicit approval for that action.

## Drafting rules

- Drafts in the owner's voice: plain, specific, short. No AI slop, no em dashes.
- A draft quotes the exact ask it answers and names what is still unknown.
- One bump at day 3 for unanswered outbound, then move on.

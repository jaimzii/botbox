# Botbox

> **What this is:** An agent-managed email system built around approval before anything is sent · **Created:** 2026-12-28 · **Status:** private portfolio extract

This is a copy prepared for a portfolio. It is disconnected from live systems and ships with blank or placeholder config.

## Problem

An agent that can read your mail is useful. One that can send as you without asking is a risk.

## Architecture

The rules come first (`rules/approval-gates.md`): nothing sends without approval for that specific send, nothing is deleted, unsubscribes need approval, and reversible actions wait for defined classification rules.

- `workflows/`: triage and daily digest
- `rules/`: approval gates and urgent senders
- `app/`: a Next.js inbox. Zoho Mail API to Supabase, one-way sync, rule-based triage and categories, single-user passphrase gate, row-level security on with server-side access only

The app is read-only by construction: the only POST it makes to Zoho is the OAuth token exchange. There is no send, delete, move or flag code.

## What it proves

Scoping an agent's permissions before building it: read-only first, originals stay canonical, and sending is a separate grant.

## What it does not claim

- **There is no send feature and no approval workflow in code.** The send gate is a written rule, and the current app cannot send at all.
- Triage is rule-based, not model-based.
- Single user. Not a multi-tenant product.

## Status

v1 read-only inbox. Drafting and sending are not built.

## Run locally

```bash
cd app
npm install
cp .env.example .env.local   # BOTBOX_MOCK=true serves sample mail
npm run dev
```

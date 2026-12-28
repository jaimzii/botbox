-- Botbox v1: two tables. Zoho is canonical; this is a one-way cache plus app state.
create table if not exists accounts (
  id text primary key,                 -- 'work' | 'personal'
  domain text not null,
  primary_email text not null,
  aliases text[] not null default '{}',
  zoho_account_id text not null,
  last_synced_at timestamptz
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  account_id text not null references accounts(id),
  zoho_message_id text not null,
  folder text not null default 'inbox',
  sender_name text not null default '',
  sender_address text not null default '',
  subject text not null default '',
  snippet text not null default '',
  body text not null default '',
  received_at timestamptz not null,
  domain text not null,
  category text,
  triage text not null default 'fyi' check (triage in ('urgent','needs-reply','fyi','noise')),
  read boolean not null default false,
  archived boolean not null default false,
  attachments jsonb not null default '[]',
  raw jsonb,
  unique (account_id, zoho_message_id)
);

create index if not exists messages_account_received_idx on messages (account_id, received_at desc);

-- Server-side access only (service role). Block anon/authenticated access.
alter table accounts enable row level security;
alter table messages enable row level security;

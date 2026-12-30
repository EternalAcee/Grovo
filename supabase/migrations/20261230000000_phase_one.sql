create table public.spaces (
  owner_email text primary key check (owner_email = lower(trim(owner_email))),
  owner_name text not null,
  space_name text not null
);

create table public.children (
  email text primary key check (email = lower(trim(email))),
  owner_email text not null references public.spaces(owner_email) on delete cascade,
  display_name text not null,
  practice_balance_cents integer not null check (practice_balance_cents >= 0),
  savings_label text not null,
  savings_cents integer not null check (savings_cents >= 0),
  savings_target_cents integer not null check (savings_target_cents > 0),
  unique (owner_email, email)
);

create table public.keys (
  child_email text primary key,
  owner_email text not null,
  per_trade_cents integer not null check (per_trade_cents > 0),
  monthly_cents integer not null check (monthly_cents >= per_trade_cents),
  spent_cents integer not null default 0 check (spent_cents >= 0),
  allowed_assets text[] not null default '{}',
  foreign key (owner_email, child_email) references public.children(owner_email, email) on delete cascade
);

create table public.transactions (
  id text primary key,
  owner_email text not null,
  child_email text not null,
  label text not null,
  kind text not null check (kind in ('purchase', 'credit')),
  amount_cents integer not null check (amount_cents > 0),
  occurred_at timestamptz not null,
  foreign key (owner_email, child_email) references public.children(owner_email, email) on delete cascade
);

create table public.requests (
  id text primary key,
  owner_email text not null,
  child_email text not null,
  asset_name text not null,
  amount_cents integer not null check (amount_cents > 0),
  reason text not null,
  status text not null check (status in ('pending', 'approved', 'declined')),
  requested_at timestamptz not null,
  foreign key (owner_email, child_email) references public.children(owner_email, email) on delete cascade
);

create index transactions_family_activity on public.transactions (owner_email, child_email, occurred_at desc);
create index requests_family_activity on public.requests (owner_email, child_email, requested_at desc);

alter table public.spaces enable row level security;
alter table public.children enable row level security;
alter table public.keys enable row level security;
alter table public.transactions enable row level security;
alter table public.requests enable row level security;

revoke all on public.spaces, public.children, public.keys, public.transactions, public.requests from anon, authenticated;
grant select on public.spaces, public.children, public.keys, public.transactions, public.requests to service_role;

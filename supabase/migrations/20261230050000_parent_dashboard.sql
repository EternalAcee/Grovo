begin;
create table public.parent_dashboards (
  owner_key text primary key,
  settings jsonb not null check (jsonb_typeof(settings) = 'object'),
  balance_cents bigint not null check (balance_cents between 0 and 9007199254740991),
  revision integer not null default 1,
  activity jsonb not null default '[]'::jsonb check (jsonb_typeof(activity) = 'array')
);
alter table public.parent_dashboards enable row level security;
revoke all on public.parent_dashboards from public, anon, authenticated;
grant select, insert, update on public.parent_dashboards to service_role;
commit;

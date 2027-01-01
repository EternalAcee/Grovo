begin;

alter table public.parent_dashboards
  add column kid_profile jsonb
  check (kid_profile is null or jsonb_typeof(kid_profile) = 'object');

create unique index parent_dashboards_child_email_idx
  on public.parent_dashboards ((settings->>'email'));

commit;

begin;

alter table public.keys drop constraint keys_owner_email_child_email_fkey;
alter table public.transactions drop constraint transactions_owner_email_child_email_fkey;
alter table public.requests drop constraint requests_owner_email_child_email_fkey;

alter table public.children
  drop constraint children_pkey,
  drop constraint children_owner_email_email_key,
  add primary key (owner_email, email),
  add column id uuid not null default gen_random_uuid() unique,
  add column age smallint check (age between 1 and 17);

alter table public.keys
  drop constraint keys_pkey,
  add primary key (owner_email, child_email),
  add column rules_text text not null default '' check (char_length(rules_text) <= 500),
  add foreign key (owner_email, child_email) references public.children(owner_email, email) on delete cascade;

alter table public.transactions add foreign key (owner_email, child_email)
  references public.children(owner_email, email) on delete cascade;

alter table public.requests add foreign key (owner_email, child_email)
  references public.children(owner_email, email) on delete cascade;

update public.children set age = 12
where owner_email = 'james@example.test' and email = 'eren@example.test' and age is null;

update public.keys set rules_text = 'Use practice money for the listed investments. Ask James before going over a limit.'
where owner_email = 'james@example.test' and child_email = 'eren@example.test' and rules_text = '';

create function public.create_demo_child(
  demo_session uuid,
  child_name text,
  child_email text,
  child_age smallint
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  demo_owner text := 'james+' || demo_session::text || '@example.test';
  created_id uuid;
begin
  if demo_session is null or child_name is null or char_length(btrim(child_name)) not between 1 and 80
    or child_email is null or char_length(child_email) > 254 or child_email != lower(btrim(child_email))
    or child_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or child_email in ('eren@example.test', 'james@example.test')
    or child_age is null or child_age not between 1 and 17 then
    raise exception 'Invalid child details' using errcode = '22023';
  end if;

  insert into public.spaces (owner_email, owner_name, space_name)
  select demo_owner, owner_name, space_name from public.spaces where owner_email = 'james@example.test'
  on conflict (owner_email) do nothing;

  insert into public.children (
    owner_email, email, display_name, age, practice_balance_cents,
    savings_label, savings_cents, savings_target_cents
  ) values (
    demo_owner, child_email, btrim(child_name), child_age, 0,
    'First savings goal', 0, 5000
  ) returning id into created_id;

  return created_id;
end;
$$;

create function public.set_demo_key(
  demo_session uuid,
  child_space uuid,
  assets text[],
  max_trade integer,
  total_budget integer,
  rules text
) returns void
language plpgsql
set search_path = ''
as $$
declare
  demo_owner text := 'james+' || demo_session::text || '@example.test';
  selected_email text;
begin
  if demo_session is null or child_space is null or max_trade is null or total_budget is null
    or max_trade <= 0 or total_budget < max_trade or rules is null
    or char_length(btrim(rules)) not between 1 and 500 or assets is null
    or cardinality(assets) = 0 or array_position(assets, null::text) is not null
    or not (assets <@ array['TrailWorks', 'SunnyGrid', 'Everyday Mix']::text[]) then
    raise exception 'Invalid key settings' using errcode = '22023';
  end if;

  select email into selected_email from public.children where owner_email = demo_owner and id = child_space;
  if not found then
    raise exception 'Child space not found' using errcode = 'P0002';
  end if;

  insert into public.keys (owner_email, child_email, per_trade_cents, monthly_cents, allowed_assets, rules_text)
  values (demo_owner, selected_email, max_trade, total_budget, assets, btrim(rules));
end;
$$;

grant insert on public.spaces, public.children, public.keys to service_role;

revoke all on function public.create_demo_child(uuid, text, text, smallint) from public, anon, authenticated;
revoke all on function public.set_demo_key(uuid, uuid, text[], integer, integer, text) from public, anon, authenticated;
grant execute on function public.create_demo_child(uuid, text, text, smallint) to service_role;
grant execute on function public.set_demo_key(uuid, uuid, text[], integer, integer, text) to service_role;

commit;

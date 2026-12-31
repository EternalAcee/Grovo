begin;

create table public.practice_profiles (
  email text primary key check (email = lower(btrim(email))),
  workspace_id uuid not null unique default gen_random_uuid()
);

create table public.practice_devices (
  token_hash text primary key,
  email text not null references public.practice_profiles(email) on delete cascade,
  expires_at timestamptz not null default (now() + interval '30 days')
);

create table public.practice_email_challenges (
  id uuid primary key,
  email text not null,
  dashboard_role text not null check (dashboard_role in ('parent', 'kid')),
  code_hash text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  attempts smallint not null default 0,
  used_at timestamptz
);

create index practice_email_challenges_recent on public.practice_email_challenges (email, created_at desc);

alter table public.practice_profiles enable row level security;
alter table public.practice_devices enable row level security;
alter table public.practice_email_challenges enable row level security;
revoke all on public.practice_profiles, public.practice_devices, public.practice_email_challenges from public, anon, authenticated;
grant select on public.practice_devices, public.practice_profiles to service_role;
grant insert on public.practice_devices, public.practice_profiles to service_role;
grant select, insert, update, delete on public.practice_email_challenges to service_role;

create function public.prepare_practice_workspace(profile_email text, profile_role text)
returns void language plpgsql set search_path = '' as $$
declare
  workspace_owner text;
begin
  select 'james+' || workspace_id::text || '@example.test' into workspace_owner
    from public.practice_profiles where email = profile_email;
  if not found then
    raise exception 'Practice profile not found' using errcode = 'P0002';
  end if;

  insert into public.spaces (owner_email, owner_name, space_name)
  values (workspace_owner, 'Parent', 'Family practice space')
  on conflict (owner_email) do nothing;

  if profile_role = 'kid' then
    insert into public.children
      (email, owner_email, display_name, practice_balance_cents, savings_label, savings_cents, savings_target_cents)
    values (profile_email, workspace_owner, 'Learner', 0, 'First savings goal', 0, 5000)
    on conflict (owner_email, email) do nothing;
  end if;
end;
$$;

create function public.issue_practice_email_code(challenge_id uuid, address text, role_name text, digest text)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(address, 0));
  if exists (
    select 1 from public.practice_email_challenges
    where email = address and created_at > now() - interval '1 minute'
  ) or (
    select count(*) from public.practice_email_challenges
    where email = address and created_at > now() - interval '1 hour'
  ) >= 5 then
    return false;
  end if;

  delete from public.practice_email_challenges
    where email = address and created_at < now() - interval '1 day';
  update public.practice_email_challenges set used_at = now()
    where email = address and dashboard_role = role_name and used_at is null and expires_at > now();
  insert into public.practice_email_challenges (id, email, dashboard_role, code_hash)
    values (challenge_id, address, role_name, digest);
  return true;
end;
$$;

create function public.consume_practice_email_code(challenge_id uuid, digest text, next_device_hash text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  challenge public.practice_email_challenges%rowtype;
begin
  select * into challenge from public.practice_email_challenges where id = challenge_id for update;
  if not found or challenge.used_at is not null or challenge.expires_at <= now() or challenge.attempts >= 5 then
    return null;
  end if;

  if digest is distinct from challenge.code_hash then
    update public.practice_email_challenges set attempts = attempts + 1 where id = challenge_id;
    return null;
  end if;

  update public.practice_email_challenges set used_at = now() where id = challenge_id;
  insert into public.practice_profiles (email) values (challenge.email) on conflict (email) do nothing;
  insert into public.practice_devices (token_hash, email) values (next_device_hash, challenge.email);
  perform public.prepare_practice_workspace(challenge.email, challenge.dashboard_role);
  return jsonb_build_object('role', challenge.dashboard_role);
end;
$$;

revoke all on function public.prepare_practice_workspace(text, text) from public, anon, authenticated;
revoke all on function public.issue_practice_email_code(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.consume_practice_email_code(uuid, text, text) from public, anon, authenticated;
grant execute on function public.prepare_practice_workspace(text, text) to service_role;
grant execute on function public.issue_practice_email_code(uuid, text, text, text) to service_role;
grant execute on function public.consume_practice_email_code(uuid, text, text) to service_role;

commit;

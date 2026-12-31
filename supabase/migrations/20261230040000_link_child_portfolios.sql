begin;

-- A child signs into an existing space. Only a parent needs a new family workspace.
create or replace function public.prepare_practice_workspace(profile_email text, profile_role text)
returns void language plpgsql set search_path = '' as $$
declare
  workspace_owner text;
begin
  if profile_role is distinct from 'parent' then
    return;
  end if;

  select 'james+' || workspace_id::text || '@example.test' into workspace_owner
    from public.practice_profiles where email = profile_email;
  if not found then
    raise exception 'Practice profile not found' using errcode = 'P0002';
  end if;

  insert into public.spaces (owner_email, owner_name, space_name)
  values (workspace_owner, 'Parent', 'Family practice space')
  on conflict (owner_email) do nothing;
end;
$$;

-- The parent profile join excludes browser demos. The email check excludes
-- the old self-created Learner rows, even on previously remembered devices.
create view public.practice_children with (security_invoker = true) as
  select c.*
  from public.children c
  join public.practice_profiles p
    on c.owner_email = 'james+' || p.workspace_id::text || '@example.test'
  where c.email <> p.email;

revoke all on public.practice_children from public, anon, authenticated;
grant select on public.practice_children to service_role;
create index children_by_login_email on public.children (email, owner_email);

commit;

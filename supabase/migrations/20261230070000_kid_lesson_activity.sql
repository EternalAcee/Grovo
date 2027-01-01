begin;

-- Serialize completions per family without touching its Key, funds or settings revision.
create function public.record_kid_lesson(child_email text, lesson_id text, lesson_topic text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  history jsonb;
  completed_at timestamptz := now();
begin
  select activity into strict history from public.parent_dashboards
    where settings->>'email' = child_email and kid_profile is not null for update;

  if not exists (
    select 1 from jsonb_array_elements(history) as e
    where e->>'kind' = 'lesson' and e->>'lessonId' = lesson_id
      and ((e->>'at')::timestamptz at time zone 'UTC')::date = (completed_at at time zone 'UTC')::date
  ) then
    update public.parent_dashboards set activity = history || jsonb_build_array(
      jsonb_build_object('kind', 'lesson', 'lessonId', lesson_id, 'topic', lesson_topic, 'at', completed_at)
    ) where settings->>'email' = child_email;
  end if;
end;
$$;
revoke execute on function public.record_kid_lesson(text,text,text) from public, anon, authenticated;
grant execute on function public.record_kid_lesson(text,text,text) to service_role;
commit;

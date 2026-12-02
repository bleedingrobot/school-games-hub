-- Century Club (docs/plans/ladder-100/PLAN.md, L8): "Training before games" also opens for 25 Century Club answers. As
-- 20261130141317_training_excused.sql, but lastFinishedAt is the later of the last Training session and the start of the
-- newest Century Club set, when the sets started in the last 2 hours (the lock's window) hold 25 answers or more.

create or replace function public.my_training_lock()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'on', coalesce((select s.training_first from public.settings_of(auth.uid()) s), false) and not public.is_teacher()
          and not exists (select 1 from public.training_excused x where x.student_id = auth.uid()),
    'lastFinishedAt', (select (extract(epoch from greatest(
                         (select max(t.finished_at) from public.training_sessions t where t.player = auth.uid()),
                         (select case when sum((select count(*) from jsonb_object_keys(c.answered))) >= 25 then max(c.started_at) end
                          from public.century_sets c where c.player = auth.uid() and c.started_at > now() - interval '2 hours')
                       )) * 1000)::bigint))
  where public.is_school_user()
$$;

-- my_training_lock keeps the grants it had: create or replace doesn't change them.

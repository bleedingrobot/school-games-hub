-- Century Club Past steps are practice only (James, 3 Dec 2026: "no games rewards for doing past steps, or kids will just choose
-- the super easy stuff"). The century server function no longer counts them to the 100 (so no checkpoints, chests or
-- looks days), and here they no longer count to the 25 answers that open Training before games.
-- As 20261203091932_century_training_lock.sql, with "and c.pick <> 'past'".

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
                          from public.century_sets c where c.player = auth.uid() and c.started_at > now() - interval '2 hours' and c.pick <> 'past')
                       )) * 1000)::bigint))
  where public.is_school_user()
$$;

-- Potion Shop class cauldron (docs/plans/potion-more/PLAN.md): this week's right answers by the pupil's class, summed
-- from each classmate's saved shop (data->'shop'->'week' = { id: the Monday's NZ date, right }). A teacher counts with
-- the first class they teach. Only the potion server function (service role) calls it.
create or replace function public.potion_class_cauldron(player uuid, week text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with cls as (
    select coalesce(
      public.current_class_of(player),
      (select ct.class_id from public.class_teachers ct where ct.teacher_id = player order by ct.class_id limit 1)
    ) as id
  )
  select case when (select id from cls) is null then null else jsonb_build_object(
    'filled', coalesce((
      select sum(case when ps.data->'shop'->'week'->>'id' = week
                      then least(greatest(coalesce((ps.data->'shop'->'week'->>'right')::numeric, 0), 0), 1000)
                      else 0 end)
      from public.class_members cm
      join public.potion_shops ps on ps.player = cm.student_id
      where cm.class_id = (select id from cls)
    ), 0)::int,
    -- Only classmates who have a shop count towards the goal (pupils who never play don't make it harder).
    'members', (select count(*) from public.class_members cm join public.potion_shops ps on ps.player = cm.student_id where cm.class_id = (select id from cls))::int
  ) end;
$$;

revoke execute on function public.potion_class_cauldron(uuid, text) from public, anon, authenticated;
grant execute on function public.potion_class_cauldron(uuid, text) to service_role;

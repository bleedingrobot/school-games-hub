-- One answer with every junior game's class numbers for the teacher's Games tab, in place of 11 calls to
-- teacher_<game>_class (docs/plans/teacher-shared/PLAN.md, stage T1, migration 20261130081530). Each game's part is exactly what its own
-- teacher_<game>_class gives (same keys, same sums), so the site can switch over without any change on screen.
-- Add only: the 11 old functions stay until stage T4.

create or replace function public.teacher_junior_classes(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    with pupils as (
      select s.id
      from public.my_students() s(id)
      where exists (select 1 from public.class_members m where m.student_id = s.id and m.class_id = target_class)
    )
    select jsonb_build_object(
    'weka', (select jsonb_build_object('players', count(*), 'baskets', coalesce(sum(h.days_done / 30), 0))
      from public.weka_progress h join pupils p on p.id = h.player),
    'tui', (select jsonb_build_object('players', count(*), 'nests', coalesce(sum(h.days_done / 30), 0))
      from public.tui_progress h join pupils p on p.id = h.player),
    'pipi', (select jsonb_build_object('players', count(*), 'pearls', coalesce(sum(h.days_done / 30), 0))
      from public.pipi_progress h join pupils p on p.id = h.player),
    'korora', (select jsonb_build_object('players', count(*), 'fish', coalesce(sum(h.days_done / 30), 0))
      from public.korora_progress h join pupils p on p.id = h.player),
    'hop', (select jsonb_build_object('players', count(*), 'jars', coalesce(sum(h.days_done / 30), 0))
      from public.hop_progress h join pupils p on p.id = h.player),
    'lizard', (select jsonb_build_object('players', count(*), 'prizes', coalesce(sum(h.days_done / 30), 0))
      from public.lizard_progress h join pupils p on p.id = h.player),
    'parrot', (select jsonb_build_object('players', count(*), 'bells', coalesce(sum(h.days_done / 30), 0))
      from public.parrot_progress h join pupils p on p.id = h.player),
    'pigeon', (select jsonb_build_object('players', count(*), 'prizes', coalesce(sum(h.days_done / 30), 0))
      from public.pigeon_progress h join pupils p on p.id = h.player),
    'swamphen', (select jsonb_build_object('players', count(*), 'prizes', coalesce(sum(h.days_done / 30), 0))
      from public.swamphen_progress h join pupils p on p.id = h.player),
    'robin', (select jsonb_build_object('players', count(*), 'feasts', coalesce(sum(h.days_done / 30), 0))
      from public.robin_progress h join pupils p on p.id = h.player),
    'beanstalk', (select jsonb_build_object('players', count(*), 'eggs', coalesce(sum(h.days_done / 30), 0))
      from public.beanstalk_progress h join pupils p on p.id = h.player)
    ));
end;
$$;

revoke all on function public.teacher_junior_classes(uuid) from public, anon;
grant execute on function public.teacher_junior_classes(uuid) to authenticated;

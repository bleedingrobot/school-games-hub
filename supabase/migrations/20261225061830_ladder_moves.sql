-- The teacher's weekly snapshot (James, 25 Dec 2026 NZ): who moved up the maths ladder this week.
-- ladder_places keeps only a pupil's furthest skill now, so nothing said where they were a week ago.
--   1. ladder_moves: one row each time a pupil's furthest skill changes, from today on. Filled by a trigger on ladder_places, so
--      every game counts. A first place is not a move, and neither is a new rank for the same skill (the ladder grew). Nothing is
--      back-filled: we never guess.
--   2. teacher_ladder_moves(class): the last 7 days' moves for each pupil who made one, oldest first, and whether the pupil did
--      the warm-up in that time (the warm-up can lift a place too, and that is not climbing).
-- Nothing is dropped or deleted.
create table public.ladder_moves (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  skill_from text not null,
  skill_to text not null,
  at timestamptz not null default now()
);
create index ladder_moves_by_player on public.ladder_moves (player, at);
alter table public.ladder_moves enable row level security;
-- No policy and no grant: only the trigger and the teacher function below touch it.
revoke all on public.ladder_moves from public, anon, authenticated;

create function public.ladder_moves_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.ladder_moves (player, skill_from, skill_to) values (new.student_id, old.skill, new.skill);
  return null;
end;
$$;
revoke execute on function public.ladder_moves_log() from public, anon, authenticated;
create trigger ladder_moves_log after update on public.ladder_places
for each row when (old.skill is distinct from new.skill) execute function public.ladder_moves_log();

create function public.teacher_ladder_moves(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  week timestamptz := now() - interval '7 days';
begin
  perform public.require_teacher();
  -- The same rule as the Skill map: a school admin can open any class in the school.
  if target_class is null or not public.teaches_class(target_class, public.is_school_admin()) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_object_agg(x.player, jsonb_build_object('moves', x.moves, 'warmUp', x.warm_up)), '{}'::jsonb)
    from (
      select v.player,
             jsonb_agg(jsonb_build_array(v.skill_from, v.skill_to) order by v.at, v.id) as moves,
             exists (select 1 from public.ladder_placements p where p.student_id = v.player and p.created_at > week) as warm_up
      from public.class_members m
      join public.ladder_moves v on v.player = m.student_id and v.at > week
      where m.class_id = target_class
      group by v.player) x);
end;
$$;
revoke execute on function public.teacher_ladder_moves(uuid) from public, anon;
grant execute on function public.teacher_ladder_moves(uuid) to authenticated;

-- Marble Rush machine courses (ideas from Marble Loco, MIT; docs/plans/marble-loco/PLAN.md, stage L.5):
--   1. Gold times for Harbour Cranes and Steampunk Works (shared/marble/locoCourses.ts; courses.test.ts keeps the two the same)
--   2. The Marble Cup and Golden Marble now say "8 courses" (there are 10; any 8 golds still win them, as the code always did)
--   3. Achievements for the machine courses: finish one, finish both
--   4. Machine Master trophy: gold on both machine courses
-- Nothing is deleted or rewritten: marble_bests and the existing trophies stay as they are.

-- ---------------------------------------------------------------------------
-- 1. Gold times (in clock steps), the 8 New Zealand courses unchanged plus the two machine courses
-- ---------------------------------------------------------------------------

create or replace function public.marble_gold_steps(course text, maths boolean)
returns integer
language sql
immutable
set search_path = ''
as $$
  select 60 * case course
    when 'boulder-beach' then case when maths then 18 else 22 end
    when 'crown-range' then case when maths then 47 else 52 end
    when 'geyser-valley' then case when maths then 24 else 28 end
    when 'glacier-run' then case when maths then 23 else 27 end
    when 'windy-welly' then case when maths then 43 else 49 end
    when 'alpine-crossing' then case when maths then 30 else 35 end
    when 'wide-hill' then case when maths then 19 else 23 end
    when 'gap-and-ice' then case when maths then 19 else 23 end
    when 'harbour-cranes' then case when maths then 21 else 25 end
    when 'steampunk-works' then case when maths then 33 else 36 end
  end
$$;

-- ---------------------------------------------------------------------------
-- 2. Cup wording
-- ---------------------------------------------------------------------------

update public.trophy_types set how = 'Win gold on 8 Marble Rush courses.' where id = 'marble-cup';
update public.trophy_types set how = 'Win gold on 8 Marble Rush courses in hard mode.' where id = 'marble-golden';

-- ---------------------------------------------------------------------------
-- 3. Achievements: machine courses finished (of the 2)
-- ---------------------------------------------------------------------------

create or replace function public.marble_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'marble_courses', (select count(distinct b.course) from public.marble_bests b
                       where b.player = who and public.marble_gold_steps(b.course, false) is not null),
    'marble_golds', public.marble_golds(who, false),
    'marble_machines', (select count(distinct b.course) from public.marble_bests b
                        where b.player = who and b.course in ('harbour-cranes', 'steampunk-works')))
$$;

insert into public.achievement_measures (measure) values ('marble_machines') on conflict do nothing;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('marble-machine-1', 'marble', 'Machine rider', '⚙️', 'marble_machines', 1, 4, 'Finish Harbour Cranes or Steampunk Works.', 1),
  ('marble-machine-2', 'marble', 'Both machines', '🏗️', 'marble_machines', 2, 5, 'Finish both Harbour Cranes and Steampunk Works.', 2)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Machine Master: gold on Harbour Cranes and Steampunk Works (any mode, with or without maths)
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('marble-machines', 'marble', 'Machine Master', 'Win gold on Harbour Cranes and Steampunk Works in Marble Rush.', 'trophy', 'once', null, 165)
on conflict (id) do nothing;

create function public.marble_machine_trophy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.course not in ('harbour-cranes', 'steampunk-works') or new.steps > public.marble_gold_steps(new.course, new.maths) then
    return null;
  end if;
  if (select count(distinct b.course) from public.marble_bests b
      where b.player = new.player and b.course in ('harbour-cranes', 'steampunk-works')
        and b.steps <= public.marble_gold_steps(b.course, b.maths)) = 2 then
    perform public.award_trophy(new.player, 'marble-machines', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Marble Rush machine trophy failed (%)', sqlstate;
  return null;
end;
$$;

revoke all on function public.marble_machine_trophy() from public, anon, authenticated;

create trigger machine_trophy_when_saved
after insert or update of steps on public.marble_bests
for each row
execute function public.marble_machine_trophy();

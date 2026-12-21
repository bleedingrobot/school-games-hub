-- Musical Match Saga, more (James, 21 Dec 2026):
-- 1. A combo pops a maths question ("can we add a maths question when combos pop?"): a new moment, `combo`, with its own
--    tally (combo bonuses won), counted for a new achievement, Combo Crescendo (10).
-- 2. 3 new levels a NZ day ("let go with 3 levels a day"), like Fruit Slice Party: the count lives in the game's own save;
--    the server sends today's allowance from settings_of, so Unlimited today and Century Chest Bonus Turns Days work here.
--    Replays of levels already won are free.

alter table public.match_saves add column combo integer not null default 0 check (combo >= 0);

create or replace function public.match_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('rescue', 'bonus', 'lucky', 'clock', 'combo') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.match_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = match_claim.player and t.seed = match_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.match_saves as s (player) values (match_claim.player) on conflict on constraint match_saves_pkey do nothing;
  update public.match_saves s
  set rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      lucky = s.lucky + case when right_answer and activity = 'lucky' then 1 else 0 end,
      clock = s.clock + case when right_answer and activity = 'clock' then 1 else 0 end,
      combo = s.combo + case when right_answer and activity = 'combo' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = match_claim.player;

  if done then
    update public.match_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

create or replace function public.match_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('rescue', t.rescue, 'bonus', t.bonus, 'lucky', t.lucky, 'clock', t.clock, 'combo', t.combo,
                                                                  'visits', t.visits, 'days', t.days))
          from public.match_saves t where t.player = match_load.player);
end;
$$;

create or replace function public.match_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'match_rescue_maths_right', t.rescue, 'match_bonus_maths_right', t.bonus, 'match_lucky_maths_right', t.lucky,
    'match_clock_maths_right', t.clock, 'match_combo_maths_right', t.combo,
    'match_visits', t.visits, 'match_days', t.days)
    from public.match_saves t where t.player = who),
    jsonb_build_object('match_rescue_maths_right', 0, 'match_bonus_maths_right', 0, 'match_lucky_maths_right', 0,
                       'match_clock_maths_right', 0, 'match_combo_maths_right', 0,
                       'match_visits', 0, 'match_days', 0))
$$;

create or replace function public.teacher_match_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('rescue', t.rescue, 'bonus', t.bonus, 'lucky', t.lucky, 'clock', t.clock, 'combo', t.combo,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.match_saves t where t.player = student);
end;
$$;

insert into public.achievement_measures (measure) values ('match_combo_maths_right');
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('match-combo10', 'match', 'Combo Crescendo', '🎶', 'match_combo_maths_right', 10, 9, 'Win the combo bonus 10 times.', 2);

-- ---------------------------------------------------------------------------
-- 3 new levels a day: Unlimited today and Bonus Turns Days
-- ---------------------------------------------------------------------------

create or replace function pg_temp.edit_function(sig text, edits text[][])
returns void
language plpgsql
as $$
declare
  def text := pg_get_functiondef(sig::regprocedure);
  i integer;
begin
  for i in 1 .. array_length(edits, 1) loop
    if (length(def) - length(replace(def, edits[i][1], ''))) / length(edits[i][1]) <> 1 then
      raise exception '% edit % did not match exactly once; nothing was changed', sig, i;
    end if;
    def := replace(def, edits[i][1], edits[i][2]);
  end loop;
  execute def;
end;
$$;

-- Unlimited today: the newest list ends 'thrill', 'fruit' (20261221075432_fruit_levels_a_day.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''thrill'', ''fruit''',
  E'''thrill'', ''fruit'', ''match'''
]]);

-- Century Chests can give a Bonus Turns Day in Musical Match Saga too (mirrors UNLIMITED_GAMES): the newest body
-- (20261221075432_fruit_levels_a_day.sql) plus match, made whole.
create or replace function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron',
    'falcon',
    'boostball',
    'brawl',
    'deepglow',
    'tinytown',
    'cinderwatch',
    'snack',
    'spout',
    'thrill',
    'fruit',
    'match'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

revoke execute on function public.match_counts(uuid) from public, anon, authenticated;

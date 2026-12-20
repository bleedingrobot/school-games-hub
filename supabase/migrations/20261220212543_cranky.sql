-- Cranky Coop (hen slingshot, id cranky): the server side and the hub. Copied from CatDuck Pinball (20261220180725_catduck.sql).
--
-- 1. cranky_saves: one row a pupil. The game's own save ({ text }: stars, best scores, hats tried: decides
--    nothing that counts) with its version, and the tallies the server keeps as it marks answers (spare hens won, bonus
--    hens won, egg bonuses won, new hats tried, maths sets finished, days with one). Only the `cranky` server
--    function writes it.
-- 2. cranky_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in cranky_saves).
-- 3. The switch (per class): app_settings.cranky_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Egg Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.cranky_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  rescue integer not null default 0 check (rescue >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  lucky integer not null default 0 check (lucky >= 0),
  wear integer not null default 0 check (wear >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.cranky_visits (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  right_count integer not null default 0 check (right_count >= 0),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  finished_day date
);
create unique index cranky_visits_seed on public.cranky_visits (player, seed);
create index cranky_visits_by_player on public.cranky_visits (player, started_at);
create index cranky_visits_open on public.cranky_visits (player) where open;

alter table public.cranky_saves enable row level security;
alter table public.cranky_visits enable row level security;
revoke all on public.cranky_saves, public.cranky_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.cranky_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('rescue', t.rescue, 'bonus', t.bonus, 'lucky', t.lucky, 'wear', t.wear,
                                                                  'visits', t.visits, 'days', t.days))
          from public.cranky_saves t where t.player = cranky_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.cranky_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.cranky_visits v where v.player = cranky_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.cranky_start(player uuid, seed text, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_array_length(questions) not between 1 and 20 then
    raise exception 'That visit is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.cranky_visits v where v.player = cranky_start.player and v.seed = cranky_start.seed) then
    return false;
  end if;
  update public.cranky_visits v set open = false where v.player = cranky_start.player and v.open;
  delete from public.cranky_visits v
  where v.player = cranky_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.cranky_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.cranky_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('rescue', 'bonus', 'lucky', 'wear') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.cranky_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = cranky_claim.player and t.seed = cranky_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.cranky_saves as s (player) values (cranky_claim.player) on conflict on constraint cranky_saves_pkey do nothing;
  update public.cranky_saves s
  set rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      lucky = s.lucky + case when right_answer and activity = 'lucky' then 1 else 0 end,
      wear = s.wear + case when right_answer and activity = 'wear' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = cranky_claim.player;

  if done then
    update public.cranky_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by cranky_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from cranky_load).
create function public.cranky_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 20000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.cranky_saves (player, stash) values (player, stash)
    on conflict on constraint cranky_saves_pkey do nothing;
  else
    update public.cranky_saves t
    set stash = cranky_save.stash, version = t.version + 1, updated_at = now()
    where t.player = cranky_save.player and t.version = cranky_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column cranky_enabled boolean not null default true;

create function public.teacher_set_cranky(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Cranky Coop setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set cranky_enabled = teacher_set_cranky.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.cranky_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'cranky_rescue_maths_right', t.rescue, 'cranky_bonus_maths_right', t.bonus, 'cranky_lucky_maths_right', t.lucky,
    'cranky_wear_maths_right', t.wear,
    'cranky_visits', t.visits, 'cranky_days', t.days)
    from public.cranky_saves t where t.player = who),
    jsonb_build_object('cranky_rescue_maths_right', 0, 'cranky_bonus_maths_right', 0, 'cranky_lucky_maths_right', 0,
                       'cranky_wear_maths_right', 0,
                       'cranky_visits', 0, 'cranky_days', 0))
$$;

create function public.cranky_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.cranky_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.cranky_saves t
$$;

create function public.cranky_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.cranky_visits v where v.player = cranky_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('cranky', 'cranky_enabled', 'public.cranky_counts(uuid)', 'public.cranky_point_rules()',
  'public.cranky_players_list()', null, 'public.cranky_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('cranky_rescue_maths_right'), ('cranky_bonus_maths_right'), ('cranky_lucky_maths_right'), ('cranky_wear_maths_right'),
       ('cranky_visits'), ('cranky_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('cranky-first', 'cranky', 'First Fling', '🐔', 'cranky_visits', 1, 1, 'Finish your first maths set (5 maths moments).', 1),
  ('cranky-rescue1', 'cranky', 'Spare Hen', '🪺', 'cranky_rescue_maths_right', 1, 2, 'Answer right for a spare hen.', 1),
  ('cranky-lucky5', 'cranky', 'Bonus Flock', '🐣', 'cranky_lucky_maths_right', 5, 3, 'Win 5 bonus hens.', 1),
  ('cranky-bonus10', 'cranky', 'Egg Bonus', '🥚', 'cranky_bonus_maths_right', 10, 4, 'Win the egg bonus 10 times.', 2),
  ('cranky-wear5', 'cranky', 'Hat Collector', '🎩', 'cranky_wear_maths_right', 5, 5, 'Try 5 new hats on your hens.', 2),
  ('cranky-rescue10', 'cranky', 'Never Give Up', '🪶', 'cranky_rescue_maths_right', 10, 6, 'Win 10 spare hens.', 2),
  ('cranky-visits25', 'cranky', 'Coop Champion', '🎓', 'cranky_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('cranky-days10', 'cranky', 'Farm Days', '☀️', 'cranky_days', 10, 8, 'Finish a maths set on 10 different days.', 3);

-- ---------------------------------------------------------------------------
-- Shared function: one more block, by exact edit of the newest body (nothing another game added is undone; if the
-- text is not found exactly once, nothing changes).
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

-- The Progress tab's "Other games" column: maths sets finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''cranky'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.cranky_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.cranky_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_cranky_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('rescue', t.rescue, 'bonus', t.bonus, 'lucky', t.lucky, 'wear', t.wear,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.cranky_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   cranky-daily  finish 1 maths set on 5 of 7 days      cranky-total  finish 5 maths sets in the week
-- A maths set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('cranky-daily', 'cranky_enabled', 430, 'days', 'cranky_finishes', 1),
  ('cranky-total', 'cranky_enabled', 431, 'total', 'cranky_finishes', 5);

create function public.cranky_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'cranky_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Cranky Coop quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.cranky_visits
for each row execute function public.cranky_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Egg Trophy, for finishing a maths set on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cranky-trophy', 'cranky', 'Golden Egg Trophy', 'Finish a Cranky Coop maths set on 20 different days.', 'trophy', 'once', null, 560);

create function public.cranky_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'cranky-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Cranky Coop trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.cranky_saves
for each row
execute function public.cranky_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.cranky_load(uuid), public.cranky_open_visit(uuid), public.cranky_start(uuid, text, jsonb),
  public.cranky_claim(uuid, text, integer, boolean, text), public.cranky_save(uuid, integer, jsonb),
  public.teacher_set_cranky(boolean, uuid), public.cranky_counts(uuid), public.cranky_point_rules(), public.cranky_players_list(),
  public.cranky_last_played(uuid), public.teacher_cranky_student(uuid), public.cranky_quest_tally(),
  public.cranky_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_cranky(boolean, uuid), public.teacher_cranky_student(uuid) to authenticated;
grant execute on function
  public.cranky_load(uuid), public.cranky_open_visit(uuid), public.cranky_start(uuid, text, jsonb),
  public.cranky_claim(uuid, text, integer, boolean, text), public.cranky_save(uuid, integer, jsonb)
to service_role;

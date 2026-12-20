-- Spout Town (id spout): the server side and the hub (docs/SPOUT-PLAN.md). Snack Hole played in reverse, built as ONE
-- migration that gives it everything Snack Hole has after its three (20261218181002_snack.sql,
-- 20261220120330_snack_singularity.sql, 20261220120822_snack_rounds.sql), with the newest body of every function.
-- A "brick cart" is a visit: five maths moments. The game's own save is `town`.
--
-- 1. spout_saves: one row a pupil. The game's own save ({ text }: cash, buildings, maps: decides nothing that counts) with
--    its version, the tallies the server keeps as it marks answers (extra time won, rent days won, shop buys, brick carts
--    finished, days with one), the Big Bang count and tier copied from the save (browser numbers, so capped) and the
--    day's round count. Only the `spout` server function writes it.
-- 2. spout_visits: one row a brick cart (one go: five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in spout_saves).
-- 3. The switch (per class): app_settings.spout_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished cart),
--    the Progress tab's "Other games" block, a class quest pair, the Spout Town Cup, 10 rounds a day (spout_round;
--    ROUNDS_A_DAY in shared/spout/config.ts), Unlimited turns today and Century Chest Bonus Turns Days.
--
-- Shared functions are changed by exact edit of their newest body (pg_temp.edit_function: if the text is not found exactly
-- once, nothing changes) or, for century_turns_games(), by its newest body (20261220120822_snack_rounds.sql) plus spout.
-- Pupils can't read or change any of the game's data directly; the server function does everything.

create table public.spout_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  town jsonb not null default '{}'::jsonb check (jsonb_typeof(town) = 'object'),
  version integer not null default 1 check (version >= 1),
  overtime integer not null default 0 check (overtime >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  shop integer not null default 0 check (shop >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  singularities integer not null default 0,
  tier integer not null default 0,
  rounds_day date,
  rounds_today integer not null default 0 check (rounds_today >= 0),
  updated_at timestamptz not null default now()
);

create table public.spout_visits (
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
create unique index spout_visits_seed on public.spout_visits (player, seed);
create index spout_visits_by_player on public.spout_visits (player, started_at);
create index spout_visits_open on public.spout_visits (player) where open;

alter table public.spout_saves enable row level security;
alter table public.spout_visits enable row level security;
revoke all on public.spout_saves, public.spout_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { town, version, tallies, rounds } or null if they've never played.
create function public.spout_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('town', t.town, 'version', t.version,
                                    'tallies', jsonb_build_object('overtime', t.overtime, 'bonus', t.bonus, 'shop', t.shop,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'singularities', t.singularities, 'tier', t.tier),
                                    'rounds', jsonb_build_object('day', t.rounds_day, 'count', t.rounds_today))
          from public.spout_saves t where t.player = spout_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.spout_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.spout_visits v where v.player = spout_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.spout_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.spout_visits v where v.player = spout_start.player and v.seed = spout_start.seed) then
    return false;
  end if;
  update public.spout_visits v set open = false where v.player = spout_start.player and v.open;
  delete from public.spout_visits v
  where v.player = spout_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.spout_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.spout_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('overtime', 'bonus', 'shop') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.spout_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = spout_claim.player and t.seed = spout_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.spout_saves as s (player) values (spout_claim.player) on conflict on constraint spout_saves_pkey do nothing;
  update public.spout_saves s
  set overtime = s.overtime + case when right_answer and activity = 'overtime' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      shop = s.shop + case when right_answer and activity = 'shop' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = spout_claim.player;

  if done then
    update public.spout_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- A whole number at `path` in the save's own JSON text, 0 if it is missing or not readable, at most 1000.
create function public.spout_town_number(town jsonb, path text[])
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v jsonb;
begin
  v := ((town ->> 'text')::jsonb) #> path;
  if jsonb_typeof(v) is distinct from 'number' then
    return 0;
  end if;
  return greatest(0, least(1000, floor((v #>> '{}')::numeric)::integer));
exception when others then
  return 0;
end;
$$;

-- Saves the town's own save if the version still matches, and copies the Big Bang count (stats.prestiges) and tier out of it.
-- Version 0 means the pupil has no town save yet (a row made by spout_claim keeps version 1 with an empty town, so a
-- first save then must send 1: the server reads it from spout_load).
create function public.spout_save(player uuid, version integer, town jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  sing integer;
  tr integer;
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(town) is distinct from 'object' or version is null or version < 0 or length(town::text) > 100000 or jsonb_typeof(town -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  sing := public.spout_town_number(town, array['stats', 'prestiges']);
  tr := public.spout_town_number(town, array['tier']);
  if version = 0 then
    insert into public.spout_saves (player, town, singularities, tier) values (player, town, sing, tr)
    on conflict on constraint spout_saves_pkey do nothing;
  else
    update public.spout_saves t
    set town = spout_save.town, version = t.version + 1, updated_at = now(), singularities = sing, tier = tr
    where t.player = spout_save.player and t.version = spout_save.version;
  end if;
  return found;
end;
$$;

-- Counts one round on `day` if fewer than `allowance` were started (null: no limit). Returns rounds started that day,
-- 0 when the player has no save yet (the very first round, not counted), or null when the day's rounds are used up.
create function public.spout_round(player uuid, day date, allowance integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  perform public.gem_keep_check_player(player);
  update public.spout_saves t
  set rounds_today = case when t.rounds_day = day then t.rounds_today + 1 else 1 end, rounds_day = day
  where t.player = spout_round.player
    and (allowance is null or t.rounds_day is distinct from day or t.rounds_today < allowance)
  returning t.rounds_today into n;
  if found then
    return n;
  end if;
  if not exists (select 1 from public.spout_saves t where t.player = spout_round.player) then
    return 0;
  end if;
  return null;
end;
$$;

-- "Reset my turns": today's rounds back to 0.
create function public.spout_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.spout_saves t set rounds_today = 0 where t.player = who and t.rounds_today > 0;
  return case when found then 'Spout Town' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column spout_enabled boolean not null default true;

create function public.teacher_set_spout(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Spout Town setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set spout_enabled = teacher_set_spout.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, days, Big Bangs and tier are effort/progress.
create function public.spout_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'spout_overtime_maths_right', t.overtime, 'spout_bonus_maths_right', t.bonus, 'spout_shop_maths_right', t.shop,
    'spout_visits', t.visits, 'spout_days', t.days, 'spout_singularities', t.singularities, 'spout_tier', t.tier)
    from public.spout_saves t where t.player = who),
    jsonb_build_object('spout_overtime_maths_right', 0, 'spout_bonus_maths_right', 0, 'spout_shop_maths_right', 0,
                       'spout_visits', 0, 'spout_days', 0, 'spout_singularities', 0, 'spout_tier', 0))
$$;

create function public.spout_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a brick cart (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.spout_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.spout_saves t
$$;

create function public.spout_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.spout_visits v where v.player = spout_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('spout', 'spout_enabled', 'public.spout_counts(uuid)', 'public.spout_point_rules()',
  'public.spout_players_list()', null, 'public.spout_last_played(uuid)', true);

update public.hub_games set turns_reset_fn = 'public.spout_reset_turns(uuid)'::regprocedure where id = 'spout';

insert into public.achievement_measures (measure)
values ('spout_overtime_maths_right'), ('spout_bonus_maths_right'), ('spout_shop_maths_right'),
       ('spout_visits'), ('spout_days'), ('spout_singularities'), ('spout_tier');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('spout-first', 'spout', 'First Brick Cart', '🧱', 'spout_visits', 1, 1, 'Finish your first brick cart (5 maths moments).', 1),
  ('spout-overtime1', 'spout', 'Beat the Clock', '⏱️', 'spout_overtime_maths_right', 1, 2, 'Win extra time when a round runs out.', 1),
  ('spout-bonus10', 'spout', 'Rent Collector', '💰', 'spout_bonus_maths_right', 10, 3, 'Win 10 rent days after rounds.', 1),
  ('spout-shop10', 'spout', 'Smart Builder', '🛒', 'spout_shop_maths_right', 10, 4, 'Buy 10 things in the shop.', 2),
  ('spout-overtime25', 'spout', 'Time Keeper', '⏰', 'spout_overtime_maths_right', 25, 5, 'Win extra time 25 times.', 2),
  ('spout-shop50', 'spout', 'Master Builder', '🏙️', 'spout_shop_maths_right', 50, 6, 'Buy 50 things in the shop.', 3),
  ('spout-visits25', 'spout', 'Busy Builder', '🏗️', 'spout_visits', 25, 7, 'Finish 25 brick carts.', 2),
  ('spout-days10', 'spout', 'Daily Builder', '📅', 'spout_days', 10, 8, 'Finish a brick cart on 10 different days.', 3),
  ('spout-singularity', 'spout', 'Big Bang!', '💥', 'spout_singularities', 1, 9, 'Start your town again with a Big Bang for Stardust.', 2),
  ('spout-tier5', 'spout', 'Star Maker', '⭐', 'spout_tier', 5, 10, 'Reach Big Bang tier 5.', 3),
  ('spout-tier10', 'spout', 'Whole New Universe', '🌌', 'spout_tier', 10, 11, 'Reach Big Bang tier 10.', 3);

-- When either save number goes up, the hub checks the achievements.
create function public.spout_save_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.singularities > coalesce(old.singularities, 0) or new.tier > coalesce(old.tier, 0) then
    perform public.game_progress_changed(new.player, 'spout');
  end if;
  return null;
exception when others then
  raise warning 'Spout Town achievements failed (%)', sqlstate;
  return null;
end;
$$;

create trigger progress_when_saved
after update of singularities, tier on public.spout_saves
for each row
execute function public.spout_save_progress();

-- ---------------------------------------------------------------------------
-- Shared functions: one more block / one more game, by exact edit of the newest body (nothing another game added is
-- undone; if the text is not found exactly once, nothing changes).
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

-- The Progress tab's "Other games" column: brick carts finished. Anchored on the newest block (Paper Boat's,
-- 20261219063814_boat.sql), which is the last one in the function.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.boat_saves pb join students s on s.id = pb.player\n',
  E'        from public.boat_saves pb join students s on s.id = pb.player\n'
  || E'      union all\n'
  || E'      select sp.player, ''spout'', sp.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.spout_visits v where v.player = sp.player), sp.updated_at)\n'
  || E'        from public.spout_saves sp join students s on s.id = sp.player\n'
]]);

-- Unlimited today: the newest list ends 'tinytown', 'cinderwatch', 'snack' (20261220120822_snack_rounds.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''tinytown'', ''cinderwatch'', ''snack''',
  E'''tinytown'', ''cinderwatch'', ''snack'', ''spout'''
]]);

-- Century Chest Bonus Turns games (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks): the newest body
-- (20261220120822_snack_rounds.sql) plus Spout Town, made whole.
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
    'spout'
  ]::text[]
$$;

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_spout_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('overtime', t.overtime, 'bonus', t.bonus, 'shop', t.shop,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.spout_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   spout-daily  finish 1 brick cart on 5 of 7 days      spout-total  finish 5 brick carts in the week
-- A cart counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('spout-daily', 'spout_enabled', 366, 'days', 'spout_finishes', 1),
  ('spout-total', 'spout_enabled', 367, 'total', 'spout_finishes', 5);

create function public.spout_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'spout_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Spout Town quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.spout_visits
for each row execute function public.spout_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Spout Town Cup, for finishing a brick cart on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('spout-town-cup', 'spout', 'Spout Town Cup', 'Finish a Spout Town brick cart on 20 different days.', 'trophy', 'once', null, 500);

create function public.spout_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'spout-town-cup', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Spout Town trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.spout_saves
for each row
execute function public.spout_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.spout_load(uuid), public.spout_open_visit(uuid), public.spout_start(uuid, text, jsonb),
  public.spout_claim(uuid, text, integer, boolean, text), public.spout_save(uuid, integer, jsonb),
  public.spout_town_number(jsonb, text[]), public.spout_round(uuid, date, integer), public.spout_reset_turns(uuid),
  public.teacher_set_spout(boolean, uuid), public.spout_counts(uuid), public.spout_point_rules(), public.spout_players_list(),
  public.spout_last_played(uuid), public.teacher_spout_student(uuid), public.spout_quest_tally(),
  public.spout_save_trophies(), public.spout_save_progress(), public.century_turns_games()
from public, anon, authenticated;
grant execute on function public.teacher_set_spout(boolean, uuid), public.teacher_spout_student(uuid) to authenticated;
grant execute on function
  public.spout_load(uuid), public.spout_open_visit(uuid), public.spout_start(uuid, text, jsonb),
  public.spout_claim(uuid, text, integer, boolean, text), public.spout_save(uuid, integer, jsonb),
  public.spout_round(uuid, date, integer)
to service_role;

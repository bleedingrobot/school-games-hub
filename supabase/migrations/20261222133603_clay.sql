-- Clay Brigade (march a clay toy army to the red fortress, id clay): the server side
-- and the hub (docs/CLAY-PLAN.md). Copied from Skybreak Protocol (20261222062809_skybreak.sql).
--
-- 1. clay_saves: one row a pupil. The game's own save ({ text }: coins, upgrades, medals, settings: decides nothing
--    that counts) with its version, and the tallies the server keeps as it marks answers (supply drops, second
--    chances, strikes and double coins won, maths sets finished, days with one). Only the `clay` server
--    function writes it.
-- 2. clay_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in clay_saves).
-- 3. The switch (per class): app_settings.clay_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Clay Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.clay_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  supply integer not null default 0 check (supply >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  strike integer not null default 0 check (strike >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.clay_visits (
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
create unique index clay_visits_seed on public.clay_visits (player, seed);
create index clay_visits_by_player on public.clay_visits (player, started_at);
create index clay_visits_open on public.clay_visits (player) where open;

alter table public.clay_saves enable row level security;
alter table public.clay_visits enable row level security;
revoke all on public.clay_saves, public.clay_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.clay_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('supply', t.supply, 'rescue', t.rescue, 'strike', t.strike, 'bonus', t.bonus,
                                                                  'visits', t.visits, 'days', t.days))
          from public.clay_saves t where t.player = clay_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.clay_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.clay_visits v where v.player = clay_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.clay_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.clay_visits v where v.player = clay_start.player and v.seed = clay_start.seed) then
    return false;
  end if;
  update public.clay_visits v set open = false where v.player = clay_start.player and v.open;
  delete from public.clay_visits v
  where v.player = clay_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.clay_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.clay_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('supply', 'rescue', 'strike', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.clay_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = clay_claim.player and t.seed = clay_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.clay_saves as s (player) values (clay_claim.player) on conflict on constraint clay_saves_pkey do nothing;
  update public.clay_saves s
  set supply = s.supply + case when right_answer and activity = 'supply' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      strike = s.strike + case when right_answer and activity = 'strike' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = clay_claim.player;

  if done then
    update public.clay_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by clay_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from clay_load).
create function public.clay_save(player uuid, version integer, stash jsonb)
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
    insert into public.clay_saves (player, stash) values (player, stash)
    on conflict on constraint clay_saves_pkey do nothing;
  else
    update public.clay_saves t
    set stash = clay_save.stash, version = t.version + 1, updated_at = now()
    where t.player = clay_save.player and t.version = clay_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column clay_enabled boolean not null default true;

create function public.teacher_set_clay(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Clay Brigade setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set clay_enabled = teacher_set_clay.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.clay_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'clay_supply_maths_right', t.supply, 'clay_rescue_maths_right', t.rescue, 'clay_strike_maths_right', t.strike, 'clay_bonus_maths_right', t.bonus,
    'clay_visits', t.visits, 'clay_days', t.days)
    from public.clay_saves t where t.player = who),
    jsonb_build_object('clay_supply_maths_right', 0, 'clay_rescue_maths_right', 0, 'clay_strike_maths_right', 0, 'clay_bonus_maths_right', 0,
                       'clay_visits', 0, 'clay_days', 0))
$$;

create function public.clay_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.clay_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.clay_saves t
$$;

create function public.clay_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.clay_visits v where v.player = clay_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('clay', 'clay_enabled', 'public.clay_counts(uuid)', 'public.clay_point_rules()',
  'public.clay_players_list()', null, 'public.clay_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('clay_supply_maths_right'), ('clay_rescue_maths_right'), ('clay_strike_maths_right'), ('clay_bonus_maths_right'),
       ('clay_visits'), ('clay_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('clay-first', 'clay', 'First Set', '🪖', 'clay_visits', 1, 1, 'Finish your first maths set (answer 5 maths questions).', 1),
  ('clay-supply5', 'clay', 'Supplies!', '🎁', 'clay_supply_maths_right', 5, 2, 'Win 5 supply drops.', 1),
  ('clay-rescue1', 'clay', 'Back On Your Feet', '💪', 'clay_rescue_maths_right', 1, 3, 'Get back up with a second chance.', 1),
  ('clay-strike2', 'clay', 'Strike Team', '🚀', 'clay_strike_maths_right', 2, 4, 'Win 2 new strikes.', 2),
  ('clay-coins10', 'clay', 'Coin Doubler', '🪙', 'clay_bonus_maths_right', 10, 5, 'Double your coins 10 times.', 2),
  ('clay-days10', 'clay', 'Ten Day March', '📅', 'clay_days', 10, 6, 'Finish a maths set on 10 different days.', 2),
  ('clay-strike5', 'clay', 'All The Strikes', '💥', 'clay_strike_maths_right', 5, 7, 'Win all 5 new strikes.', 3),
  ('clay-supply25', 'clay', 'Supply Chief', '📦', 'clay_supply_maths_right', 25, 8, 'Win 25 supply drops.', 3),
  ('clay-visits25', 'clay', 'Clay General', '🎖️', 'clay_visits', 25, 9, 'Finish 25 maths sets.', 3);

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
  || E'      select ps.player, ''clay'', ps.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.clay_visits v where v.player = ps.player), ps.updated_at)\n'
  || E'        from public.clay_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_clay_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('supply', t.supply, 'rescue', t.rescue, 'strike', t.strike, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.clay_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   clay-daily  finish 1 maths set on 5 of 7 days      clay-total  finish 5 maths sets in the week
-- A set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('clay-daily', 'clay_enabled', 514, 'days', 'clay_finishes', 1),
  ('clay-total', 'clay_enabled', 515, 'total', 'clay_finishes', 5);

create function public.clay_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'clay_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Clay Brigade quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.clay_visits
for each row execute function public.clay_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Clay Trophy, for finishing a maths set on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('clay-trophy', 'clay', 'Golden Clay Trophy', 'Finish a Clay Brigade maths set on 20 different days.', 'trophy', 'once', null, 662);

create function public.clay_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'clay-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Clay Brigade trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.clay_saves
for each row
execute function public.clay_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.clay_load(uuid), public.clay_open_visit(uuid), public.clay_start(uuid, text, jsonb),
  public.clay_claim(uuid, text, integer, boolean, text), public.clay_save(uuid, integer, jsonb),
  public.teacher_set_clay(boolean, uuid), public.clay_counts(uuid), public.clay_point_rules(), public.clay_players_list(),
  public.clay_last_played(uuid), public.teacher_clay_student(uuid), public.clay_quest_tally(),
  public.clay_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_clay(boolean, uuid), public.teacher_clay_student(uuid) to authenticated;
grant execute on function
  public.clay_load(uuid), public.clay_open_visit(uuid), public.clay_start(uuid, text, jsonb),
  public.clay_claim(uuid, text, integer, boolean, text), public.clay_save(uuid, integer, jsonb)
to service_role;

-- ---- Daily limit ------------------------------------------------------------------------------------------------

-- Marches a day (MARCHES_A_DAY, shared/clay/config.ts): on the teacher's Unlimited today list, and one of the games a Century
-- Chest's Bonus Turns Day can go to (mirrors UNLIMITED_GAMES in shared/unlimited.ts).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''blocky'', ',
  E'''blocky'', ''clay'', '
]]);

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
    'match',
    'doodle',
    'crayon',
    'tanks',
    'parkour',
    'hockey',
    'moon',
    'wand',
    'whisker',
    'cranky',
    'attic',
    'safari',
    'discdogs',
    'citty',
    'golf',
    'blocky', 'clay',
    'halfpipe',
    'hotair',
    'kaiju',
    'menagerie',
    'pulsegrid',
    'quimble',
    'roadster',
    'rugby',
    'wobble',
    'salvage',
    'hearthlight',
    'hivebound',
    'mist'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---- Leaderboards (docs/game-guide/11-leaderboards.md) ----------------------------------------------------------------

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('clay', 'popped', 1, 'Toys popped', '💥', 'toys', 1, 0, false, 'clay_saves', 'stash', array['text', 'claybrigade.meta', 'stats', 'kills'], 'max', 1, 10000000,
   'All the red clay toys you have ever popped.'),
  ('clay', 'coins', 2, 'Most coins', '🪙', 'coins', 1, 0, false, 'clay_saves', 'stash', array['text', 'claybrigade.meta', 'bestCoins'], 'max', 1, 1000000,
   'The most coins you won in one march.'),
  ('clay', 'recruit', 3, 'Fastest Recruit win', '⏱️', 'time', 1, 0, true, 'clay_saves', 'stash', array['text', 'claybrigade.meta', 'bestTime'], 'min', 60, 7200,
   'Your quickest win on Recruit in The March.'),
  ('clay', 'endless', 4, 'Endless stage', '🏰', 'stages', 1, 0, false, 'clay_saves', 'stash', array['text', 'claybrigade.meta', 'bestEndless'], 'max', 1, 100000,
   'The furthest stage you reached in Endless.');

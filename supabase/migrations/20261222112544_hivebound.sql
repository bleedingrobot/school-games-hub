-- Hivebound (a cozy 3D bee game: fly hex to hex, gather, befriend wild bees, build the Queen's hive; from zernonia's MIT
-- Hivebound, id hivebound): the server side and the hub. Copied from Doodle Drive (20261220224048_doodle.sql).
--
-- 1. hivebound_saves: one row a pupil. The game's own save ({ text }: the island, journal, hive and colony, packed small;
--    decides nothing that counts) with its version, the tallies the server keeps as it marks answers (Busy Buzzes, shy bees
--    coaxed back and golden pollen bonuses won, maths sets finished, days with one) and pouches flown home (counted at most
--    one every 20 seconds, and NZ days with one). Only the `hivebound` server function writes it.
-- 2. hivebound_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in hivebound_saves).
-- 3. The switch (per class): app_settings.hivebound_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair (pouches home), the Golden Honeycomb Trophy. Not a season
--    game. The Queen's story is one new request a day (Unlimited today and Bonus Turns Days lift it).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.hivebound_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  buzz integer not null default 0 check (buzz >= 0),
  shy integer not null default 0 check (shy >= 0),
  golden integer not null default 0 check (golden >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.hivebound_visits (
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
create unique index hivebound_visits_seed on public.hivebound_visits (player, seed);
create index hivebound_visits_by_player on public.hivebound_visits (player, started_at);
create index hivebound_visits_open on public.hivebound_visits (player) where open;

alter table public.hivebound_saves enable row level security;
alter table public.hivebound_visits enable row level security;
revoke all on public.hivebound_saves, public.hivebound_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.hivebound_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('buzz', t.buzz, 'shy', t.shy, 'golden', t.golden,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.hivebound_saves t where t.player = hivebound_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.hivebound_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.hivebound_visits v where v.player = hivebound_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.hivebound_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.hivebound_visits v where v.player = hivebound_start.player and v.seed = hivebound_start.seed) then
    return false;
  end if;
  update public.hivebound_visits v set open = false where v.player = hivebound_start.player and v.open;
  delete from public.hivebound_visits v
  where v.player = hivebound_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.hivebound_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.hivebound_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('buzz', 'shy', 'golden') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.hivebound_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = hivebound_claim.player and t.seed = hivebound_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.hivebound_saves as s (player) values (hivebound_claim.player) on conflict on constraint hivebound_saves_pkey do nothing;
  update public.hivebound_saves s
  set buzz = s.buzz + case when right_answer and activity = 'buzz' then 1 else 0 end,
      shy = s.shy + case when right_answer and activity = 'shy' then 1 else 0 end,
      golden = s.golden + case when right_answer and activity = 'golden' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = hivebound_claim.player;

  if done then
    update public.hivebound_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by hivebound_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from hivebound_load).
create function public.hivebound_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 60000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.hivebound_saves (player, stash) values (player, stash)
    on conflict on constraint hivebound_saves_pkey do nothing;
  else
    update public.hivebound_saves t
    set stash = hivebound_save.stash, version = t.version + 1, updated_at = now()
    where t.player = hivebound_save.player and t.version = hivebound_save.version;
  end if;
  return found;
end;
$$;

-- Counts a pouch flown home if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 20 000 ms).
create function public.hivebound_finish(player uuid, gap_ms integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  if gap_ms is null or gap_ms < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.hivebound_saves as s (player) values (hivebound_finish.player) on conflict on constraint hivebound_saves_pkey do nothing;
  update public.hivebound_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = hivebound_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column hivebound_enabled boolean not null default true;

create function public.teacher_set_hivebound(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Hivebound setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set hivebound_enabled = teacher_set_hivebound.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.hivebound_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'hivebound_buzz_maths_right', t.buzz, 'hivebound_shy_maths_right', t.shy, 'hivebound_golden_maths_right', t.golden,
    'hivebound_visits', t.visits, 'hivebound_finishes', t.finishes, 'hivebound_finish_days', t.finish_days)
    from public.hivebound_saves t where t.player = who),
    jsonb_build_object('hivebound_buzz_maths_right', 0, 'hivebound_shy_maths_right', 0, 'hivebound_golden_maths_right', 0,
                       'hivebound_visits', 0, 'hivebound_finishes', 0, 'hivebound_finish_days', 0))
$$;

create function public.hivebound_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.hivebound_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.hivebound_saves t
$$;

create function public.hivebound_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.hivebound_saves t where t.player = hivebound_last_played.player))
  from public.hivebound_visits v where v.player = hivebound_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('hivebound', 'hivebound_enabled', 'public.hivebound_counts(uuid)', 'public.hivebound_point_rules()',
  'public.hivebound_players_list()', null, 'public.hivebound_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('hivebound_buzz_maths_right'), ('hivebound_shy_maths_right'), ('hivebound_golden_maths_right'),
       ('hivebound_visits'), ('hivebound_finishes'), ('hivebound_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('hivebound-first', 'hivebound', 'First Delivery', '🍯', 'hivebound_finishes', 1, 1, 'Fly a pouch home to the hive.', 1),
  ('hivebound-buzz1', 'hivebound', 'Busy Buzz', '⚡', 'hivebound_buzz_maths_right', 1, 2, 'Win a Busy Buzz with a right answer.', 1),
  ('hivebound-shy3', 'hivebound', 'Bee Whisperer', '🐝', 'hivebound_shy_maths_right', 3, 3, 'Coax 3 shy bees back.', 1),
  ('hivebound-golden4', 'hivebound', 'Golden Finder', '✨', 'hivebound_golden_maths_right', 4, 4, 'Find more golden pollen 4 times.', 2),
  ('hivebound-finishes50', 'hivebound', 'Honey Runner', '🏡', 'hivebound_finishes', 50, 5, 'Fly pouches home 50 times.', 2),
  ('hivebound-buzz25', 'hivebound', 'Buzz Champion', '🚀', 'hivebound_buzz_maths_right', 25, 6, 'Win 25 Busy Buzzes.', 2),
  ('hivebound-visits25', 'hivebound', 'Hive Scholar', '🎓', 'hivebound_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('hivebound-days10', 'hivebound', 'Hive Days', '☀️', 'hivebound_finish_days', 10, 8, 'Fly a pouch home on 10 different days.', 3);

-- ---------------------------------------------------------------------------
-- The game's board (docs/game-guide/11-leaderboards.md): stash.bests is kept by the hub page, pouches by the server.
-- ---------------------------------------------------------------------------

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('hivebound', 'explored', 1, 'Island explorer', '🗺️', 'hexes', 1, 0, false, 'hivebound_saves', 'stash', array['bests', 'explored'], 'max', 1, 3500,
   'The most hexes you have uncovered on the island.'),
  ('hivebound', 'friends', 2, 'Biggest bee family', '🐝', 'bees', 1, 0, false, 'hivebound_saves', 'stash', array['bests', 'friends'], 'max', 1, 20,
   'The most bee friends living in your hive at once.'),
  ('hivebound', 'flown', 3, 'Furthest flown', '🪽', 'hexes', 1, 0, false, 'hivebound_saves', 'stash', array['bests', 'flown'], 'max', 1, 500000,
   'How many hexes you have flown altogether.'),
  ('hivebound', 'pouches', 4, 'Pouches flown home', '🍯', 'pouches', 1, 0, false, 'hivebound_saves', 'finishes', '{}', 'max', 1, 100000,
   'How many pouches you have flown back to the hive.');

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

-- The Progress tab's "Other games" column: pouches flown home.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''hivebound'', pb.finishes, pb.updated_at\n'
  || E'        from public.hivebound_saves pb join students s on s.id = pb.player\n'
]]);

-- The Queen's story is one new request a day (shared/hivebound/config.ts, counted in the game's own save; the server tells
-- the game today's allowance from settings_of), so Unlimited today and a Century Chest Bonus Turns Day work here too.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''salvage'', ''hearthlight'')',
  E'''salvage'', ''hearthlight'', ''hivebound'')'
]]);

-- The newest body (20261222092059_daily_turns_more_games.sql) plus hivebound, made whole.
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
    'blocky',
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
    'hivebound'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_hivebound_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('buzz', t.buzz, 'shy', t.shy, 'golden', t.golden,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.hivebound_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261220224048_doodle.sql; shared/quests/kinds.ts has the same list):
--   hivebound-daily  fly a pouch home 5 times on 5 of 7 days      hivebound-total  fly a pouch home 20 times in the week
-- A pouch counts when hivebound_finish counts it (at most one every 20 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('hivebound-daily', 'hivebound_enabled', 530, 'days', 'hivebound_finishes', 5),
  ('hivebound-total', 'hivebound_enabled', 531, 'total', 'hivebound_finishes', 20);

create function public.hivebound_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'hivebound_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Hivebound quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.hivebound_saves
for each row execute function public.hivebound_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Honeycomb Trophy, for flying a pouch home on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('hivebound-trophy', 'hivebound', 'Golden Honeycomb Trophy', 'Fly a pouch home on 20 different days.', 'trophy', 'once', null, 670);

create function public.hivebound_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'hivebound-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Hivebound trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.hivebound_saves
for each row
execute function public.hivebound_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.hivebound_load(uuid), public.hivebound_open_visit(uuid), public.hivebound_start(uuid, text, jsonb),
  public.hivebound_claim(uuid, text, integer, boolean, text), public.hivebound_save(uuid, integer, jsonb), public.hivebound_finish(uuid, integer),
  public.teacher_set_hivebound(boolean, uuid), public.hivebound_counts(uuid), public.hivebound_point_rules(), public.hivebound_players_list(),
  public.hivebound_last_played(uuid), public.teacher_hivebound_student(uuid), public.hivebound_quest_tally(),
  public.hivebound_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_hivebound(boolean, uuid), public.teacher_hivebound_student(uuid) to authenticated;
grant execute on function
  public.hivebound_load(uuid), public.hivebound_open_visit(uuid), public.hivebound_start(uuid, text, jsonb),
  public.hivebound_claim(uuid, text, integer, boolean, text), public.hivebound_save(uuid, integer, jsonb), public.hivebound_finish(uuid, integer)
to service_role;

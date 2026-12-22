-- Spellbound Orbit (wizard tower-defence game, id orbit): the server side and the hub (docs/ORBIT-PLAN.md).
-- Copied from Blob Knight (20261222194829_blob.sql). A level is one night.
--
-- 1. orbit_saves: one row a pupil. The game's own save ({ text }: stars, crystals, wizards, Spellbook, best Long Night: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (Starlights, mends, Second
--    Dawns, wizards invited, double relics, double crystals, maths sets, days with one), and the levels: the highest one
--    won (they open strictly in order), the new ones won today (3 on the first day, then 1 a NZ day: the server function says
--    how many), and the wins counted. Only the `orbit` server function writes it.
-- 2. orbit_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in orbit_saves).
-- 3. The switch (per class): app_settings.orbit_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (nights won), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Sky Guardian Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.orbit_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  heal integer not null default 0 check (heal >= 0),
  revive integer not null default 0 check (revive >= 0),
  hero integer not null default 0 check (hero >= 0),
  relic integer not null default 0 check (relic >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 20),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.orbit_visits (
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
create unique index orbit_visits_seed on public.orbit_visits (player, seed);
create index orbit_visits_by_player on public.orbit_visits (player, started_at);
create index orbit_visits_open on public.orbit_visits (player) where open;

alter table public.orbit_saves enable row level security;
alter table public.orbit_visits enable row level security;
revoke all on public.orbit_saves, public.orbit_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.orbit_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'relic', t.relic,
                                                                  'bonus', t.bonus, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.orbit_saves t where t.player = orbit_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.orbit_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.orbit_visits v where v.player = orbit_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.orbit_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.orbit_visits v where v.player = orbit_start.player and v.seed = orbit_start.seed) then
    return false;
  end if;
  update public.orbit_visits v set open = false where v.player = orbit_start.player and v.open;
  delete from public.orbit_visits v
  where v.player = orbit_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.orbit_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.orbit_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'heal', 'revive', 'hero', 'relic', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.orbit_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = orbit_claim.player and t.seed = orbit_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.orbit_saves as s (player) values (orbit_claim.player) on conflict on constraint orbit_saves_pkey do nothing;
  update public.orbit_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      heal = s.heal + case when right_answer and activity = 'heal' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      hero = s.hero + case when right_answer and activity = 'hero' then 1 else 0 end,
      relic = s.relic + case when right_answer and activity = 'relic' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = orbit_claim.player;

  if done then
    update public.orbit_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by orbit_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from orbit_load).
create function public.orbit_save(player uuid, version integer, stash jsonb)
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
    insert into public.orbit_saves (player, stash) values (player, stash)
    on conflict on constraint orbit_saves_pkey do nothing;
  else
    update public.orbit_saves t
    set stash = orbit_save.stash, version = t.version + 1, updated_at = now()
    where t.player = orbit_save.player and t.version = orbit_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a night not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.orbit_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.orbit_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 20 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.orbit_saves as s (player) values (orbit_finish.player) on conflict on constraint orbit_saves_pkey do nothing;
  select * into t from public.orbit_saves s where s.player = orbit_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := orbit_finish.level = t.level + 1;
  if orbit_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.orbit_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then orbit_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = orbit_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.orbit_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orbit_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Spellbound Orbit' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column orbit_enabled boolean not null default true;

create function public.teacher_set_orbit(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Spellbound Orbit setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set orbit_enabled = teacher_set_orbit.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and nights are effort.
create function public.orbit_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'orbit_power_maths_right', t.power, 'orbit_heal_maths_right', t.heal, 'orbit_revive_maths_right', t.revive,
    'orbit_hero_maths_right', t.hero, 'orbit_relic_maths_right', t.relic, 'orbit_bonus_maths_right', t.bonus,
    'orbit_visits', t.visits, 'orbit_days', t.days, 'orbit_finishes', t.finishes, 'orbit_finish_days', t.finish_days,
    'orbit_nights', t.level)
    from public.orbit_saves t where t.player = who),
    jsonb_build_object('orbit_power_maths_right', 0, 'orbit_heal_maths_right', 0, 'orbit_revive_maths_right', 0,
                       'orbit_hero_maths_right', 0, 'orbit_relic_maths_right', 0, 'orbit_bonus_maths_right', 0,
                       'orbit_visits', 0, 'orbit_days', 0, 'orbit_finishes', 0, 'orbit_finish_days', 0, 'orbit_nights', 0))
$$;

create function public.orbit_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.orbit_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.orbit_saves t
$$;

create function public.orbit_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.orbit_saves t where t.player = orbit_last_played.player))
  from public.orbit_visits v where v.player = orbit_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('orbit', 'orbit_enabled', 'public.orbit_counts(uuid)', 'public.orbit_point_rules()',
  'public.orbit_players_list()', null, 'public.orbit_last_played(uuid)', true, 'public.orbit_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('orbit', 'long', 1, 'Longest Long Night', '🌌', 'waves', 1, 0, false, 'orbit_saves', 'stash', array['text', 'orbit.save', 'long'], 'max', 1, 500,
   'The furthest wave you reached in one Long Night.'),
  ('orbit', 'most', 2, 'Most popped in one go', '💥', 'foes', 1, 0, false, 'orbit_saves', 'stash', array['text', 'orbit.save', 'most'], 'max', 1, 100000,
   'The most foes popped in one night or one Long Night.'),
  ('orbit', 'stars', 3, 'Night stars', '⭐', 'stars', 1, 0, false, 'orbit_saves', 'stash', array['text', 'orbit.save', 'stars'], 'max', 1, 60,
   'Stars won on the 20 nights, 3 each.'),
  ('orbit', 'grump', 4, 'Fastest King Grump', '⏱️', 'time', 0.001, 1, true, 'orbit_saves', 'stash', array['text', 'orbit.save', 'times', '4'], 'min', 15000, 3600000,
   'Your quickest fighting time on night 4, King Grump.');

insert into public.achievement_measures (measure)
values ('orbit_power_maths_right'), ('orbit_heal_maths_right'), ('orbit_revive_maths_right'), ('orbit_hero_maths_right'), ('orbit_relic_maths_right'),
       ('orbit_bonus_maths_right'), ('orbit_visits'), ('orbit_days'), ('orbit_finishes'), ('orbit_finish_days'), ('orbit_nights');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('orbit-first', 'orbit', 'First Night', '🌙', 'orbit_nights', 1, 1, 'Win your first night.', 1),
  ('orbit-power5', 'orbit', 'Starlight', '🌟', 'orbit_power_maths_right', 5, 2, 'Win Starlight 5 times.', 1),
  ('orbit-revive1', 'orbit', 'A New Day', '🌅', 'orbit_revive_maths_right', 1, 3, 'Wake a worn-out planet with Second Dawn.', 1),
  ('orbit-bonus5', 'orbit', 'Crystal Catcher', '💎', 'orbit_bonus_maths_right', 5, 4, 'Double your crystals 5 times.', 1),
  ('orbit-night8', 'orbit', 'Moon Keeper', '🌕', 'orbit_nights', 8, 5, 'Win 8 nights, up to Big Peeper.', 2),
  ('orbit-relic10', 'orbit', 'Two Is Better', '✨', 'orbit_relic_maths_right', 10, 6, 'Win two relics at once 10 times.', 2),
  ('orbit-hero5', 'orbit', 'Full Circle', '🧙', 'orbit_hero_maths_right', 5, 7, 'Invite all 5 new wizards.', 2),
  ('orbit-days10', 'orbit', 'Ten Starry Nights', '📅', 'orbit_finish_days', 10, 8, 'Win a night on 10 different days.', 2),
  ('orbit-bonus30', 'orbit', 'Crystal Mountain', '🏔️', 'orbit_bonus_maths_right', 30, 9, 'Double your crystals 30 times.', 3),
  ('orbit-night20', 'orbit', 'Every Planet Safe', '🌌', 'orbit_nights', 20, 10, 'Win all 20 nights.', 3);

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

-- Unlimited today and Century Chest Bonus Turns Days (mirrors UNLIMITED_GAMES): one more id after 'hearthlight', by exact
-- edit, so games going live the same week don't undo each other.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''hearthlight''', E'''hearthlight'', ''orbit'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''orbit'''
]]);

-- The Progress tab's "Other games" column: nights won (the highest level finished).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''orbit'', ps.level, ps.updated_at\n'
  || E'        from public.orbit_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_orbit_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'relic', t.relic, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.orbit_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/orbit/hub.ts has the same list):
--   orbit-daily  win 1 night on 5 of 7 days      orbit-total  win 8 nights in the week
-- A level counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('orbit-daily', 'orbit_enabled', 642, 'days', 'orbit_finishes', 1),
  ('orbit-total', 'orbit_enabled', 643, 'total', 'orbit_finishes', 8);

create function public.orbit_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'orbit_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Spellbound Orbit quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.orbit_saves
for each row execute function public.orbit_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Sky Guardian Trophy, for winning all 20 nights.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('orbit-trophy', 'orbit', 'Sky Guardian Trophy', 'Win all 20 nights in Spellbound Orbit.', 'trophy', 'once', null, 786);

create function public.orbit_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 20 and (tg_op = 'INSERT' or old.level < 20) then
    perform public.award_trophy(new.player, 'orbit-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Spellbound Orbit trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.orbit_saves
for each row
execute function public.orbit_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.orbit_load(uuid), public.orbit_open_visit(uuid), public.orbit_start(uuid, text, jsonb),
  public.orbit_claim(uuid, text, integer, boolean, text), public.orbit_save(uuid, integer, jsonb),
  public.teacher_set_orbit(boolean, uuid), public.orbit_counts(uuid), public.orbit_point_rules(), public.orbit_players_list(),
  public.orbit_last_played(uuid), public.teacher_orbit_student(uuid), public.orbit_quest_tally(),
  public.orbit_save_trophies(), public.orbit_finish(uuid, integer, integer, integer), public.orbit_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_orbit(boolean, uuid), public.teacher_orbit_student(uuid) to authenticated;
grant execute on function
  public.orbit_load(uuid), public.orbit_open_visit(uuid), public.orbit_start(uuid, text, jsonb),
  public.orbit_claim(uuid, text, integer, boolean, text), public.orbit_save(uuid, integer, jsonb),
  public.orbit_finish(uuid, integer, integer, integer)
to service_role;

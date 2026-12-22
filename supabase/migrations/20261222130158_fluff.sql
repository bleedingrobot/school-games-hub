-- Fists of Fluff (teddy-bear beat 'em up toy rescue, id fluff): the server side and the hub (docs/FLUFF-PLAN.md).
-- Copied from Magic Star Adventure (20261222062313_magicstar.sql), with the level count from Crayon Contraptions.
--
-- 1. fluff_saves: one row a pupil. The game's own save ({ text }: stars, buttons, upgrades, heroes, settings: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (Super Fluffs, patch ups,
--    stand ups, heroes unlocked, gold ribbons, maths sets, days with one), and the levels: the highest one finished
--    (they open strictly in order), the new ones finished today (2 a NZ day), and the finishes counted. Only the `fluff`
--    server function writes it.
-- 2. fluff_visits: one row a maths set (one go: five maths moments). Its seed, the questions as the server made them
--    (way A: pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits
--    over 60 days old go (the tallies stay in fluff_saves).
-- 3. The switch (per class): app_settings.fluff_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block (toys rescued), Unlimited today and Bonus Turns Days, "Reset my turns",
--    a class quest pair, the Golden Button Trophy. Not a season game.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.fluff_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  heal integer not null default 0 check (heal >= 0),
  revive integer not null default 0 check (revive >= 0),
  hero integer not null default 0 check (hero >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  level integer not null default 0 check (level between 0 and 36),
  level_day date,
  level_today integer not null default 0 check (level_today >= 0),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_day date,
  last_finish_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.fluff_visits (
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
create unique index fluff_visits_seed on public.fluff_visits (player, seed);
create index fluff_visits_by_player on public.fluff_visits (player, started_at);
create index fluff_visits_open on public.fluff_visits (player) where open;

alter table public.fluff_saves enable row level security;
alter table public.fluff_visits enable row level security;
revoke all on public.fluff_saves, public.fluff_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies, level, levelDay, levelToday } or null if they've never played.
create function public.fluff_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero,
                                                                  'bonus', t.bonus, 'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days),
                                    'level', t.level, 'levelDay', t.level_day, 'levelToday', t.level_today)
          from public.fluff_saves t where t.player = fluff_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.fluff_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.fluff_visits v where v.player = fluff_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.fluff_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.fluff_visits v where v.player = fluff_start.player and v.seed = fluff_start.seed) then
    return false;
  end if;
  update public.fluff_visits v set open = false where v.player = fluff_start.player and v.open;
  delete from public.fluff_visits v
  where v.player = fluff_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.fluff_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.fluff_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'heal', 'revive', 'hero', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.fluff_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = fluff_claim.player and t.seed = fluff_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.fluff_saves as s (player) values (fluff_claim.player) on conflict on constraint fluff_saves_pkey do nothing;
  update public.fluff_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      heal = s.heal + case when right_answer and activity = 'heal' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      hero = s.hero + case when right_answer and activity = 'hero' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = fluff_claim.player;

  if done then
    update public.fluff_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by fluff_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from fluff_load).
create function public.fluff_save(player uuid, version integer, stash jsonb)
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
    insert into public.fluff_saves (player, stash) values (player, stash)
    on conflict on constraint fluff_saves_pkey do nothing;
  else
    update public.fluff_saves t
    set stash = fluff_save.stash, version = t.version + 1, updated_at = now()
    where t.player = fluff_save.player and t.version = fluff_save.version;
  end if;
  return found;
end;
$$;

-- A finished level, checked and counted in one step (the row is locked, so two calls at once can't both slip through).
-- `allowed`: new levels allowed today (null: unlimited). { result, level, used }:
--   order: a level not open yet. today: a new level but today's are used up. soon: under gap_ms since the last counted one
--   (nothing changes). ok: counted; a new level raises `level` and today's count. Replays are free.
create function public.fluff_finish(player uuid, level integer, gap_ms integer, allowed integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
  t public.fluff_saves%rowtype;
  used integer;
  fresh boolean;
  outcome text := 'ok';
begin
  perform public.gem_keep_check_player(player);
  if level is null or level < 1 or level > 36 or gap_ms is null or gap_ms < 0 or allowed < 0 then
    raise exception 'That finish is not right.' using errcode = '22023';
  end if;
  insert into public.fluff_saves as s (player) values (fluff_finish.player) on conflict on constraint fluff_saves_pkey do nothing;
  select * into t from public.fluff_saves s where s.player = fluff_finish.player for update;
  used := case when t.level_day = today then t.level_today else 0 end;
  fresh := fluff_finish.level = t.level + 1;
  if fluff_finish.level > t.level + 1 then
    outcome := 'order';
  elsif fresh and allowed is not null and used >= allowed then
    outcome := 'today';
  elsif t.last_finish_at is not null and t.last_finish_at > now() - make_interval(secs => gap_ms / 1000.0) then
    outcome := 'soon';
  else
    if fresh then
      used := used + 1;
    end if;
    update public.fluff_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        level = case when fresh then fluff_finish.level else s.level end,
        level_day = case when fresh then today else s.level_day end,
        level_today = case when fresh then used else s.level_today end,
        updated_at = now()
    where s.player = fluff_finish.player
    returning * into t;
  end if;
  return jsonb_build_object('result', outcome, 'level', t.level, 'used', used);
end;
$$;

-- "Reset my turns": today's new levels back to 0.
create function public.fluff_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.fluff_saves t set level_today = 0 where t.player = who and t.level_today > 0;
  return case when found then 'Fists of Fluff' end;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column fluff_enabled boolean not null default true;

create function public.teacher_set_fluff(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Fists of Fluff setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set fluff_enabled = teacher_set_fluff.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes, days and toys are effort.
create function public.fluff_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'fluff_power_maths_right', t.power, 'fluff_heal_maths_right', t.heal, 'fluff_revive_maths_right', t.revive,
    'fluff_hero_maths_right', t.hero, 'fluff_bonus_maths_right', t.bonus,
    'fluff_visits', t.visits, 'fluff_days', t.days, 'fluff_finishes', t.finishes, 'fluff_finish_days', t.finish_days,
    'fluff_rescued', t.level)
    from public.fluff_saves t where t.player = who),
    jsonb_build_object('fluff_power_maths_right', 0, 'fluff_heal_maths_right', 0, 'fluff_revive_maths_right', 0,
                       'fluff_hero_maths_right', 0, 'fluff_bonus_maths_right', 0,
                       'fluff_visits', 0, 'fluff_days', 0, 'fluff_finishes', 0, 'fluff_finish_days', 0, 'fluff_rescued', 0))
$$;

create function public.fluff_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.fluff_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.fluff_saves t
$$;

create function public.fluff_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.fluff_saves t where t.player = fluff_last_played.player))
  from public.fluff_visits v where v.player = fluff_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements, turns_reset_fn)
values ('fluff', 'fluff_enabled', 'public.fluff_counts(uuid)', 'public.fluff_point_rules()',
  'public.fluff_players_list()', null, 'public.fluff_last_played(uuid)', true, 'public.fluff_reset_turns(uuid)');

-- What the Game boards tab ranks, from the game's own save (docs/game-guide/11-leaderboards.md).
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('fluff', 'run', 1, 'Longest run of bops', '🥊', 'bops', 1, 0, false, 'fluff_saves', 'stash', array['text', 'fluff.save', 'bestRun'], 'max', 1, 2000,
   'The most bops in a row without stopping for a rest.'),
  ('fluff', 'cheered', 2, 'Toys cheered up', '💗', 'toys', 1, 0, false, 'fluff_saves', 'stash', array['text', 'fluff.save', 'cheered'], 'max', 1, 200000,
   'All the grumpy toys you have cheered up.'),
  ('fluff', 'stars', 3, 'Most stars', '⭐', 'stars', 1, 0, false, 'fluff_saves', 'stash', array['text', 'fluff.save', 'starTotal'], 'max', 1, 108,
   'Stars from every level. There are 3 in each.'),
  ('fluff', 'ratty', 4, 'Fastest King Ratty', '⏱️', 'time', 0.001, 1, true, 'fluff_saves', 'stash', array['text', 'fluff.save', 'times', '6'], 'min', 8000, 3600000,
   'Your quickest time on level 6, King Ratty.');

insert into public.achievement_measures (measure)
values ('fluff_power_maths_right'), ('fluff_heal_maths_right'), ('fluff_revive_maths_right'), ('fluff_hero_maths_right'),
       ('fluff_bonus_maths_right'), ('fluff_visits'), ('fluff_days'), ('fluff_finishes'), ('fluff_finish_days'), ('fluff_rescued');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('fluff-first', 'fluff', 'First Rescue', '🧸', 'fluff_rescued', 1, 1, 'Rescue your first lost toy.', 1),
  ('fluff-power5', 'fluff', 'Super Fluff', '💪', 'fluff_power_maths_right', 5, 2, 'Win Super Fluff 5 times.', 1),
  ('fluff-revive1', 'fluff', 'Back on Your Paws', '🐾', 'fluff_revive_maths_right', 1, 3, 'Stand up again after being knocked down.', 1),
  ('fluff-bonus5', 'fluff', 'Ribbon Starter', '🎀', 'fluff_bonus_maths_right', 5, 4, 'Win 5 gold ribbons.', 1),
  ('fluff-level6', 'fluff', 'Toy Town Hero', '🏘️', 'fluff_rescued', 6, 5, 'Rescue 6 lost toys.', 2),
  ('fluff-level18', 'fluff', 'Halfway Home', '🏡', 'fluff_rescued', 18, 6, 'Rescue 18 lost toys.', 2),
  ('fluff-hero3', 'fluff', 'The Fluff Squad', '🤝', 'fluff_hero_maths_right', 3, 7, 'Unlock 3 heroes.', 2),
  ('fluff-days10', 'fluff', 'Rescue Days', '📅', 'fluff_finish_days', 10, 8, 'Finish a level on 10 different days.', 2),
  ('fluff-bonus30', 'fluff', 'Ribbon Champion', '🏅', 'fluff_bonus_maths_right', 30, 9, 'Win 30 gold ribbons.', 3),
  ('fluff-level36', 'fluff', 'Everyone Home', '🎉', 'fluff_rescued', 36, 10, 'Rescue all 36 lost toys.', 3);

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
  E'''hearthlight''', E'''hearthlight'', ''fluff'''
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[
  E'''hearthlight''', E'''hearthlight'', ''fluff'''
]]);

-- The Progress tab's "Other games" column: toys rescued (the highest level finished).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''fluff'', ps.level, ps.updated_at\n'
  || E'        from public.fluff_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_fluff_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'level', t.level, 'lastPlayed', t.updated_at)
          from public.fluff_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/quests/kinds.ts has the same list):
--   fluff-daily  finish 1 level on 5 of 7 days      fluff-total  finish 10 levels in the week
-- A level counts when the server counts the finish (replays count).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('fluff-daily', 'fluff_enabled', 546, 'days', 'fluff_finishes', 1),
  ('fluff-total', 'fluff_enabled', 547, 'total', 'fluff_finishes', 10);

create function public.fluff_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, 'fluff_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a Fists of Fluff quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.fluff_saves
for each row execute function public.fluff_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Button Trophy, for rescuing all 36 toys.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('fluff-trophy', 'fluff', 'Golden Button Trophy', 'Rescue all 36 lost toys in Fists of Fluff.', 'trophy', 'once', null, 683);

create function public.fluff_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.level >= 36 and (tg_op = 'INSERT' or old.level < 36) then
    perform public.award_trophy(new.player, 'fluff-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Fists of Fluff trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of level on public.fluff_saves
for each row
execute function public.fluff_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.fluff_load(uuid), public.fluff_open_visit(uuid), public.fluff_start(uuid, text, jsonb),
  public.fluff_claim(uuid, text, integer, boolean, text), public.fluff_save(uuid, integer, jsonb),
  public.teacher_set_fluff(boolean, uuid), public.fluff_counts(uuid), public.fluff_point_rules(), public.fluff_players_list(),
  public.fluff_last_played(uuid), public.teacher_fluff_student(uuid), public.fluff_quest_tally(),
  public.fluff_save_trophies(), public.fluff_finish(uuid, integer, integer, integer), public.fluff_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_fluff(boolean, uuid), public.teacher_fluff_student(uuid) to authenticated;
grant execute on function
  public.fluff_load(uuid), public.fluff_open_visit(uuid), public.fluff_start(uuid, text, jsonb),
  public.fluff_claim(uuid, text, integer, boolean, text), public.fluff_save(uuid, integer, jsonb),
  public.fluff_finish(uuid, integer, integer, integer)
to service_role;

-- Wave Riders (3D boat racing on a rolling sea: a cup of 20 races on eleven courses; from Davi's MIT Wave Riders, id waveriders): the
-- server side and the hub. Copied from Overdrive Riot (20261222162644_overdrive.sql).
--
-- 1. waveriders_saves: one row a pupil. The game's own save ({ text }: stars, shells, upgrades, boats, outfits, bests: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (Super Boosts, dolphin tows, gold
--    stars, boats and outfits won, maths sets finished, days with one) and races finished (counted at most one every 40 seconds, and
--    NZ days with one). Only the `waveriders` server function writes it.
-- 2. waveriders_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in waveriders_saves).
-- 3. The switch (per class): app_settings.waveriders_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (races finished), the Wave Cup Trophy. Not a season game.
-- 5. One new cup race a NZ day after the first three: the count lives in the game's own save, the server sends today's
--    allowance from settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the teacher's
--    Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.waveriders_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  rescue integer not null default 0 check (rescue >= 0),
  star integer not null default 0 check (star >= 0),
  unlock integer not null default 0 check (unlock >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.waveriders_visits (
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
create unique index waveriders_visits_seed on public.waveriders_visits (player, seed);
create index waveriders_visits_by_player on public.waveriders_visits (player, started_at);
create index waveriders_visits_open on public.waveriders_visits (player) where open;

alter table public.waveriders_saves enable row level security;
alter table public.waveriders_visits enable row level security;
revoke all on public.waveriders_saves, public.waveriders_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.waveriders_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.waveriders_saves t where t.player = waveriders_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.waveriders_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.waveriders_visits v where v.player = waveriders_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.waveriders_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.waveriders_visits v where v.player = waveriders_start.player and v.seed = waveriders_start.seed) then
    return false;
  end if;
  update public.waveriders_visits v set open = false where v.player = waveriders_start.player and v.open;
  delete from public.waveriders_visits v
  where v.player = waveriders_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.waveriders_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.waveriders_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'rescue', 'star', 'unlock') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.waveriders_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = waveriders_claim.player and t.seed = waveriders_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.waveriders_saves as s (player) values (waveriders_claim.player) on conflict on constraint waveriders_saves_pkey do nothing;
  update public.waveriders_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      unlock = s.unlock + case when right_answer and activity = 'unlock' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = waveriders_claim.player;

  if done then
    update public.waveriders_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by waveriders_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from waveriders_load).
create function public.waveriders_save(player uuid, version integer, stash jsonb)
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
    insert into public.waveriders_saves (player, stash) values (player, stash)
    on conflict on constraint waveriders_saves_pkey do nothing;
  else
    update public.waveriders_saves t
    set stash = waveriders_save.stash, version = t.version + 1, updated_at = now()
    where t.player = waveriders_save.player and t.version = waveriders_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished race if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 40 000 ms).
create function public.waveriders_finish(player uuid, gap_ms integer)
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
  insert into public.waveriders_saves as s (player) values (waveriders_finish.player) on conflict on constraint waveriders_saves_pkey do nothing;
  update public.waveriders_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = waveriders_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column waveriders_enabled boolean not null default true;

create function public.teacher_set_waveriders(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Wave Riders setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set waveriders_enabled = teacher_set_waveriders.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.waveriders_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'waveriders_power_maths_right', t.power, 'waveriders_rescue_maths_right', t.rescue, 'waveriders_star_maths_right', t.star,
    'waveriders_unlock_maths_right', t.unlock,
    'waveriders_visits', t.visits, 'waveriders_finishes', t.finishes, 'waveriders_finish_days', t.finish_days)
    from public.waveriders_saves t where t.player = who),
    jsonb_build_object('waveriders_power_maths_right', 0, 'waveriders_rescue_maths_right', 0, 'waveriders_star_maths_right', 0,
                       'waveriders_unlock_maths_right', 0,
                       'waveriders_visits', 0, 'waveriders_finishes', 0, 'waveriders_finish_days', 0))
$$;

create function public.waveriders_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.waveriders_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.waveriders_saves t
$$;

create function public.waveriders_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.waveriders_saves t where t.player = waveriders_last_played.player))
  from public.waveriders_visits v where v.player = waveriders_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('waveriders', 'waveriders_enabled', 'public.waveriders_counts(uuid)', 'public.waveriders_point_rules()',
  'public.waveriders_players_list()', null, 'public.waveriders_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('waveriders', 'lap', 1, 'Fastest lap', '⏱️', 's', 0.001, 2, true, 'waveriders_saves', 'stash', array['text', 'waveriders.save', 'trial', '0'], 'min', 8000, 600000,
   'Your best Time trial lap of Sunny Lagoon. Everyone rides the same boat.'),
  ('waveriders', 'jump', 2, 'Longest jump', '🚀', 'm', 1, 1, false, 'waveriders_saves', 'stash', array['text', 'waveriders.save', 'jump'], 'max', 1, 2000,
   'The furthest your boat has ever flown, off a ramp or a wave.'),
  ('waveriders', 'shells', 3, 'Shells scooped', '🐚', 'shells', 1, 0, false, 'waveriders_saves', 'stash', array['text', 'waveriders.save', 'gathered'], 'max', 1, 1000000000,
   'All the shells you have ever won, spent or not.'),
  ('waveriders', 'won', 4, 'Races won', '🏁', 'wins', 1, 0, false, 'waveriders_saves', 'stash', array['text', 'waveriders.save', 'won'], 'max', 1, 100000,
   'All the races you have come first in, in the Wave Cup and in Quick race.');

insert into public.achievement_measures (measure)
values ('waveriders_power_maths_right'), ('waveriders_rescue_maths_right'), ('waveriders_star_maths_right'), ('waveriders_unlock_maths_right'),
       ('waveriders_visits'), ('waveriders_finishes'), ('waveriders_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('waveriders-first', 'waveriders', 'First Wave', '🏁', 'waveriders_finishes', 1, 1, 'Finish your first race.', 1),
  ('waveriders-star3', 'waveriders', 'Gold Diver', '⭐', 'waveriders_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('waveriders-power5', 'waveriders', 'Super Splash', '⚡', 'waveriders_power_maths_right', 5, 3, 'Win a Super Boost 5 times.', 1),
  ('waveriders-rescue1', 'waveriders', 'Dolphin Friend', '🐬', 'waveriders_rescue_maths_right', 1, 4, 'Win a dolphin tow with a right answer.', 1),
  ('waveriders-unlock3', 'waveriders', 'New Boat', '🚤', 'waveriders_unlock_maths_right', 3, 5, 'Win 3 new boats or outfits.', 2),
  ('waveriders-finishes25', 'waveriders', 'Sea Legs', '🌊', 'waveriders_finishes', 25, 6, 'Finish 25 races.', 2),
  ('waveriders-days10', 'waveriders', 'Beach Days', '📅', 'waveriders_finish_days', 10, 7, 'Finish a race on 10 different days.', 2),
  ('waveriders-star20', 'waveriders', 'Star of the Sea', '🌟', 'waveriders_star_maths_right', 20, 8, 'Win all 20 gold stars.', 3),
  ('waveriders-unlock17', 'waveriders', 'Full Harbour', '⚓', 'waveriders_unlock_maths_right', 17, 9, 'Win all 17 new boats and outfits.', 3);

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

-- The Progress tab's "Other games" column: races finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''waveriders'', pb.finishes, pb.updated_at\n'
  || E'        from public.waveriders_saves pb join students s on s.id = pb.player\n'
]]);

-- One new cup race a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''waveriders'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''waveriders''']]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_waveriders_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.waveriders_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222162644_overdrive.sql; shared/quests/kinds.ts has the same list):
--   waveriders-daily  finish 2 races on 5 of 7 days      waveriders-total  finish 12 races in the week
-- A race counts when waveriders_finish counts it (any place, time trials too; at most one every 40 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('waveriders-daily', 'waveriders_enabled', 632, 'days', 'waveriders_finishes', 2),
  ('waveriders-total', 'waveriders_enabled', 633, 'total', 'waveriders_finishes', 12);

create function public.waveriders_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'waveriders_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Wave Riders quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.waveriders_saves
for each row execute function public.waveriders_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Wave Cup Trophy, for finishing a race on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('waveriders-trophy', 'waveriders', 'Wave Cup Trophy', 'Finish a race on 20 different days.', 'trophy', 'once', null, 770);

create function public.waveriders_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'waveriders-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Wave Riders trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.waveriders_saves
for each row
execute function public.waveriders_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.waveriders_load(uuid), public.waveriders_open_visit(uuid), public.waveriders_start(uuid, text, jsonb),
  public.waveriders_claim(uuid, text, integer, boolean, text), public.waveriders_save(uuid, integer, jsonb), public.waveriders_finish(uuid, integer),
  public.teacher_set_waveriders(boolean, uuid), public.waveriders_counts(uuid), public.waveriders_point_rules(), public.waveriders_players_list(),
  public.waveriders_last_played(uuid), public.teacher_waveriders_student(uuid), public.waveriders_quest_tally(),
  public.waveriders_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_waveriders(boolean, uuid), public.teacher_waveriders_student(uuid) to authenticated;
grant execute on function
  public.waveriders_load(uuid), public.waveriders_open_visit(uuid), public.waveriders_start(uuid, text, jsonb),
  public.waveriders_claim(uuid, text, integer, boolean, text), public.waveriders_save(uuid, integer, jsonb), public.waveriders_finish(uuid, integer)
to service_role;

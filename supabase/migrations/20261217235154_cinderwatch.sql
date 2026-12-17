-- Cinderwatch (the 3D tower defence; id cinderwatch): the server side and the hub (docs/CINDERWATCH-PLAN.md). Built the same
-- way as Falcon Flight (20261217151112_falcon.sql).
--
-- 1. cinderwatch_saves: one row a pupil, their progress as shared/cinderwatch/progress.ts keeps it (lands won, best waves,
--    battles, waves, towers built, monsters beaten, flawless wins). Saved only by the `cinderwatch` server function, and only
--    if its version still matches.
-- 2. cinderwatch_battles: one row a battle started. Its land and the questions as the server made them (way A: pupils never
--    see the answers), the answers marked so far (each once), and once finished what the server checked. A seed is used once
--    per pupil and a battle finishes once. Battles over 60 days old go.
-- 3. The switch (per class): app_settings.cinderwatch_enabled (on to start) and teacher_set_cinderwatch().
-- 4. The hub: hub_games hooks, 10 achievements, 2 trophies, points from the function. Not a season game: New Season keeps the
--    lands.
-- 5. A daily and a weekly class quest (finish battles), counted by a watcher on cinderwatch_battles.
-- 6. Two shared functions get one more line each, by exact edit of their newest body (so nothing another game added is
--    undone; if the text is not found exactly once, nothing changes): teacher_progress_other_games (lands won) and
--    pulse_plays (every finished battle; the game's scored_games rows are left out because only the day's first point
--    battles write one).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.cinderwatch_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.cinderwatch_battles (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  land integer not null check (land between 1 and 5),
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  finished_day date,
  won boolean,
  waves integer check (waves is null or waves between 0 and 5),
  flames integer check (flames is null or flames between 0 and 20),
  slain integer check (slain is null or slain >= 0),
  right_count integer check (right_count is null or right_count >= 0),
  wrong_count integer check (wrong_count is null or wrong_count >= 0),
  points integer check (points is null or points >= 0)
);
create unique index cinderwatch_battles_seed on public.cinderwatch_battles (player, seed);
create index cinderwatch_battles_by_player on public.cinderwatch_battles (player, started_at);

alter table public.cinderwatch_saves enable row level security;
alter table public.cinderwatch_battles enable row level security;
revoke all on public.cinderwatch_saves, public.cinderwatch_battles from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

create function public.cinderwatch_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'version', t.version)
          from public.cinderwatch_saves t where t.player = cinderwatch_load.player);
end;
$$;

-- Battles the pupil finished on an NZ day.
create function public.cinderwatch_finished_today(player uuid, day date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.cinderwatch_battles b where b.player = cinderwatch_finished_today.player and b.finished_day = day
$$;

-- Keeps a new battle and closes any other open one. False if the pupil has used this seed before.
create function public.cinderwatch_start(player uuid, seed text, land integer, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or land is null or land not between 1 and 5 then
    raise exception 'That battle is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.cinderwatch_battles b where b.player = cinderwatch_start.player and b.seed = cinderwatch_start.seed) then
    return false;
  end if;
  update public.cinderwatch_battles b set open = false where b.player = cinderwatch_start.player and b.open;
  delete from public.cinderwatch_battles b
  where b.player = cinderwatch_start.player and not b.open and b.started_at < now() - interval '60 days';
  insert into public.cinderwatch_battles (player, seed, land, questions) values (player, seed, land, questions);
  return true;
end;
$$;

-- One of the pupil's battles by its seed (with the questions: the server function only), or null if it isn't theirs.
create function public.cinderwatch_battle(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('land', b.land, 'questions', b.questions, 'marks', b.marks, 'open', b.open,
                            'startedAt', floor(extract(epoch from b.started_at) * 1000))
  from public.cinderwatch_battles b where b.player = cinderwatch_battle.player and b.seed = cinderwatch_battle.seed
$$;

-- Marks one answer of an open battle, once. False if that slot was already marked or the battle has finished.
create function public.cinderwatch_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 99 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.cinderwatch_battles b
  set marks = b.marks || jsonb_build_object(slot::text, right_answer)
  where b.player = cinderwatch_claim.player and b.seed = cinderwatch_claim.seed and b.open and not (b.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open battle with what the server checked and saves the pupil's new progress, together. False if the battle had
-- already finished or the version moved on (a save sent twice counts once). Version 0 means the pupil has no save yet.
create function public.cinderwatch_finish(
  player uuid, seed text, version integer, progress jsonb, won boolean, waves integer, flames integer, slain integer,
  right_count integer, wrong_count integer, points integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or won is null or waves is null or waves not between 0 and 5
     or flames is null or flames not between 0 and 20 or slain is null or slain < 0 or right_count is null or right_count < 0
     or wrong_count is null or wrong_count < 0 or points is null or points < 0 or version is null or version < 0 then
    raise exception 'That battle is not right.' using errcode = '22023';
  end if;
  perform 1 from public.cinderwatch_battles b where b.player = cinderwatch_finish.player and b.seed = cinderwatch_finish.seed and b.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.cinderwatch_saves (player, progress) values (player, progress)
    on conflict on constraint cinderwatch_saves_pkey do nothing;
  else
    update public.cinderwatch_saves t
    set progress = cinderwatch_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = cinderwatch_finish.player and t.version = cinderwatch_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.cinderwatch_battles b
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      won = cinderwatch_finish.won, waves = cinderwatch_finish.waves, flames = cinderwatch_finish.flames,
      slain = cinderwatch_finish.slain, right_count = cinderwatch_finish.right_count, wrong_count = cinderwatch_finish.wrong_count,
      points = cinderwatch_finish.points
  where b.player = cinderwatch_finish.player and b.seed = cinderwatch_finish.seed;
  return true;
end;
$$;

-- Saves the pupil's progress after the guide. False if the version moved on. Version 0 means the pupil has no save yet.
create function public.cinderwatch_save_progress(player uuid, version integer, progress jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.cinderwatch_saves (player, progress) values (player, progress)
    on conflict on constraint cinderwatch_saves_pkey do nothing;
  else
    update public.cinderwatch_saves t
    set progress = cinderwatch_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = cinderwatch_save_progress.player and t.version = cinderwatch_save_progress.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column cinderwatch_enabled boolean not null default true;

create function public.teacher_set_cinderwatch(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Cinderwatch setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set cinderwatch_enabled = teacher_set_cinderwatch.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks: counts, point rules, players, last played
-- ---------------------------------------------------------------------------

-- All read from cinderwatch_saves.progress. cinderwatch_lands: lands won (they open in order). cinderwatch_maths_right: towers
-- built or upgraded (each took a right answer; ends in maths_right so the Leaderboard leaves it out).
create function public.cinderwatch_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'cinderwatch_lands', coalesce((select count(*) from public.cinderwatch_saves t,
                                   jsonb_each(case when jsonb_typeof(t.progress -> 'lands') = 'object' then t.progress -> 'lands' else '{}'::jsonb end) l(id, v)
                                   where t.player = who and coalesce((l.v ->> 'wins')::int, 0) > 0), 0),
    'cinderwatch_battles', coalesce((select (t.progress ->> 'battles')::int from public.cinderwatch_saves t where t.player = who), 0),
    'cinderwatch_slain', coalesce((select (t.progress ->> 'slain')::int from public.cinderwatch_saves t where t.player = who), 0),
    'cinderwatch_maths_right', coalesce((select (t.progress ->> 'builds')::int from public.cinderwatch_saves t where t.player = who), 0),
    'cinderwatch_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.cinderwatch_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/cinderwatch/config.ts POINTS and POINT_BATTLES_A_DAY).
create function public.cinderwatch_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Each wave you survive: 1 point.',
    'Beat the boss and win the land: 3 more.',
    'Win a land for the first time: 5 more.',
    'Only your first 8 battles each day earn points. Right answers build towers, not points.'))
$$;

create function public.cinderwatch_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.cinderwatch_saves t
$$;

create function public.cinderwatch_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(b.started_at) from public.cinderwatch_battles b where b.player = cinderwatch_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('cinderwatch', 'cinderwatch_enabled', 'public.cinderwatch_counts(uuid)', 'public.cinderwatch_point_rules()',
  'public.cinderwatch_players_list()', null, 'public.cinderwatch_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('cinderwatch_lands'), ('cinderwatch_battles'), ('cinderwatch_slain'), ('cinderwatch_maths_right'), ('cinderwatch_flawless');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard. The lands open in order, so "lands won 2" is
-- Frostfall, and so on.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('cinderwatch-first-tower', 'cinderwatch', 'First Tower', '🏹', 'cinderwatch_maths_right', 1, 1, 'Build your first tower in Cinderwatch.', 1),
  ('cinderwatch-ashen', 'cinderwatch', 'Bone Breaker', '💀', 'cinderwatch_lands', 1, 2, 'Beat the Bone Giant and win Ashen Pass.', 1),
  ('cinderwatch-frost', 'cinderwatch', 'Frost Breaker', '❄️', 'cinderwatch_lands', 2, 3, 'Beat the Frost Jotun and win Frostfall.', 2),
  ('cinderwatch-fen', 'cinderwatch', 'Bog Guardian', '🕷️', 'cinderwatch_lands', 3, 4, 'Beat the Brood Queen and win Mirefen.', 2),
  ('cinderwatch-ember', 'cinderwatch', 'Lava Tamer', '🌋', 'cinderwatch_lands', 4, 5, 'Beat the Magma Colossus and win Emberscar.', 3),
  ('cinderwatch-dunes', 'cinderwatch', 'Desert Watch', '🏜️', 'cinderwatch_lands', 5, 6, 'Beat the Buried King and win Duskmesa.', 3),
  ('cinderwatch-builder', 'cinderwatch', 'Master Builder', '🏰', 'cinderwatch_maths_right', 50, 7, 'Build or upgrade 50 towers.', 2),
  ('cinderwatch-slayer', 'cinderwatch', 'Monster Stopper', '⚔️', 'cinderwatch_slain', 500, 8, 'Stop 500 monsters before they reach the beacon.', 2),
  ('cinderwatch-watchful', 'cinderwatch', 'On Watch', '🔥', 'cinderwatch_battles', 10, 9, 'Finish 10 battles (win or lose).', 1),
  ('cinderwatch-flawless', 'cinderwatch', 'Not a Spark Lost', '✨', 'cinderwatch_flawless', 1, 10, 'Win a battle without losing a single flame.', 3);

-- ---------------------------------------------------------------------------
-- Trophies (Falcon Flight's pattern): a small watcher on cinderwatch_saves. It acts only when the feat comes true in that save.
-- A trophy that fails never stops a save. Never for maths.
--   cinderwatch-keeper   Beacon Keeper: win all five lands
--   golden-beacon        Golden Beacon: win all five lands without losing a flame (bestFlames 20 in each)
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cinderwatch-keeper', 'cinderwatch', 'Beacon Keeper', 'Win all five lands of Cinderwatch.', 'trophy', 'once', null, 390),
  ('golden-beacon', 'cinderwatch', 'Golden Beacon', 'Win all five lands of Cinderwatch without losing a single flame in each.', 'trophy', 'once', null, 391);

create function public.cinderwatch_lands_where(progress jsonb, what text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer from jsonb_each(case when jsonb_typeof(progress -> 'lands') = 'object' then progress -> 'lands' else '{}'::jsonb end) l(id, v)
  where l.id in ('1', '2', '3', '4', '5')
    and case what when 'won' then coalesce((l.v ->> 'wins')::int, 0) > 0 else coalesce((l.v ->> 'bestFlames')::int, 0) >= 20 end
$$;

create function public.cinderwatch_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.cinderwatch_lands_where(new.progress, 'won') >= 5
     and (tg_op = 'INSERT' or public.cinderwatch_lands_where(old.progress, 'won') < 5) then
    perform public.award_trophy(new.player, 'cinderwatch-keeper', '{}'::jsonb);
  end if;
  if public.cinderwatch_lands_where(new.progress, 'flawless') >= 5
     and (tg_op = 'INSERT' or public.cinderwatch_lands_where(old.progress, 'flawless') < 5) then
    perform public.award_trophy(new.player, 'golden-beacon', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Cinderwatch trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.cinderwatch_saves
for each row
execute function public.cinderwatch_save_trophies();

-- ---------------------------------------------------------------------------
-- Class quests (Smash Quest's pattern, 20261129114517): finish battles, win or lose. shared/quests/kinds.ts has the same list.
--   cinderwatch-daily   finish 1 battle on 5 of 7 days      cinderwatch-total   finish 6 battles in the week
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('cinderwatch-daily', 'cinderwatch_enabled', 230, 'days', 'cinderwatch_battles', 1),
  ('cinderwatch-total', 'cinderwatch_enabled', 231, 'total', 'cinderwatch_battles', 6);

create function public.cinderwatch_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'cinderwatch_battles', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Cinderwatch quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.cinderwatch_battles
for each row execute function public.cinderwatch_quest_tally();

-- ---------------------------------------------------------------------------
-- Shared functions: one more line each, by exact edit of the newest body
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

-- The Progress tab's "Other games" column: lands won. Added after the falcon block (20261217151112_falcon.sql).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select c.player, ''cinderwatch'', public.cinderwatch_lands_where(c.progress, ''won''),\n'
  || E'             coalesce((select max(b.started_at) from public.cinderwatch_battles b where b.player = c.player), c.updated_at)\n'
  || E'        from public.cinderwatch_saves c join students s on s.id = c.player\n'
]]);

-- Site Pulse: every finished battle, and the game's scored_games rows left out (20261217161020_falcon_pulse.sql has the body).
select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[
    E'where s.game not in (',
    E'where s.game <> ''cinderwatch'' and s.game not in ('
  ],
  array[
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n',
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n'
    || E'    union all select ''cinderwatch'', b.player, b.finished_at from public.cinderwatch_battles b where b.finished_at is not null\n'
  ]
]);
revoke all on function public.pulse_plays(integer) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.cinderwatch_load(uuid), public.cinderwatch_finished_today(uuid, date), public.cinderwatch_start(uuid, text, integer, jsonb),
  public.cinderwatch_battle(uuid, text), public.cinderwatch_claim(uuid, text, integer, boolean),
  public.cinderwatch_finish(uuid, text, integer, jsonb, boolean, integer, integer, integer, integer, integer, integer),
  public.cinderwatch_save_progress(uuid, integer, jsonb), public.teacher_set_cinderwatch(boolean, uuid),
  public.cinderwatch_save_trophies(), public.cinderwatch_quest_tally(), public.cinderwatch_lands_where(jsonb, text),
  public.cinderwatch_counts(uuid), public.cinderwatch_point_rules(), public.cinderwatch_players_list(), public.cinderwatch_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_cinderwatch(boolean, uuid) to authenticated;
grant execute on function
  public.cinderwatch_load(uuid), public.cinderwatch_finished_today(uuid, date), public.cinderwatch_start(uuid, text, integer, jsonb),
  public.cinderwatch_battle(uuid, text), public.cinderwatch_claim(uuid, text, integer, boolean),
  public.cinderwatch_finish(uuid, text, integer, jsonb, boolean, integer, integer, integer, integer, integer, integer),
  public.cinderwatch_save_progress(uuid, integer, jsonb)
to service_role;

-- Citty (the 3D kitty-in-the-city adventure from r4nt/citty, MIT, id citty): the server side and the hub
-- (docs/CITTY-PLAN.md). Copied from Cozy Island (20261218012309_cozy.sql, 20261218061309_cozy_trophy.sql).
--
-- 1. citty_saves: one row a pupil. The story's own save (chapter, monsters beaten, shards, locks, sparks, looks: decides
--    nothing that counts) with its version, and the tallies the server keeps as it marks answers (right casts at the
--    dummy, monsters, bosses, code-locks and Lumia's study session, adventures finished, days with one). Only the `citty` server function writes it.
-- 2. citty_visits: one row an adventure (called a visit here: one go of eight spell casts). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in citty_saves).
-- 3. The switch (per class): app_settings.citty_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished visit),
--    the Progress tab's "Other games" block, a class quest pair. Not a season game; no daily limit (it is practice, and
--    points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.citty_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  story jsonb not null default '{}'::jsonb check (jsonb_typeof(story) = 'object'),
  version integer not null default 1 check (version >= 1),
  dummy integer not null default 0 check (dummy >= 0),
  monster integer not null default 0 check (monster >= 0),
  boss integer not null default 0 check (boss >= 0),
  lock integer not null default 0 check (lock >= 0),
  lumia integer not null default 0 check (lumia >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.citty_visits (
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
create unique index citty_visits_seed on public.citty_visits (player, seed);
create index citty_visits_by_player on public.citty_visits (player, started_at);
create index citty_visits_open on public.citty_visits (player) where open;

alter table public.citty_saves enable row level security;
alter table public.citty_visits enable row level security;
revoke all on public.citty_saves, public.citty_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { story, version, tallies } or null if they've never played.
create function public.citty_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('story', t.story, 'version', t.version,
                                    'tallies', jsonb_build_object('dummy', t.dummy, 'monster', t.monster, 'boss', t.boss,
                                                                  'lock', t.lock, 'lumia', t.lumia, 'visits', t.visits, 'days', t.days))
          from public.citty_saves t where t.player = citty_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.citty_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.citty_visits v where v.player = citty_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.citty_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.citty_visits v where v.player = citty_start.player and v.seed = citty_start.seed) then
    return false;
  end if;
  update public.citty_visits v set open = false where v.player = citty_start.player and v.open;
  delete from public.citty_visits v
  where v.player = citty_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.citty_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.citty_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('dummy', 'monster', 'boss', 'lock', 'lumia') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.citty_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = citty_claim.player and t.seed = citty_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.citty_saves as s (player) values (citty_claim.player) on conflict on constraint citty_saves_pkey do nothing;
  update public.citty_saves s
  set dummy = s.dummy + case when right_answer and activity = 'dummy' then 1 else 0 end,
      monster = s.monster + case when right_answer and activity = 'monster' then 1 else 0 end,
      boss = s.boss + case when right_answer and activity = 'boss' then 1 else 0 end,
      lock = s.lock + case when right_answer and activity = 'lock' then 1 else 0 end,
      lumia = s.lumia + case when right_answer and activity = 'lumia' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = citty_claim.player;

  if done then
    update public.citty_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the story's own save if the version still matches. Version 0 means the pupil has no story save yet (a row made
-- by citty_claim keeps version 1 with an empty story, so a first save then must send 1: the server reads it from citty_load).
create function public.citty_save(player uuid, version integer, story jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(story) is distinct from 'object' or version is null or version < 0 or length(story::text) > 30000 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.citty_saves (player, story) values (player, story)
    on conflict on constraint citty_saves_pkey do nothing;
  else
    update public.citty_saves t
    set story = citty_save.story, version = t.version + 1, updated_at = now()
    where t.player = citty_save.player and t.version = citty_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column citty_enabled boolean not null default true;

create function public.teacher_set_citty(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Citty setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set citty_enabled = teacher_set_citty.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.citty_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'citty_dummy_maths_right', t.dummy, 'citty_monster_maths_right', t.monster, 'citty_boss_maths_right', t.boss,
    'citty_lock_maths_right', t.lock, 'citty_lumia_maths_right', t.lumia, 'citty_visits', t.visits, 'citty_days', t.days)
    from public.citty_saves t where t.player = who),
    jsonb_build_object('citty_dummy_maths_right', 0, 'citty_monster_maths_right', 0, 'citty_boss_maths_right', 0,
                       'citty_lock_maths_right', 0, 'citty_lumia_maths_right', 0, 'citty_visits', 0, 'citty_days', 0))
$$;

create function public.citty_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish an adventure (eight spells): 2 points.',
    'Each right spell in it: 1 more.'))
$$;

create function public.citty_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.citty_saves t
$$;

create function public.citty_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.citty_visits v where v.player = citty_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('citty', 'citty_enabled', 'public.citty_counts(uuid)', 'public.citty_point_rules()',
  'public.citty_players_list()', null, 'public.citty_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('citty_dummy_maths_right'), ('citty_monster_maths_right'), ('citty_boss_maths_right'), ('citty_lock_maths_right'),
       ('citty_lumia_maths_right'), ('citty_visits'), ('citty_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('citty-first', 'citty', 'Night Walker', '🐈', 'citty_visits', 1, 1, 'Finish your first adventure in Citty.', 1),
  ('citty-spell1', 'citty', 'First Spell', '✨', 'citty_dummy_maths_right', 1, 2, 'Learn your first spell on the Training Dummy.', 1),
  ('citty-monster25', 'citty', 'Monster Tamer', '👾', 'citty_monster_maths_right', 25, 3, 'Land 25 spells on roaming monsters.', 2),
  ('citty-lock9', 'citty', 'Lock Breaker', '🔓', 'citty_lock_maths_right', 9, 4, 'Click open 9 code-lock tumblers.', 2),
  ('citty-boss20', 'citty', 'Boss Buster', '💥', 'citty_boss_maths_right', 20, 5, 'Land 20 spells on bosses and shard guardians.', 3),
  ('citty-lumia4', 'citty', 'Study Buddy', '🧚', 'citty_lumia_maths_right', 4, 6, 'Help Lumia with 4 questions at the fountain.', 1),
  ('citty-visits30', 'citty', 'Lantern Keeper', '🏮', 'citty_visits', 30, 7, 'Finish 30 adventures.', 2),
  ('citty-days10', 'citty', 'Collar Friend', '📿', 'citty_days', 10, 8, 'Play an adventure on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: visits finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.cozy_saves c join students s on s.id = c.player\n',
  E'        from public.cozy_saves c join students s on s.id = c.player\n'
  || E'      union all\n'
  || E'      select k.player, ''citty'', k.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.citty_visits v where v.player = k.player), k.updated_at)\n'
  || E'        from public.citty_saves k join students s on s.id = k.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_citty_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('dummy', t.dummy, 'monster', t.monster, 'boss', t.boss, 'lock', t.lock, 'lumia', t.lumia,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.citty_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   citty-daily  finish 1 visit on 5 of 7 days      citty-total  finish 5 visits in the week
-- A visit counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('citty-daily', 'citty_enabled', 340, 'days', 'citty_finishes', 1),
  ('citty-total', 'citty_enabled', 341, 'total', 'citty_finishes', 5);

create function public.citty_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'citty_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Citty quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.citty_visits
for each row execute function public.citty_quest_tally();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.citty_load(uuid), public.citty_open_visit(uuid), public.citty_start(uuid, text, jsonb),
  public.citty_claim(uuid, text, integer, boolean, text), public.citty_save(uuid, integer, jsonb),
  public.teacher_set_citty(boolean, uuid), public.citty_counts(uuid), public.citty_point_rules(), public.citty_players_list(),
  public.citty_last_played(uuid), public.teacher_citty_student(uuid), public.citty_quest_tally()
from public, anon, authenticated;
grant execute on function public.teacher_set_citty(boolean, uuid), public.teacher_citty_student(uuid) to authenticated;
grant execute on function
  public.citty_load(uuid), public.citty_open_visit(uuid), public.citty_start(uuid, text, jsonb),
  public.citty_claim(uuid, text, integer, boolean, text), public.citty_save(uuid, integer, jsonb)
to service_role;

-- ---------------------------------------------------------------------------
-- Trophy (as 20261218061309_cozy_trophy.sql): the Moon-Lantern Trophy, adventures on 20 different NZ days.
-- ---------------------------------------------------------------------------


insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('citty-lantern-trophy', 'citty', 'Moon-Lantern Trophy', 'Finish a Citty adventure on 20 different days.', 'trophy', 'once', null, 472);

create function public.citty_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'citty-lantern-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Citty trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.citty_saves
for each row
execute function public.citty_save_trophies();

revoke execute on function public.citty_save_trophies() from public, anon, authenticated;

-- Anyone already there (the game went live today, so nobody yet, but kept like every trophy).
do $$
declare r record;
begin
  for r in select player from public.citty_saves where days >= 20 loop
    perform public.award_trophy(r.player, 'citty-lantern-trophy', '{}'::jsonb);
  end loop;
end;
$$;

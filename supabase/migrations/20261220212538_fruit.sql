-- Fruit Slice Party (swipe to slice fruit, dodge the bombs, id fruit): the server side and the hub.
-- Copied from Atelier Air Hockey (20261220184040_hockey.sql), which was copied from CatDuck Pinball and Squirm.
--
-- 1. fruit_saves: one row a pupil. The game's own save ({ text }: best scores, blade colours: decides nothing that
--    counts) with its version, and the tallies the server keeps as it marks answers (bomb saves, extra time won,
--    juice boosts won, new blades tried, maths sets finished, days with one). Only the `fruit` server function writes it.
-- 2. fruit_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in fruit_saves).
-- 3. The switch (per class): app_settings.fruit_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Melon Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.fruit_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  bomb integer not null default 0 check (bomb >= 0),
  extra integer not null default 0 check (extra >= 0),
  boost integer not null default 0 check (boost >= 0),
  blade integer not null default 0 check (blade >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.fruit_visits (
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
create unique index fruit_visits_seed on public.fruit_visits (player, seed);
create index fruit_visits_by_player on public.fruit_visits (player, started_at);
create index fruit_visits_open on public.fruit_visits (player) where open;

alter table public.fruit_saves enable row level security;
alter table public.fruit_visits enable row level security;
revoke all on public.fruit_saves, public.fruit_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.fruit_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('bomb', t.bomb, 'extra', t.extra, 'boost', t.boost, 'blade', t.blade,
                                                                  'visits', t.visits, 'days', t.days))
          from public.fruit_saves t where t.player = fruit_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.fruit_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.fruit_visits v where v.player = fruit_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.fruit_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.fruit_visits v where v.player = fruit_start.player and v.seed = fruit_start.seed) then
    return false;
  end if;
  update public.fruit_visits v set open = false where v.player = fruit_start.player and v.open;
  delete from public.fruit_visits v
  where v.player = fruit_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.fruit_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.fruit_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('bomb', 'extra', 'boost', 'blade') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.fruit_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = fruit_claim.player and t.seed = fruit_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.fruit_saves as s (player) values (fruit_claim.player) on conflict on constraint fruit_saves_pkey do nothing;
  update public.fruit_saves s
  set bomb = s.bomb + case when right_answer and activity = 'bomb' then 1 else 0 end,
      extra = s.extra + case when right_answer and activity = 'extra' then 1 else 0 end,
      boost = s.boost + case when right_answer and activity = 'boost' then 1 else 0 end,
      blade = s.blade + case when right_answer and activity = 'blade' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = fruit_claim.player;

  if done then
    update public.fruit_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by fruit_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from fruit_load).
create function public.fruit_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 40000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.fruit_saves (player, stash) values (player, stash)
    on conflict on constraint fruit_saves_pkey do nothing;
  else
    update public.fruit_saves t
    set stash = fruit_save.stash, version = t.version + 1, updated_at = now()
    where t.player = fruit_save.player and t.version = fruit_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column fruit_enabled boolean not null default true;

create function public.teacher_set_fruit(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Fruit Slice Party setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set fruit_enabled = teacher_set_fruit.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.fruit_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'fruit_bomb_maths_right', t.bomb, 'fruit_extra_maths_right', t.extra, 'fruit_boost_maths_right', t.boost,
    'fruit_blade_maths_right', t.blade,
    'fruit_visits', t.visits, 'fruit_days', t.days)
    from public.fruit_saves t where t.player = who),
    jsonb_build_object('fruit_bomb_maths_right', 0, 'fruit_extra_maths_right', 0, 'fruit_boost_maths_right', 0,
                       'fruit_blade_maths_right', 0,
                       'fruit_visits', 0, 'fruit_days', 0))
$$;

create function public.fruit_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.fruit_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.fruit_saves t
$$;

create function public.fruit_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.fruit_visits v where v.player = fruit_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('fruit', 'fruit_enabled', 'public.fruit_counts(uuid)', 'public.fruit_point_rules()',
  'public.fruit_players_list()', null, 'public.fruit_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('fruit_bomb_maths_right'), ('fruit_extra_maths_right'), ('fruit_boost_maths_right'), ('fruit_blade_maths_right'),
       ('fruit_visits'), ('fruit_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('fruit-first', 'fruit', 'First Slice', '🍉', 'fruit_visits', 1, 1, 'Finish your first maths set (5 maths moments).', 1),
  ('fruit-bomb1', 'fruit', 'Phew!', '💣', 'fruit_bomb_maths_right', 1, 2, 'Answer right to keep going after slicing a bomb.', 1),
  ('fruit-boost5', 'fruit', 'Juice Boost', '🧃', 'fruit_boost_maths_right', 5, 3, 'Win 5 juice boosts.', 1),
  ('fruit-extra3', 'fruit', 'Beat the Clock', '⏱️', 'fruit_extra_maths_right', 3, 4, 'Win extra time 3 times.', 2),
  ('fruit-blade5', 'fruit', 'Blade Collector', '🗡️', 'fruit_blade_maths_right', 5, 5, 'Slice with 5 new blades.', 2),
  ('fruit-bomb10', 'fruit', 'Bomb Dodger', '💥', 'fruit_bomb_maths_right', 10, 6, 'Keep going after 10 bombs.', 2),
  ('fruit-visits25', 'fruit', 'Fruit Master', '🥝', 'fruit_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('fruit-days10', 'fruit', 'Fruit Days', '☀️', 'fruit_days', 10, 8, 'Finish a maths set on 10 different days.', 3);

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
  || E'      select pb.player, ''fruit'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.fruit_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.fruit_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_fruit_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('bomb', t.bomb, 'extra', t.extra, 'boost', t.boost, 'blade', t.blade,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.fruit_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   fruit-daily  finish 1 maths set on 5 of 7 days      fruit-total  finish 5 maths sets in the week
-- A maths set counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('fruit-daily', 'fruit_enabled', 414, 'days', 'fruit_finishes', 1),
  ('fruit-total', 'fruit_enabled', 415, 'total', 'fruit_finishes', 5);

create function public.fruit_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'fruit_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Fruit Slice Party quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.fruit_visits
for each row execute function public.fruit_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Melon Trophy, for finishing a maths set on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('fruit-trophy', 'fruit', 'Golden Melon Trophy', 'Finish a Fruit Slice Party maths set on 20 different days.', 'trophy', 'once', null, 550);

create function public.fruit_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'fruit-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Fruit Slice Party trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.fruit_saves
for each row
execute function public.fruit_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.fruit_load(uuid), public.fruit_open_visit(uuid), public.fruit_start(uuid, text, jsonb),
  public.fruit_claim(uuid, text, integer, boolean, text), public.fruit_save(uuid, integer, jsonb),
  public.teacher_set_fruit(boolean, uuid), public.fruit_counts(uuid), public.fruit_point_rules(), public.fruit_players_list(),
  public.fruit_last_played(uuid), public.teacher_fruit_student(uuid), public.fruit_quest_tally(),
  public.fruit_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_fruit(boolean, uuid), public.teacher_fruit_student(uuid) to authenticated;
grant execute on function
  public.fruit_load(uuid), public.fruit_open_visit(uuid), public.fruit_start(uuid, text, jsonb),
  public.fruit_claim(uuid, text, integer, boolean, text), public.fruit_save(uuid, integer, jsonb)
to service_role;

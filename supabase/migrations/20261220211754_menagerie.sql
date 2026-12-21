-- Menagerie (id menagerie): the server side and the hub (docs/MENAGERIE-PLAN.md). Built like Snack Hole
-- (20261218181002_snack.sql) without a game save: a tower lasts one run. A "zoo crate" is a visit: five maths moments
-- (a rescue when the tower falls, a glue pot, a swap).
--
-- 1. menagerie_saves: one row a pupil. The tallies the server keeps as it marks answers (rescues, glue pots and swaps won,
--    crates finished, days with one) and as runs end (runs, tallest tower: a browser number, capped at 200, used only for
--    the tower achievements). Only the `menagerie` server function writes it.
-- 2. menagerie_visits: one row a crate. Its seed, the questions as the server made them (way A: pupils never see the
--    answers) and each answer's mark. A crate closes after its last answer. Closed crates over 60 days old go (the tallies
--    stay in menagerie_saves).
-- 3. The switch (per class): app_settings.menagerie_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished crate), the
--    Progress tab's "Other games" block, a class quest pair and the Menagerie Cup. No daily limit.
--
-- The shared teacher_progress_other_games() is changed by exact edit of its newest body (pg_temp.edit_function: if the
-- text is not found exactly once, nothing changes). Pupils can't read or change any of the game's data directly.

create table public.menagerie_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  rescue integer not null default 0 check (rescue >= 0),
  glue integer not null default 0 check (glue >= 0),
  swap integer not null default 0 check (swap >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  runs integer not null default 0 check (runs >= 0),
  best integer not null default 0 check (best between 0 and 200),
  updated_at timestamptz not null default now()
);

create table public.menagerie_visits (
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
create unique index menagerie_visits_seed on public.menagerie_visits (player, seed);
create index menagerie_visits_by_player on public.menagerie_visits (player, started_at);
create index menagerie_visits_open on public.menagerie_visits (player) where open;

alter table public.menagerie_saves enable row level security;
alter table public.menagerie_visits enable row level security;
revoke all on public.menagerie_saves, public.menagerie_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The pupil's tallies, or null if they've never played.
create function public.menagerie_tallies(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('rescue', t.rescue, 'glue', t.glue, 'swap', t.swap, 'visits', t.visits, 'days', t.days,
                                    'runs', t.runs, 'best', t.best)
          from public.menagerie_saves t where t.player = menagerie_tallies.player);
end;
$$;

-- The pupil's open crate (with its questions and answers: the server function only), or null.
create function public.menagerie_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.menagerie_visits v where v.player = menagerie_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new crate and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.menagerie_start(player uuid, seed text, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_array_length(questions) not between 1 and 20 then
    raise exception 'That crate is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.menagerie_visits v where v.player = menagerie_start.player and v.seed = menagerie_start.seed) then
    return false;
  end if;
  update public.menagerie_visits v set open = false where v.player = menagerie_start.player and v.open;
  delete from public.menagerie_visits v
  where v.player = menagerie_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.menagerie_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open crate, once; a right one adds to that moment's tally. The crate's last answer closes it and
-- counts it (and the NZ day). { finished, right } or null if that slot was marked already or the crate isn't open.
create function public.menagerie_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('rescue', 'glue', 'swap') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.menagerie_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = menagerie_claim.player and t.seed = menagerie_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.menagerie_saves as s (player) values (menagerie_claim.player) on conflict on constraint menagerie_saves_pkey do nothing;
  update public.menagerie_saves s
  set rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      glue = s.glue + case when right_answer and activity = 'glue' then 1 else 0 end,
      swap = s.swap + case when right_answer and activity = 'swap' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = menagerie_claim.player;

  if done then
    update public.menagerie_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- A run ended with a tower `height` animals tall: counts the run and keeps the tallest. Returns the tallest now.
create function public.menagerie_run(player uuid, height integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  b integer;
begin
  perform public.gem_keep_check_player(player);
  if height is null or height < 0 or height > 200 then
    raise exception 'That tower is not right.' using errcode = '22023';
  end if;
  insert into public.menagerie_saves as s (player, runs, best) values (menagerie_run.player, 1, height)
  on conflict on constraint menagerie_saves_pkey
  do update set runs = s.runs + 1, best = greatest(s.best, excluded.best), updated_at = now()
  returning s.best into b;
  return b;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column menagerie_enabled boolean not null default true;

create function public.teacher_set_menagerie(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Menagerie setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set menagerie_enabled = teacher_set_menagerie.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; crates, days and the tallest tower are effort.
create function public.menagerie_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'menagerie_rescue_maths_right', t.rescue, 'menagerie_glue_maths_right', t.glue, 'menagerie_swap_maths_right', t.swap,
    'menagerie_visits', t.visits, 'menagerie_days', t.days, 'menagerie_best', t.best)
    from public.menagerie_saves t where t.player = who),
    jsonb_build_object('menagerie_rescue_maths_right', 0, 'menagerie_glue_maths_right', 0, 'menagerie_swap_maths_right', 0,
                       'menagerie_visits', 0, 'menagerie_days', 0, 'menagerie_best', 0))
$$;

create function public.menagerie_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a zoo crate (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.menagerie_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.menagerie_saves t
$$;

create function public.menagerie_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.updated_at from public.menagerie_saves t where t.player = menagerie_last_played.player))
  from public.menagerie_visits v where v.player = menagerie_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('menagerie', 'menagerie_enabled', 'public.menagerie_counts(uuid)', 'public.menagerie_point_rules()',
  'public.menagerie_players_list()', null, 'public.menagerie_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('menagerie_rescue_maths_right'), ('menagerie_glue_maths_right'), ('menagerie_swap_maths_right'),
       ('menagerie_visits'), ('menagerie_days'), ('menagerie_best');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('menagerie-first', 'menagerie', 'First Zoo Crate', '📦', 'menagerie_visits', 1, 1, 'Finish your first zoo crate (5 maths moments).', 1),
  ('menagerie-rescue1', 'menagerie', 'Saved!', '🛟', 'menagerie_rescue_maths_right', 1, 2, 'Rescue a falling tower with a right answer.', 1),
  ('menagerie-glue1', 'menagerie', 'Sticky Tower', '🍯', 'menagerie_glue_maths_right', 1, 3, 'Glue your tower with a glue pot.', 1),
  ('menagerie-swap10', 'menagerie', 'Picky Keeper', '🔄', 'menagerie_swap_maths_right', 10, 4, 'Swap 10 animals.', 2),
  ('menagerie-tower10', 'menagerie', 'Tower of Ten', '🐢', 'menagerie_best', 10, 5, 'Stack a tower of 10 animals.', 1),
  ('menagerie-tower20', 'menagerie', 'Sky Zoo', '🦒', 'menagerie_best', 20, 6, 'Stack a tower of 20 animals.', 2),
  ('menagerie-tower30', 'menagerie', 'Cloud Scraper', '☁️', 'menagerie_best', 30, 7, 'Stack a tower of 30 animals.', 3),
  ('menagerie-visits25', 'menagerie', 'Busy Keeper', '🧺', 'menagerie_visits', 25, 8, 'Finish 25 zoo crates.', 2),
  ('menagerie-days10', 'menagerie', 'Daily Keeper', '📅', 'menagerie_days', 10, 9, 'Finish a zoo crate on 10 different days.', 3);

-- ---------------------------------------------------------------------------
-- The Progress tab's "Other games" column: zoo crates finished. Anchored on Merry's block (20261220170746_merry.sql);
-- the anchor line stays, so other games can anchor on it too.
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

select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.merry_saves pb join students s on s.id = pb.player\n',
  E'        from public.merry_saves pb join students s on s.id = pb.player\n'
  || E'      union all\n'
  || E'      select mg.player, ''menagerie'', mg.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.menagerie_visits v where v.player = mg.player), mg.updated_at)\n'
  || E'        from public.menagerie_saves mg join students s on s.id = mg.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_menagerie_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('rescue', t.rescue, 'glue', t.glue, 'swap', t.swap, 'visits', t.visits, 'days', t.days,
                                    'runs', t.runs, 'best', t.best, 'lastPlayed', t.updated_at)
          from public.menagerie_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   menagerie-daily  finish 1 zoo crate on 5 of 7 days      menagerie-total  finish 5 zoo crates in the week
-- A crate counts when its last answer closes it (right or wrong); one left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('menagerie-daily', 'menagerie_enabled', 412, 'days', 'menagerie_finishes', 1),
  ('menagerie-total', 'menagerie_enabled', 413, 'total', 'menagerie_finishes', 5);

create function public.menagerie_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'menagerie_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Menagerie quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.menagerie_visits
for each row execute function public.menagerie_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Menagerie Cup, for finishing a zoo crate on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('menagerie-cup', 'menagerie', 'Menagerie Cup', 'Finish a Menagerie zoo crate on 20 different days.', 'trophy', 'once', null, 550);

create function public.menagerie_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'menagerie-cup', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Menagerie trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.menagerie_saves
for each row
execute function public.menagerie_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.menagerie_tallies(uuid), public.menagerie_open_visit(uuid), public.menagerie_start(uuid, text, jsonb),
  public.menagerie_claim(uuid, text, integer, boolean, text), public.menagerie_run(uuid, integer),
  public.teacher_set_menagerie(boolean, uuid), public.menagerie_counts(uuid), public.menagerie_point_rules(),
  public.menagerie_players_list(), public.menagerie_last_played(uuid), public.teacher_menagerie_student(uuid),
  public.menagerie_quest_tally(), public.menagerie_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_menagerie(boolean, uuid), public.teacher_menagerie_student(uuid) to authenticated;
grant execute on function
  public.menagerie_tallies(uuid), public.menagerie_open_visit(uuid), public.menagerie_start(uuid, text, jsonb),
  public.menagerie_claim(uuid, text, integer, boolean, text), public.menagerie_run(uuid, integer)
to service_role;

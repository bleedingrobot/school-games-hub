-- KleptoKitty (the cat burglar, id klepto): the server side and the hub (docs/KLEPTO-PLAN.md). Built like Snack Hole
-- (20261218181002_snack.sql) and Cozy Island (20261218012309_cozy.sql).
--
-- 1. klepto_saves: one row a pupil. The game's own save ({ text }: diamonds, looks, best runs: decides nothing that counts)
--    with its version, and the tallies the server keeps as it marks answers (second chances won, extra time won, safes
--    cracked, looks bought, heists finished, days with one). Only the `klepto` server function writes it.
-- 2. klepto_visits: one row a heist (one go: five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in klepto_saves).
-- 3. The switch (per class): app_settings.klepto_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished stack),
--    the Progress tab's "Other games" block, a class quest pair. Not a season game; no daily limit (it is practice, and
--    points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.klepto_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  life integer not null default 0 check (life >= 0),
  clock integer not null default 0 check (clock >= 0),
  safe integer not null default 0 check (safe >= 0),
  shop integer not null default 0 check (shop >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.klepto_visits (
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
create unique index klepto_visits_seed on public.klepto_visits (player, seed);
create index klepto_visits_by_player on public.klepto_visits (player, started_at);
create index klepto_visits_open on public.klepto_visits (player) where open;

alter table public.klepto_saves enable row level security;
alter table public.klepto_visits enable row level security;
revoke all on public.klepto_saves, public.klepto_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.klepto_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('life', t.life, 'clock', t.clock, 'safe', t.safe, 'shop', t.shop,
                                                                  'visits', t.visits, 'days', t.days))
          from public.klepto_saves t where t.player = klepto_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.klepto_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.klepto_visits v where v.player = klepto_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.klepto_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.klepto_visits v where v.player = klepto_start.player and v.seed = klepto_start.seed) then
    return false;
  end if;
  update public.klepto_visits v set open = false where v.player = klepto_start.player and v.open;
  delete from public.klepto_visits v
  where v.player = klepto_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.klepto_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.klepto_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('life', 'clock', 'safe', 'shop') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.klepto_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = klepto_claim.player and t.seed = klepto_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.klepto_saves as s (player) values (klepto_claim.player) on conflict on constraint klepto_saves_pkey do nothing;
  update public.klepto_saves s
  set life = s.life + case when right_answer and activity = 'life' then 1 else 0 end,
      clock = s.clock + case when right_answer and activity = 'clock' then 1 else 0 end,
      safe = s.safe + case when right_answer and activity = 'safe' then 1 else 0 end,
      shop = s.shop + case when right_answer and activity = 'shop' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = klepto_claim.player;

  if done then
    update public.klepto_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by klepto_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from klepto_load).
create function public.klepto_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 50000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.klepto_saves (player, stash) values (player, stash)
    on conflict on constraint klepto_saves_pkey do nothing;
  else
    update public.klepto_saves t
    set stash = klepto_save.stash, version = t.version + 1, updated_at = now()
    where t.player = klepto_save.player and t.version = klepto_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column klepto_enabled boolean not null default true;

create function public.teacher_set_klepto(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown KleptoKitty setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set klepto_enabled = teacher_set_klepto.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.klepto_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'klepto_life_maths_right', t.life, 'klepto_clock_maths_right', t.clock, 'klepto_safe_maths_right', t.safe,
    'klepto_shop_maths_right', t.shop,
    'klepto_visits', t.visits, 'klepto_days', t.days)
    from public.klepto_saves t where t.player = who),
    jsonb_build_object('klepto_life_maths_right', 0, 'klepto_clock_maths_right', 0, 'klepto_safe_maths_right', 0,
                       'klepto_shop_maths_right', 0,
                       'klepto_visits', 0, 'klepto_days', 0))
$$;

create function public.klepto_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a heist (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.klepto_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.klepto_saves t
$$;

create function public.klepto_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.klepto_visits v where v.player = klepto_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('klepto', 'klepto_enabled', 'public.klepto_counts(uuid)', 'public.klepto_point_rules()',
  'public.klepto_players_list()', null, 'public.klepto_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('klepto_life_maths_right'), ('klepto_clock_maths_right'), ('klepto_safe_maths_right'), ('klepto_shop_maths_right'),
       ('klepto_visits'), ('klepto_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('klepto-first', 'klepto', 'First Heist', '🐈', 'klepto_visits', 1, 1, 'Finish your first heist (5 maths moments).', 1),
  ('klepto-life1', 'klepto', 'Nine Lives', '😺', 'klepto_life_maths_right', 1, 2, 'Win a second chance after being caught.', 1),
  ('klepto-clock5', 'klepto', 'Beat the Clock', '⏱️', 'klepto_clock_maths_right', 5, 3, 'Win extra time 5 times.', 1),
  ('klepto-safe10', 'klepto', 'Safecracker', '🔐', 'klepto_safe_maths_right', 10, 4, 'Crack 10 safes after a mansion.', 2),
  ('klepto-shop5', 'klepto', 'Fancy Cat', '🎩', 'klepto_shop_maths_right', 5, 5, 'Buy 5 looks in the Wardrobe.', 2),
  ('klepto-life25', 'klepto', 'Slippery Cat', '🐾', 'klepto_life_maths_right', 25, 6, 'Win a second chance 25 times.', 2),
  ('klepto-visits25', 'klepto', 'Master Thief', '💎', 'klepto_visits', 25, 7, 'Finish 25 heists.', 3),
  ('klepto-days10', 'klepto', 'Night Prowler', '🌙', 'klepto_days', 10, 8, 'Finish a heist on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: heists finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.snack_saves sh join students s on s.id = sh.player\n',
  E'        from public.snack_saves sh join students s on s.id = sh.player\n'
  || E'      union all\n'
  || E'      select kk.player, ''klepto'', kk.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.klepto_visits v where v.player = kk.player), kk.updated_at)\n'
  || E'        from public.klepto_saves kk join students s on s.id = kk.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_klepto_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('life', t.life, 'clock', t.clock, 'safe', t.safe, 'shop', t.shop,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.klepto_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   klepto-daily  finish 1 heist on 5 of 7 days      klepto-total  finish 5 heists in the week
-- A heist counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('klepto-daily', 'klepto_enabled', 358, 'days', 'klepto_finishes', 1),
  ('klepto-total', 'klepto_enabled', 359, 'total', 'klepto_finishes', 5);

create function public.klepto_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'klepto_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a KleptoKitty quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.klepto_visits
for each row execute function public.klepto_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Paw Trophy, for finishing a heist on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('klepto-paw-trophy', 'klepto', 'Golden Paw Trophy', 'Finish a KleptoKitty heist on 20 different days.', 'trophy', 'once', null, 493);

create function public.klepto_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'klepto-paw-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a KleptoKitty trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.klepto_saves
for each row
execute function public.klepto_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.klepto_load(uuid), public.klepto_open_visit(uuid), public.klepto_start(uuid, text, jsonb),
  public.klepto_claim(uuid, text, integer, boolean, text), public.klepto_save(uuid, integer, jsonb),
  public.teacher_set_klepto(boolean, uuid), public.klepto_counts(uuid), public.klepto_point_rules(), public.klepto_players_list(),
  public.klepto_last_played(uuid), public.teacher_klepto_student(uuid), public.klepto_quest_tally(),
  public.klepto_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_klepto(boolean, uuid), public.teacher_klepto_student(uuid) to authenticated;
grant execute on function
  public.klepto_load(uuid), public.klepto_open_visit(uuid), public.klepto_start(uuid, text, jsonb),
  public.klepto_claim(uuid, text, integer, boolean, text), public.klepto_save(uuid, integer, jsonb)
to service_role;

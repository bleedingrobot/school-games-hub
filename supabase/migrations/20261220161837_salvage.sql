-- Deep Salvage (a little yellow submarine, id salvage): the server side and the hub (docs/SALVAGE-PLAN.md). Copied from
-- KleptoKitty (20261218184704_klepto.sql), which was built like Snack Hole and Cozy Island.
--
-- 1. salvage_saves: one row a pupil. The game's own save ({ text }: credits, upgrades, logbook pages, cargo sold: decides nothing that counts)
--    with its version, and the tallies the server keeps as it marks answers (upgrades fitted, appraisals won, winches won,
--    recharges won, trips finished, days with one). Only the `salvage` server function writes it.
-- 2. salvage_visits: one row a trip (one go: five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in salvage_saves).
-- 3. The switch (per class): app_settings.salvage_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished trip),
--    the Progress tab's "Other games" block, a class quest pair, the Golden Helmet Trophy. Not a season game; no daily
--    limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.salvage_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  upgrade integer not null default 0 check (upgrade >= 0),
  appraise integer not null default 0 check (appraise >= 0),
  winch integer not null default 0 check (winch >= 0),
  recharge integer not null default 0 check (recharge >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.salvage_visits (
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
create unique index salvage_visits_seed on public.salvage_visits (player, seed);
create index salvage_visits_by_player on public.salvage_visits (player, started_at);
create index salvage_visits_open on public.salvage_visits (player) where open;

alter table public.salvage_saves enable row level security;
alter table public.salvage_visits enable row level security;
revoke all on public.salvage_saves, public.salvage_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.salvage_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('upgrade', t.upgrade, 'appraise', t.appraise, 'winch', t.winch, 'recharge', t.recharge,
                                                                  'visits', t.visits, 'days', t.days))
          from public.salvage_saves t where t.player = salvage_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.salvage_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.salvage_visits v where v.player = salvage_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.salvage_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.salvage_visits v where v.player = salvage_start.player and v.seed = salvage_start.seed) then
    return false;
  end if;
  update public.salvage_visits v set open = false where v.player = salvage_start.player and v.open;
  delete from public.salvage_visits v
  where v.player = salvage_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.salvage_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.salvage_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('upgrade', 'appraise', 'winch', 'recharge') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.salvage_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = salvage_claim.player and t.seed = salvage_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.salvage_saves as s (player) values (salvage_claim.player) on conflict on constraint salvage_saves_pkey do nothing;
  update public.salvage_saves s
  set upgrade = s.upgrade + case when right_answer and activity = 'upgrade' then 1 else 0 end,
      appraise = s.appraise + case when right_answer and activity = 'appraise' then 1 else 0 end,
      winch = s.winch + case when right_answer and activity = 'winch' then 1 else 0 end,
      recharge = s.recharge + case when right_answer and activity = 'recharge' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = salvage_claim.player;

  if done then
    update public.salvage_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by salvage_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from salvage_load).
create function public.salvage_save(player uuid, version integer, stash jsonb)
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
    insert into public.salvage_saves (player, stash) values (player, stash)
    on conflict on constraint salvage_saves_pkey do nothing;
  else
    update public.salvage_saves t
    set stash = salvage_save.stash, version = t.version + 1, updated_at = now()
    where t.player = salvage_save.player and t.version = salvage_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column salvage_enabled boolean not null default true;

create function public.teacher_set_salvage(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Deep Salvage setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set salvage_enabled = teacher_set_salvage.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.salvage_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'salvage_upgrade_maths_right', t.upgrade, 'salvage_appraise_maths_right', t.appraise, 'salvage_winch_maths_right', t.winch,
    'salvage_recharge_maths_right', t.recharge,
    'salvage_visits', t.visits, 'salvage_days', t.days)
    from public.salvage_saves t where t.player = who),
    jsonb_build_object('salvage_upgrade_maths_right', 0, 'salvage_appraise_maths_right', 0, 'salvage_winch_maths_right', 0,
                       'salvage_recharge_maths_right', 0,
                       'salvage_visits', 0, 'salvage_days', 0))
$$;

create function public.salvage_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a trip (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.salvage_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.salvage_saves t
$$;

create function public.salvage_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.salvage_visits v where v.player = salvage_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('salvage', 'salvage_enabled', 'public.salvage_counts(uuid)', 'public.salvage_point_rules()',
  'public.salvage_players_list()', null, 'public.salvage_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('salvage_upgrade_maths_right'), ('salvage_appraise_maths_right'), ('salvage_winch_maths_right'), ('salvage_recharge_maths_right'),
       ('salvage_visits'), ('salvage_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('salvage-first', 'salvage', 'First Salvage', '🤿', 'salvage_visits', 1, 1, 'Finish your first trip (5 maths moments).', 1),
  ('salvage-upgrade5', 'salvage', 'Mechanic', '🔧', 'salvage_upgrade_maths_right', 5, 2, 'Fit 5 upgrades in the workshop.', 1),
  ('salvage-appraise10', 'salvage', 'Sharp Eye', '🔍', 'salvage_appraise_maths_right', 10, 3, 'Win 10 appraisals.', 2),
  ('salvage-winch3', 'salvage', 'Saved by the Winch', '⚓', 'salvage_winch_maths_right', 3, 4, 'Winch your finds up safely 3 times.', 2),
  ('salvage-recharge10', 'salvage', 'Full Charge', '🔋', 'salvage_recharge_maths_right', 10, 5, 'Recharge the battery 10 times.', 2),
  ('salvage-days10', 'salvage', 'Sea Days', '🌊', 'salvage_days', 10, 6, 'Dive on 10 different days.', 2),
  ('salvage-upgrade18', 'salvage', 'Master Mechanic', '🛠️', 'salvage_upgrade_maths_right', 18, 7, 'Fit 18 upgrades.', 3),
  ('salvage-visits25', 'salvage', 'Deep Diver', '🐙', 'salvage_visits', 25, 8, 'Finish 25 trips.', 3);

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

-- The Progress tab's "Other games" column: trips finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select ps.player, ''salvage'', ps.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.salvage_visits v where v.player = ps.player), ps.updated_at)\n'
  || E'        from public.salvage_saves ps join students s on s.id = ps.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_salvage_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('upgrade', t.upgrade, 'appraise', t.appraise, 'winch', t.winch, 'recharge', t.recharge,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.salvage_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261218184704_klepto.sql; shared/quests/kinds.ts has the same list):
--   salvage-daily  finish 1 trip on 5 of 7 days      salvage-total  finish 5 trips in the week
-- A trip counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('salvage-daily', 'salvage_enabled', 368, 'days', 'salvage_finishes', 1),
  ('salvage-total', 'salvage_enabled', 369, 'total', 'salvage_finishes', 5);

create function public.salvage_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'salvage_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Deep Salvage quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.salvage_visits
for each row execute function public.salvage_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Helmet Trophy, for finishing a trip on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('salvage-trophy', 'salvage', 'Golden Helmet Trophy', 'Take a Deep Salvage trip on 20 different days.', 'trophy', 'once', null, 499);

create function public.salvage_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'salvage-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Deep Salvage trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.salvage_saves
for each row
execute function public.salvage_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.salvage_load(uuid), public.salvage_open_visit(uuid), public.salvage_start(uuid, text, jsonb),
  public.salvage_claim(uuid, text, integer, boolean, text), public.salvage_save(uuid, integer, jsonb),
  public.teacher_set_salvage(boolean, uuid), public.salvage_counts(uuid), public.salvage_point_rules(), public.salvage_players_list(),
  public.salvage_last_played(uuid), public.teacher_salvage_student(uuid), public.salvage_quest_tally(),
  public.salvage_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_salvage(boolean, uuid), public.teacher_salvage_student(uuid) to authenticated;
grant execute on function
  public.salvage_load(uuid), public.salvage_open_visit(uuid), public.salvage_start(uuid, text, jsonb),
  public.salvage_claim(uuid, text, integer, boolean, text), public.salvage_save(uuid, integer, jsonb)
to service_role;

-- Snack Hole (the 3D hole, id snack): the server side and the hub (docs/COZY-PLAN.md). Built like Cozy Island
-- (20261218012309_cozy.sql).
--
-- 1. snack_saves: one row a pupil. The game's own save ({ text }: cash, upgrades, maps: decides nothing that counts)
--    with its version, and the tallies the server keeps as it marks answers (extra time won, bonus bites won, shop buys,
--    snack stacks finished, days with one). Only the `snack` server function writes it.
-- 2. snack_visits: one row a snack stack (one go: five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in snack_saves).
-- 3. The switch (per class): app_settings.snack_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished stack),
--    the Progress tab's "Other games" block, a class quest pair. Not a season game; no daily limit (it is practice, and
--    points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.snack_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  hole jsonb not null default '{}'::jsonb check (jsonb_typeof(hole) = 'object'),
  version integer not null default 1 check (version >= 1),
  overtime integer not null default 0 check (overtime >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  shop integer not null default 0 check (shop >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  updated_at timestamptz not null default now()
);

create table public.snack_visits (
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
create unique index snack_visits_seed on public.snack_visits (player, seed);
create index snack_visits_by_player on public.snack_visits (player, started_at);
create index snack_visits_open on public.snack_visits (player) where open;

alter table public.snack_saves enable row level security;
alter table public.snack_visits enable row level security;
revoke all on public.snack_saves, public.snack_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { hole, version, tallies } or null if they've never played.
create function public.snack_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('hole', t.hole, 'version', t.version,
                                    'tallies', jsonb_build_object('overtime', t.overtime, 'bonus', t.bonus, 'shop', t.shop,
                                                                  'visits', t.visits, 'days', t.days))
          from public.snack_saves t where t.player = snack_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.snack_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.snack_visits v where v.player = snack_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.snack_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.snack_visits v where v.player = snack_start.player and v.seed = snack_start.seed) then
    return false;
  end if;
  update public.snack_visits v set open = false where v.player = snack_start.player and v.open;
  delete from public.snack_visits v
  where v.player = snack_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.snack_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.snack_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('overtime', 'bonus', 'shop') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.snack_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = snack_claim.player and t.seed = snack_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.snack_saves as s (player) values (snack_claim.player) on conflict on constraint snack_saves_pkey do nothing;
  update public.snack_saves s
  set overtime = s.overtime + case when right_answer and activity = 'overtime' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      shop = s.shop + case when right_answer and activity = 'shop' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = snack_claim.player;

  if done then
    update public.snack_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the hole's own save if the version still matches. Version 0 means the pupil has no hole save yet (a row made
-- by snack_claim keeps version 1 with an empty hole, so a first save then must send 1: the server reads it from snack_load).
create function public.snack_save(player uuid, version integer, hole jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(hole) is distinct from 'object' or version is null or version < 0 or length(hole::text) > 100000 or jsonb_typeof(hole -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.snack_saves (player, hole) values (player, hole)
    on conflict on constraint snack_saves_pkey do nothing;
  else
    update public.snack_saves t
    set hole = snack_save.hole, version = t.version + 1, updated_at = now()
    where t.player = snack_save.player and t.version = snack_save.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column snack_enabled boolean not null default true;

create function public.teacher_set_snack(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Snack Hole setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set snack_enabled = teacher_set_snack.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits and days are effort.
create function public.snack_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'snack_overtime_maths_right', t.overtime, 'snack_bonus_maths_right', t.bonus, 'snack_shop_maths_right', t.shop,
    'snack_visits', t.visits, 'snack_days', t.days)
    from public.snack_saves t where t.player = who),
    jsonb_build_object('snack_overtime_maths_right', 0, 'snack_bonus_maths_right', 0, 'snack_shop_maths_right', 0,
                       'snack_visits', 0, 'snack_days', 0))
$$;

create function public.snack_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a snack stack (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.snack_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.snack_saves t
$$;

create function public.snack_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(v.started_at) from public.snack_visits v where v.player = snack_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('snack', 'snack_enabled', 'public.snack_counts(uuid)', 'public.snack_point_rules()',
  'public.snack_players_list()', null, 'public.snack_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('snack_overtime_maths_right'), ('snack_bonus_maths_right'), ('snack_shop_maths_right'),
       ('snack_visits'), ('snack_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('snack-first', 'snack', 'First Snack Stack', '🕳️', 'snack_visits', 1, 1, 'Finish your first snack stack (5 maths moments).', 1),
  ('snack-overtime1', 'snack', 'Extra Time!', '⏱️', 'snack_overtime_maths_right', 1, 2, 'Win extra time when a round runs out.', 1),
  ('snack-bonus10', 'snack', 'Bonus Muncher', '💰', 'snack_bonus_maths_right', 10, 3, 'Win 10 bonus bites after rounds.', 1),
  ('snack-shop10', 'snack', 'Smart Shopper', '🛒', 'snack_shop_maths_right', 10, 4, 'Buy 10 things in the shop.', 2),
  ('snack-overtime25', 'snack', 'Clock Stopper', '⏰', 'snack_overtime_maths_right', 25, 5, 'Win extra time 25 times.', 2),
  ('snack-shop50', 'snack', 'Big Spender', '🛍️', 'snack_shop_maths_right', 50, 6, 'Buy 50 things in the shop.', 3),
  ('snack-visits25', 'snack', 'Hungry Hole', '🍩', 'snack_visits', 25, 7, 'Finish 25 snack stacks.', 2),
  ('snack-days10', 'snack', 'Daily Snacker', '📅', 'snack_days', 10, 8, 'Finish a snack stack on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: snack stacks finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.cozy_saves c join students s on s.id = c.player\n',
  E'        from public.cozy_saves c join students s on s.id = c.player\n'
  || E'      union all\n'
  || E'      select sh.player, ''snack'', sh.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.snack_visits v where v.player = sh.player), sh.updated_at)\n'
  || E'        from public.snack_saves sh join students s on s.id = sh.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_snack_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('overtime', t.overtime, 'bonus', t.bonus, 'shop', t.shop,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.snack_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   snack-daily  finish 1 snack stack on 5 of 7 days      snack-total  finish 5 snack stacks in the week
-- A stack counts when its last answer closes it (right or wrong); a visit left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('snack-daily', 'snack_enabled', 356, 'days', 'snack_finishes', 1),
  ('snack-total', 'snack_enabled', 357, 'total', 'snack_finishes', 5);

create function public.snack_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'snack_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Snack Hole quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.snack_visits
for each row execute function public.snack_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Snack Hole Cup, for finishing a snack stack on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('snack-hole-cup', 'snack', 'Snack Hole Cup', 'Finish a Snack Hole snack stack on 20 different days.', 'trophy', 'once', null, 491);

create function public.snack_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'snack-hole-cup', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Snack Hole trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.snack_saves
for each row
execute function public.snack_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.snack_load(uuid), public.snack_open_visit(uuid), public.snack_start(uuid, text, jsonb),
  public.snack_claim(uuid, text, integer, boolean, text), public.snack_save(uuid, integer, jsonb),
  public.teacher_set_snack(boolean, uuid), public.snack_counts(uuid), public.snack_point_rules(), public.snack_players_list(),
  public.snack_last_played(uuid), public.teacher_snack_student(uuid), public.snack_quest_tally(),
  public.snack_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_snack(boolean, uuid), public.teacher_snack_student(uuid) to authenticated;
grant execute on function
  public.snack_load(uuid), public.snack_open_visit(uuid), public.snack_start(uuid, text, jsonb),
  public.snack_claim(uuid, text, integer, boolean, text), public.snack_save(uuid, integer, jsonb)
to service_role;

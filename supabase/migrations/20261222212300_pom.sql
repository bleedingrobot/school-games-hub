-- Pom Patrol (3D tower defence with fluffy dogs: 20 patrols over five places; from Mangodude1's MIT game, id pom): the
-- server side and the hub. Copied from Saucer Snatch (20261222203858_saucer.sql).
--
-- 1. pom_saves: one row a pupil. The game's own save ({ text }: stars, treats, training, outfits, the Cat Book, bests:
--    decides nothing that counts) with its version, the tallies the server keeps as it marks answers (Big Howls, bonus bones,
--    dens saved, gold stars, outfits won, maths sets finished, days with one) and patrols finished (counted at most one every 40 seconds, and
--    NZ days with one). Only the `pom` server function writes it.
-- 2. pom_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in pom_saves).
-- 3. The switch (per class): app_settings.pom_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the
--    Progress tab's "Other games" block, a class quest pair (patrols finished), the Golden Paw Trophy. Not a season game.
-- 5. One new patrol a NZ day after the first three: the count lives in the game's own save, the server sends today's
--    allowance from settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the teacher's
--    Unlimited today list and the Century Chest Bonus Turns Day list (mirrors UNLIMITED_GAMES in shared/unlimited.ts).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.pom_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  treat integer not null default 0 check (treat >= 0),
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

create table public.pom_visits (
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
create unique index pom_visits_seed on public.pom_visits (player, seed);
create index pom_visits_by_player on public.pom_visits (player, started_at);
create index pom_visits_open on public.pom_visits (player) where open;

alter table public.pom_saves enable row level security;
alter table public.pom_visits enable row level security;
revoke all on public.pom_saves, public.pom_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.pom_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'treat', t.treat, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.pom_saves t where t.player = pom_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.pom_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.pom_visits v where v.player = pom_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.pom_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.pom_visits v where v.player = pom_start.player and v.seed = pom_start.seed) then
    return false;
  end if;
  update public.pom_visits v set open = false where v.player = pom_start.player and v.open;
  delete from public.pom_visits v
  where v.player = pom_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.pom_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.pom_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'treat', 'rescue', 'star', 'unlock') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.pom_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = pom_claim.player and t.seed = pom_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.pom_saves as s (player) values (pom_claim.player) on conflict on constraint pom_saves_pkey do nothing;
  update public.pom_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      treat = s.treat + case when right_answer and activity = 'treat' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      star = s.star + case when right_answer and activity = 'star' then 1 else 0 end,
      unlock = s.unlock + case when right_answer and activity = 'unlock' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = pom_claim.player;

  if done then
    update public.pom_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by pom_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from pom_load).
create function public.pom_save(player uuid, version integer, stash jsonb)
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
    insert into public.pom_saves (player, stash) values (player, stash)
    on conflict on constraint pom_saves_pkey do nothing;
  else
    update public.pom_saves t
    set stash = pom_save.stash, version = t.version + 1, updated_at = now()
    where t.player = pom_save.player and t.version = pom_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished patrol if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 40 000 ms).
create function public.pom_finish(player uuid, gap_ms integer)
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
  insert into public.pom_saves as s (player) values (pom_finish.player) on conflict on constraint pom_saves_pkey do nothing;
  update public.pom_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = pom_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column pom_enabled boolean not null default true;

create function public.teacher_set_pom(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Pom Patrol setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set pom_enabled = teacher_set_pom.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.pom_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'pom_power_maths_right', t.power, 'pom_treat_maths_right', t.treat, 'pom_rescue_maths_right', t.rescue, 'pom_star_maths_right', t.star,
    'pom_unlock_maths_right', t.unlock,
    'pom_visits', t.visits, 'pom_finishes', t.finishes, 'pom_finish_days', t.finish_days)
    from public.pom_saves t where t.player = who),
    jsonb_build_object('pom_power_maths_right', 0, 'pom_treat_maths_right', 0, 'pom_rescue_maths_right', 0, 'pom_star_maths_right', 0,
                       'pom_unlock_maths_right', 0,
                       'pom_visits', 0, 'pom_finishes', 0, 'pom_finish_days', 0))
$$;

create function public.pom_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.pom_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.pom_saves t
$$;

create function public.pom_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.pom_saves t where t.player = pom_last_played.player))
  from public.pom_visits v where v.player = pom_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('pom', 'pom_enabled', 'public.pom_counts(uuid)', 'public.pom_point_rules()',
  'public.pom_players_list()', null, 'public.pom_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('pom', 'long', 1, 'Longest Long Patrol', '🌙', 'rounds', 1, 0, false, 'pom_saves', 'stash', array['text', 'pom.save', 'long', 'rounds'], 'max', 1, 1000,
   'The most rounds you have finished in one Long Patrol.'),
  ('pom', 'most', 2, 'Most cats in a Long Patrol', '🐱', 'cats', 1, 0, false, 'pom_saves', 'stash', array['text', 'pom.save', 'long', 'sent'], 'max', 1, 1000000,
   'The most cats you have sent home in one Long Patrol.'),
  ('pom', 'sent', 3, 'Cats sent home', '🏠', 'cats', 1, 0, false, 'pom_saves', 'stash', array['text', 'pom.save', 'sent'], 'max', 1, 100000000,
   'Every cat you have ever sent home for its tea.'),
  ('pom', 'quick', 4, 'Quickest first patrol', '⏱️', 'time', 1, 0, true, 'pom_saves', 'stash', array['text', 'pom.save', 'quick'], 'min', 10, 7200,
   'Your fastest win on the very first patrol.');

insert into public.achievement_measures (measure)
values ('pom_power_maths_right'), ('pom_treat_maths_right'), ('pom_rescue_maths_right'), ('pom_star_maths_right'), ('pom_unlock_maths_right'),
       ('pom_visits'), ('pom_finishes'), ('pom_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('pom-first', 'pom', 'First Watch', '🐾', 'pom_finishes', 1, 1, 'Finish your first patrol.', 1),
  ('pom-star3', 'pom', 'Golden Paws', '⭐', 'pom_star_maths_right', 3, 2, 'Win 3 gold stars.', 1),
  ('pom-power5', 'pom', 'Big Howler', '🌕', 'pom_power_maths_right', 5, 3, 'Win the Big Howl 5 times.', 1),
  ('pom-rescue1', 'pom', 'Den Saver', '❤️', 'pom_rescue_maths_right', 1, 4, 'Save the den with a right answer.', 1),
  ('pom-treat10', 'pom', 'Bone Finder', '🦴', 'pom_treat_maths_right', 10, 5, 'Win bonus bones 10 times.', 2),
  ('pom-unlock3', 'pom', 'Best Dressed', '🎩', 'pom_unlock_maths_right', 3, 6, 'Win 3 new hats or scarves.', 2),
  ('pom-finishes25', 'pom', 'Good Dogs', '🐕', 'pom_finishes', 25, 7, 'Finish 25 patrols.', 2),
  ('pom-days10', 'pom', 'Den Days', '📅', 'pom_finish_days', 10, 8, 'Finish a patrol on 10 different days.', 2),
  ('pom-star20', 'pom', 'Top Den Ranger', '🌟', 'pom_star_maths_right', 20, 9, 'Win all 20 gold stars.', 3),
  ('pom-unlock13', 'pom', 'Full Dressing-up Box', '👑', 'pom_unlock_maths_right', 13, 10, 'Win all 13 new hats and scarves.', 3);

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

-- The Progress tab's "Other games" column: patrols finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''pom'', pb.finishes, pb.updated_at\n'
  || E'        from public.pom_saves pb join students s on s.id = pb.player\n'
]]);

-- One new patrol a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''pom'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''pom''']]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_pom_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'treat', t.treat, 'rescue', t.rescue, 'star', t.star, 'unlock', t.unlock,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.pom_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261221053102_crayon.sql; shared/quests/kinds.ts has the same list):
--   pom-daily  finish 2 patrols on 5 of 7 days      pom-total  finish 12 patrols in the week
-- A patrol counts when pom_finish counts it (won or not, Long Patrol too; at most one every 40 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('pom-daily', 'pom_enabled', 782, 'days', 'pom_finishes', 2),
  ('pom-total', 'pom_enabled', 783, 'total', 'pom_finishes', 12);

create function public.pom_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'pom_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Pom Patrol quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.pom_saves
for each row execute function public.pom_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Paw Trophy, for finishing a patrol on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('pom-trophy', 'pom', 'Golden Paw Trophy', 'Finish a patrol on 20 different days.', 'trophy', 'once', null, 812);

create function public.pom_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'pom-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Pom Patrol trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.pom_saves
for each row
execute function public.pom_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.pom_load(uuid), public.pom_open_visit(uuid), public.pom_start(uuid, text, jsonb),
  public.pom_claim(uuid, text, integer, boolean, text), public.pom_save(uuid, integer, jsonb), public.pom_finish(uuid, integer),
  public.teacher_set_pom(boolean, uuid), public.pom_counts(uuid), public.pom_point_rules(), public.pom_players_list(),
  public.pom_last_played(uuid), public.teacher_pom_student(uuid), public.pom_quest_tally(),
  public.pom_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_pom(boolean, uuid), public.teacher_pom_student(uuid) to authenticated;
grant execute on function
  public.pom_load(uuid), public.pom_open_visit(uuid), public.pom_start(uuid, text, jsonb),
  public.pom_claim(uuid, text, integer, boolean, text), public.pom_save(uuid, integer, jsonb), public.pom_finish(uuid, integer)
to service_role;

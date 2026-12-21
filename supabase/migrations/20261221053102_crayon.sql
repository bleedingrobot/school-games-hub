-- Crayon Contraptions (draw the missing crayon parts of a chain-reaction machine; from winchxyz's MIT Crayon Contraptions,
-- id crayon): the server side and the hub. Copied from Doodle Drive (20261220224048_doodle.sql).
--
-- 1. crayon_saves: one row a pupil. The game's own save ({ text }: stars, stickers, levels open, the drawings: decides
--    nothing that counts) with its version, the tallies the server keeps as it marks answers (hints, extra crayon, skip
--    tickets and gold stickers won, maths sets finished, days with one) and levels solved (counted at most one every 8
--    seconds, and NZ days with one). Only the `crayon` server function writes it.
-- 2. crayon_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A:
--    pupils never see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60
--    days old go (the tallies stay in crayon_saves).
-- 3. The switch (per class): app_settings.crayon_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set),
--    the Progress tab's "Other games" block, a class quest pair (levels solved), the Golden Gizmo Trophy. Not a season
--    game; no daily limit (it is practice, and points stop at 40 a day anyway).
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.crayon_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  hint integer not null default 0 check (hint >= 0),
  ink integer not null default 0 check (ink >= 0),
  skip integer not null default 0 check (skip >= 0),
  sticker integer not null default 0 check (sticker >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.crayon_visits (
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
create unique index crayon_visits_seed on public.crayon_visits (player, seed);
create index crayon_visits_by_player on public.crayon_visits (player, started_at);
create index crayon_visits_open on public.crayon_visits (player) where open;

alter table public.crayon_saves enable row level security;
alter table public.crayon_visits enable row level security;
revoke all on public.crayon_saves, public.crayon_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.crayon_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('hint', t.hint, 'ink', t.ink, 'skip', t.skip, 'sticker', t.sticker,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.crayon_saves t where t.player = crayon_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.crayon_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.crayon_visits v where v.player = crayon_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.crayon_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.crayon_visits v where v.player = crayon_start.player and v.seed = crayon_start.seed) then
    return false;
  end if;
  update public.crayon_visits v set open = false where v.player = crayon_start.player and v.open;
  delete from public.crayon_visits v
  where v.player = crayon_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.crayon_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.crayon_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('hint', 'ink', 'skip', 'sticker') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.crayon_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = crayon_claim.player and t.seed = crayon_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.crayon_saves as s (player) values (crayon_claim.player) on conflict on constraint crayon_saves_pkey do nothing;
  update public.crayon_saves s
  set hint = s.hint + case when right_answer and activity = 'hint' then 1 else 0 end,
      ink = s.ink + case when right_answer and activity = 'ink' then 1 else 0 end,
      skip = s.skip + case when right_answer and activity = 'skip' then 1 else 0 end,
      sticker = s.sticker + case when right_answer and activity = 'sticker' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = crayon_claim.player;

  if done then
    update public.crayon_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the stash's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by crayon_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from crayon_load).
create function public.crayon_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 60000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.crayon_saves (player, stash) values (player, stash)
    on conflict on constraint crayon_saves_pkey do nothing;
  else
    update public.crayon_saves t
    set stash = crayon_save.stash, version = t.version + 1, updated_at = now()
    where t.player = crayon_save.player and t.version = crayon_save.version;
  end if;
  return found;
end;
$$;

-- Counts a solved level if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 8 000 ms).
create function public.crayon_finish(player uuid, gap_ms integer)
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
  insert into public.crayon_saves as s (player) values (crayon_finish.player) on conflict on constraint crayon_saves_pkey do nothing;
  update public.crayon_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = crayon_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column crayon_enabled boolean not null default true;

create function public.teacher_set_crayon(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Crayon Contraptions setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set crayon_enabled = teacher_set_crayon.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.crayon_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'crayon_hint_maths_right', t.hint, 'crayon_ink_maths_right', t.ink, 'crayon_skip_maths_right', t.skip,
    'crayon_sticker_maths_right', t.sticker,
    'crayon_visits', t.visits, 'crayon_finishes', t.finishes, 'crayon_finish_days', t.finish_days)
    from public.crayon_saves t where t.player = who),
    jsonb_build_object('crayon_hint_maths_right', 0, 'crayon_ink_maths_right', 0, 'crayon_skip_maths_right', 0,
                       'crayon_sticker_maths_right', 0,
                       'crayon_visits', 0, 'crayon_finishes', 0, 'crayon_finish_days', 0))
$$;

create function public.crayon_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.crayon_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.crayon_saves t
$$;

create function public.crayon_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.crayon_saves t where t.player = crayon_last_played.player))
  from public.crayon_visits v where v.player = crayon_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('crayon', 'crayon_enabled', 'public.crayon_counts(uuid)', 'public.crayon_point_rules()',
  'public.crayon_players_list()', null, 'public.crayon_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('crayon_hint_maths_right'), ('crayon_ink_maths_right'), ('crayon_skip_maths_right'), ('crayon_sticker_maths_right'),
       ('crayon_visits'), ('crayon_finishes'), ('crayon_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('crayon-first', 'crayon', 'It Works!', '⚙️', 'crayon_finishes', 1, 1, 'Solve your first contraption.', 1),
  ('crayon-hint1', 'crayon', 'Peek-a-Boo', '💡', 'crayon_hint_maths_right', 1, 2, 'Win a hint with a right answer.', 1),
  ('crayon-sticker3', 'crayon', 'Sticker Starter', '⭐', 'crayon_sticker_maths_right', 3, 3, 'Win 3 gold stickers.', 1),
  ('crayon-ink3', 'crayon', 'Crayon Collector', '🖍️', 'crayon_ink_maths_right', 3, 4, 'Win 3 extra boxes of crayon.', 2),
  ('crayon-finishes25', 'crayon', 'Chain Reaction', '🔗', 'crayon_finishes', 25, 5, 'Solve 25 contraptions.', 2),
  ('crayon-sticker25', 'crayon', 'Sticker Book', '📒', 'crayon_sticker_maths_right', 25, 6, 'Win 25 gold stickers.', 2),
  ('crayon-visits25', 'crayon', 'Contraption Scholar', '🎓', 'crayon_visits', 25, 7, 'Finish 25 maths sets.', 3),
  ('crayon-days10', 'crayon', 'Tinker Days', '☀️', 'crayon_finish_days', 10, 8, 'Solve a contraption on 10 different days.', 3);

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

-- The Progress tab's "Other games" column: levels solved.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''crayon'', pb.finishes, pb.updated_at\n'
  || E'        from public.crayon_saves pb join students s on s.id = pb.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_crayon_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('hint', t.hint, 'ink', t.ink, 'skip', t.skip, 'sticker', t.sticker,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.crayon_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261220162021_squirm.sql; shared/quests/kinds.ts has the same list):
--   crayon-daily  solve 3 levels on 5 of 7 days      crayon-total  solve 10 levels in the week
-- A level counts when crayon_finish counts it (any stars; at most one every 8 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('crayon-daily', 'crayon_enabled', 452, 'days', 'crayon_finishes', 3),
  ('crayon-total', 'crayon_enabled', 453, 'total', 'crayon_finishes', 10);

create function public.crayon_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'crayon_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Crayon Contraptions quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.crayon_saves
for each row execute function public.crayon_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Gizmo Trophy, for solving a contraption on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('crayon-trophy', 'crayon', 'Golden Gizmo Trophy', 'Solve a contraption on 20 different days.', 'trophy', 'once', null, 567);

create function public.crayon_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'crayon-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Crayon Contraptions trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.crayon_saves
for each row
execute function public.crayon_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.crayon_load(uuid), public.crayon_open_visit(uuid), public.crayon_start(uuid, text, jsonb),
  public.crayon_claim(uuid, text, integer, boolean, text), public.crayon_save(uuid, integer, jsonb), public.crayon_finish(uuid, integer),
  public.teacher_set_crayon(boolean, uuid), public.crayon_counts(uuid), public.crayon_point_rules(), public.crayon_players_list(),
  public.crayon_last_played(uuid), public.teacher_crayon_student(uuid), public.crayon_quest_tally(),
  public.crayon_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_crayon(boolean, uuid), public.teacher_crayon_student(uuid) to authenticated;
grant execute on function
  public.crayon_load(uuid), public.crayon_open_visit(uuid), public.crayon_start(uuid, text, jsonb),
  public.crayon_claim(uuid, text, integer, boolean, text), public.crayon_save(uuid, integer, jsonb), public.crayon_finish(uuid, integer)
to service_role;

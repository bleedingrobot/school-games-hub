-- Valor Party: Boss Rush (five little heroes against 21 giant bosses; from Kenny Tu's MIT game, id valor): the server side and the
-- hub. Copied from Valor Party (20261222200640_valor.sql).
--
-- 1. valor_saves: one row a pupil. The game's own save ({ text }: stars, heroes, experience, skill points, bests: decides nothing
--    that counts) with its version, the tallies the server keeps as it marks answers (full power, team heals, getting back up, new
--    heroes, golden chests, maths sets finished, days with one) and battles finished (counted at most one every 30 seconds, and NZ
--    days with one). Only the `valor` server function writes it.
-- 2. valor_visits: one row a maths set (five maths moments). Its seed, the questions as the server made them (way A: pupils never
--    see the answers) and each answer's mark. A visit closes after its last answer. Closed visits over 60 days old go (the tallies
--    stay in valor_saves).
-- 3. The switch (per class): app_settings.valor_enabled (on to start).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished set), the Progress
--    tab's "Other games" block, a class quest pair (battles finished), the Champion's Shield trophy. Not a season game.
-- 5. One new boss a NZ day after the first three: the count lives in the game's own save, the server sends today's allowance from
--    settings_of (2 on a Double Turns Day, none on an Unlimited today day), so the game joins the teacher's Unlimited today list
--    and the Century Chest Bonus Turns Day list.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.valor_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  power integer not null default 0 check (power >= 0),
  heal integer not null default 0 check (heal >= 0),
  revive integer not null default 0 check (revive >= 0),
  hero integer not null default 0 check (hero >= 0),
  bonus integer not null default 0 check (bonus >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  updated_at timestamptz not null default now()
);

create table public.valor_visits (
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
create unique index valor_visits_seed on public.valor_visits (player, seed);
create index valor_visits_by_player on public.valor_visits (player, started_at);
create index valor_visits_open on public.valor_visits (player) where open;

alter table public.valor_saves enable row level security;
alter table public.valor_visits enable row level security;
revoke all on public.valor_saves, public.valor_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- { stash, version, tallies } or null if they've never played.
create function public.valor_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'bonus', t.bonus,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'finishes', t.finishes, 'finishDays', t.finish_days))
          from public.valor_saves t where t.player = valor_load.player);
end;
$$;

-- The pupil's open visit (with its questions and answers: the server function only), or null.
create function public.valor_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.valor_visits v where v.player = valor_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new visit and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.valor_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.valor_visits v where v.player = valor_start.player and v.seed = valor_start.seed) then
    return false;
  end if;
  update public.valor_visits v set open = false where v.player = valor_start.player and v.open;
  delete from public.valor_visits v
  where v.player = valor_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.valor_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open visit, once; a right one adds to that moment's tally. The visit's last answer closes it and
-- counts the visit (and the NZ day). { finished, right } or null if that slot was marked already or the visit isn't open.
create function public.valor_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('power', 'heal', 'revive', 'hero', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.valor_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = valor_claim.player and t.seed = valor_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.valor_saves as s (player) values (valor_claim.player) on conflict on constraint valor_saves_pkey do nothing;
  update public.valor_saves s
  set power = s.power + case when right_answer and activity = 'power' then 1 else 0 end,
      heal = s.heal + case when right_answer and activity = 'heal' then 1 else 0 end,
      revive = s.revive + case when right_answer and activity = 'revive' then 1 else 0 end,
      hero = s.hero + case when right_answer and activity = 'hero' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = valor_claim.player;

  if done then
    update public.valor_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- Saves the game's own save if the version still matches. Version 0 means the pupil has no stash save yet (a row made
-- by valor_claim keeps version 1 with an empty stash, so a first save then must send 1: the server reads it from valor_load).
create function public.valor_save(player uuid, version integer, stash jsonb)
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
    insert into public.valor_saves (player, stash) values (player, stash)
    on conflict on constraint valor_saves_pkey do nothing;
  else
    update public.valor_saves t
    set stash = valor_save.stash, version = t.version + 1, updated_at = now()
    where t.player = valor_save.player and t.version = valor_save.version;
  end if;
  return found;
end;
$$;

-- Counts a finished battle if the last counted one was at least gap_ms ago, and the NZ day.
-- False: too soon (the server function sends 30 000 ms).
create function public.valor_finish(player uuid, gap_ms integer)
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
  insert into public.valor_saves as s (player) values (valor_finish.player) on conflict on constraint valor_saves_pkey do nothing;
  update public.valor_saves s
  set finishes = s.finishes + 1,
      finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today,
      last_finish_at = now(),
      updated_at = now()
  where s.player = valor_finish.player
    and (s.last_finish_at is null or s.last_finish_at <= now() - make_interval(secs => gap_ms / 1000.0));
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column valor_enabled boolean not null default true;

create function public.teacher_set_valor(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Valor Party setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set valor_enabled = teacher_set_valor.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; visits, finishes and days are effort.
create function public.valor_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'valor_power_maths_right', t.power, 'valor_heal_maths_right', t.heal, 'valor_revive_maths_right', t.revive,
    'valor_hero_maths_right', t.hero, 'valor_bonus_maths_right', t.bonus,
    'valor_visits', t.visits, 'valor_finishes', t.finishes, 'valor_finish_days', t.finish_days)
    from public.valor_saves t where t.player = who),
    jsonb_build_object('valor_power_maths_right', 0, 'valor_heal_maths_right', 0, 'valor_revive_maths_right', 0,
                       'valor_hero_maths_right', 0, 'valor_bonus_maths_right', 0,
                       'valor_visits', 0, 'valor_finishes', 0, 'valor_finish_days', 0))
$$;

create function public.valor_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.valor_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.valor_saves t
$$;

create function public.valor_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.last_finish_at from public.valor_saves t where t.player = valor_last_played.player))
  from public.valor_visits v where v.player = valor_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('valor', 'valor_enabled', 'public.valor_counts(uuid)', 'public.valor_point_rules()',
  'public.valor_players_list()', null, 'public.valor_last_played(uuid)', true);

-- Best scores on the game's board (20261222112455_game_bests.sql), read from the game's own save.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('valor', 'rush', 1, 'Longest Boss Rush', '🔥', 'bosses', 1, 0, false, 'valor_saves', 'stash', array['text', 'valor.board', 'rush'], 'max', 1, 10000,
   'The most bosses you have beaten one after another in Boss Rush.'),
  ('valor', 'beaten', 2, 'Bosses beaten', '🐉', 'bosses', 1, 0, false, 'valor_saves', 'stash', array['text', 'valor.board', 'beaten'], 'max', 1, 100000,
   'Every boss win you have ever had, in all kinds of battle.'),
  ('valor', 'stars', 3, 'Stars won', '⭐', 'stars', 1, 0, false, 'valor_saves', 'stash', array['text', 'valor.board', 'stars'], 'max', 1, 126,
   'Your stars from all 21 bosses, three each, and three more each on Hard.'),
  ('valor', 'golem', 4, 'Fastest Mossback Golem', '⏱️', 's', 0.001, 1, true, 'valor_saves', 'stash', array['text', 'valor.board', 'golem'], 'min', 5000, 1200000,
   'Your quickest win against the first boss.');

insert into public.achievement_measures (measure)
values ('valor_power_maths_right'), ('valor_heal_maths_right'), ('valor_revive_maths_right'), ('valor_hero_maths_right'),
       ('valor_bonus_maths_right'), ('valor_visits'), ('valor_finishes'), ('valor_finish_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('valor-first', 'valor', 'First Quest', '🏁', 'valor_finishes', 1, 1, 'Finish your first boss battle.', 1),
  ('valor-power5', 'valor', 'Full Power', '⚡', 'valor_power_maths_right', 5, 2, 'Win full power 5 times.', 1),
  ('valor-heal3', 'valor', 'Team Medic', '💚', 'valor_heal_maths_right', 3, 3, 'Win a team heal 3 times.', 1),
  ('valor-revive1', 'valor', 'Everybody Up', '🌈', 'valor_revive_maths_right', 1, 4, 'Get your team back up with a right answer.', 1),
  ('valor-hero3', 'valor', 'New Friends', '🤝', 'valor_hero_maths_right', 3, 5, 'Win 3 new heroes.', 2),
  ('valor-bonus10', 'valor', 'Treasure Time', '🎁', 'valor_bonus_maths_right', 10, 6, 'Open 10 golden chests.', 2),
  ('valor-finishes25', 'valor', 'Boss Buster', '🐉', 'valor_finishes', 25, 7, 'Finish 25 boss battles.', 2),
  ('valor-days10', 'valor', 'Hero Days', '📅', 'valor_finish_days', 10, 8, 'Finish a battle on 10 different days.', 2),
  ('valor-hero15', 'valor', 'Everyone Is Here', '👑', 'valor_hero_maths_right', 15, 9, 'Win all 15 new heroes.', 3),
  ('valor-finishes100', 'valor', 'Boss Legend', '🏅', 'valor_finishes', 100, 10, 'Finish 100 boss battles.', 3);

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

-- The Progress tab's "Other games" column: battles finished.
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select pb.player, ''valor'', pb.finishes, pb.updated_at\n'
  || E'        from public.valor_saves pb join students s on s.id = pb.player\n'
]]);

-- One new boss a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list.
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''valor'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''valor''']]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_valor_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('power', t.power, 'heal', t.heal, 'revive', t.revive, 'hero', t.hero, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'finishes', t.finishes, 'finishDays', t.finish_days,
                                    'lastPlayed', t.updated_at)
          from public.valor_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261222200640_waveriders.sql; shared/valor/hub.ts has the same list):
--   valor-daily  finish 2 battles on 5 of 7 days      valor-total  finish 12 battles in the week
-- A battle counts when valor_finish counts it (won or not; at most one every 30 seconds).
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('valor-daily', 'valor_enabled', 690, 'days', 'valor_finishes', 2),
  ('valor-total', 'valor_enabled', 691, 'total', 'valor_finishes', 12);

create function public.valor_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > coalesce(old.finishes, 0) then
    perform public.quest_add(new.player, 'valor_finishes', new.finishes - coalesce(old.finishes, 0));
  end if;
  return null;
exception when others then
  raise warning 'a Valor Party quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.valor_saves
for each row execute function public.valor_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Champion's Shield, for finishing a battle on 20 different NZ days.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('valor-trophy', 'valor', 'Champion’s Shield', 'Finish a battle on 20 different days.', 'trophy', 'once', null, 806);

create function public.valor_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and (tg_op = 'INSERT' or old.finish_days < 20) then
    perform public.award_trophy(new.player, 'valor-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Valor Party trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of finish_days on public.valor_saves
for each row
execute function public.valor_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.valor_load(uuid), public.valor_open_visit(uuid), public.valor_start(uuid, text, jsonb),
  public.valor_claim(uuid, text, integer, boolean, text), public.valor_save(uuid, integer, jsonb), public.valor_finish(uuid, integer),
  public.teacher_set_valor(boolean, uuid), public.valor_counts(uuid), public.valor_point_rules(), public.valor_players_list(),
  public.valor_last_played(uuid), public.teacher_valor_student(uuid), public.valor_quest_tally(),
  public.valor_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_valor(boolean, uuid), public.teacher_valor_student(uuid) to authenticated;
grant execute on function
  public.valor_load(uuid), public.valor_open_visit(uuid), public.valor_start(uuid, text, jsonb),
  public.valor_claim(uuid, text, integer, boolean, text), public.valor_save(uuid, integer, jsonb), public.valor_finish(uuid, integer)
to service_role;

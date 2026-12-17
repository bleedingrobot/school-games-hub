-- Tiny Town (the town builder made from Little City; id tinytown): the server side and the hub (docs/TINYTOWN-PLAN.md
-- section 5). Built the same way as Falcon Flight (20261217151112_falcon.sql).
--
-- 1. tinytown_saves: one row a pupil. Their progress as shared/tinytown/progress.ts keeps it (bricks earned, carts, perfect
--    carts, right answers, biggest town, guide), the town itself (Little City's town code) and its piece count. Saved only by
--    the `tinytown` server function, and only if its version still matches.
-- 2. tinytown_carts: one row a brick cart started. Its questions as the server made them (way A: pupils never see the
--    answers), the answers marked so far (each once), and once finished, right answers and bricks. A seed is used once per
--    pupil and a cart finishes once. Carts over 60 days old go.
-- 3. The switches (per class): app_settings.tinytown_enabled, tinytown_maths ('off', 'choose' or 'on'), teacher_set_tinytown().
-- 4. The hub: hub_games hooks, achievements, a trophy, a daily and a weekly class quest. Not a season game.
-- 5. Shared functions edited by exact match of their newest body (teacher_set_unlimited_today, teacher_progress_other_games),
--    and century_turns_games() made again with tinytown.

create table public.tinytown_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  town text check (town is null or length(town) <= 180000),
  pieces integer not null default 0 check (pieces >= 0),
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now()
);

create table public.tinytown_carts (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9]{6,18}$'),
  maths boolean not null default true,
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  started_at timestamptz not null default now(),
  started_day date not null default (now() at time zone 'Pacific/Auckland')::date,
  finished_at timestamptz,
  finished_day date,
  right_count integer check (right_count is null or right_count >= 0),
  bricks integer check (bricks is null or bricks >= 0)
);
create unique index tinytown_carts_seed on public.tinytown_carts (player, seed);
create index tinytown_carts_by_player on public.tinytown_carts (player, started_at);
create index tinytown_carts_open on public.tinytown_carts (player) where open;

alter table public.tinytown_saves enable row level security;
alter table public.tinytown_carts enable row level security;
revoke all on public.tinytown_saves, public.tinytown_carts from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

create function public.tinytown_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('progress', t.progress, 'town', t.town, 'version', t.version)
          from public.tinytown_saves t where t.player = tinytown_load.player);
end;
$$;

create function public.tinytown_carts_today(player uuid, day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'started', (select count(*) from public.tinytown_carts c where c.player = tinytown_carts_today.player and c.started_day = day),
    'finished', (select count(*) from public.tinytown_carts c where c.player = tinytown_carts_today.player and c.finished_day = day))
$$;

-- The pupil's open cart (at most one), or null.
create function public.tinytown_open_cart(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', c.seed, 'cart', jsonb_build_object('maths', c.maths, 'questions', c.questions, 'marks', c.marks, 'open', c.open))
  from public.tinytown_carts c where c.player = tinytown_open_cart.player and c.open
  order by c.started_at desc limit 1
$$;

-- Keeps a new cart. False if the pupil has used this seed before. (The server function finishes any open cart first.)
create function public.tinytown_start_cart(player uuid, seed text, maths boolean, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or maths is null then
    raise exception 'That cart is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.tinytown_carts c where c.player = tinytown_start_cart.player and c.seed = tinytown_start_cart.seed) then
    return false;
  end if;
  update public.tinytown_carts c set open = false where c.player = tinytown_start_cart.player and c.open;
  delete from public.tinytown_carts c
  where c.player = tinytown_start_cart.player and not c.open and c.started_at < now() - interval '60 days';
  insert into public.tinytown_carts (player, seed, maths, questions) values (player, seed, maths, questions);
  return true;
end;
$$;

create function public.tinytown_cart(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('maths', c.maths, 'questions', c.questions, 'marks', c.marks, 'open', c.open)
  from public.tinytown_carts c where c.player = tinytown_cart.player and c.seed = tinytown_cart.seed
$$;

create function public.tinytown_claim(player uuid, seed text, slot integer, right_answer boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if slot is null or slot < 0 or slot > 20 or right_answer is null then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.tinytown_carts c
  set marks = c.marks || jsonb_build_object(slot::text, right_answer)
  where c.player = tinytown_claim.player and c.seed = tinytown_claim.seed and c.open and not (c.marks ? slot::text);
  return found;
end;
$$;

-- Finishes an open cart and saves the pupil's new progress (with its bricks), together. False if the cart had already
-- finished or the version moved on. Version 0 means the pupil has no save yet.
create function public.tinytown_finish_cart(player uuid, seed text, version integer, progress jsonb, right_count integer, bricks integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or right_count is null or right_count < 0 or bricks is null or bricks < 0
     or version is null or version < 0 then
    raise exception 'That cart is not right.' using errcode = '22023';
  end if;
  perform 1 from public.tinytown_carts c where c.player = tinytown_finish_cart.player and c.seed = tinytown_finish_cart.seed and c.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.tinytown_saves (player, progress) values (player, progress)
    on conflict on constraint tinytown_saves_pkey do nothing;
  else
    update public.tinytown_saves t
    set progress = tinytown_finish_cart.progress, version = t.version + 1, updated_at = now()
    where t.player = tinytown_finish_cart.player and t.version = tinytown_finish_cart.version;
  end if;
  if not found then
    return false;
  end if;
  update public.tinytown_carts c
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      right_count = tinytown_finish_cart.right_count, bricks = tinytown_finish_cart.bricks
  where c.player = tinytown_finish_cart.player and c.seed = tinytown_finish_cart.seed;
  return true;
end;
$$;

create function public.tinytown_save_progress(player uuid, version integer, progress jsonb)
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
    insert into public.tinytown_saves (player, progress) values (player, progress)
    on conflict on constraint tinytown_saves_pkey do nothing;
  else
    update public.tinytown_saves t
    set progress = tinytown_save_progress.progress, version = t.version + 1, updated_at = now()
    where t.player = tinytown_save_progress.player and t.version = tinytown_save_progress.version;
  end if;
  return found;
end;
$$;

-- Saves the town (the server function has read it back and counted its bricks) with the progress. False if the version moved on.
create function public.tinytown_save_town(player uuid, version integer, progress jsonb, town text, pieces integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(progress) is distinct from 'object' or version is null or version < 0 or town is null or length(town) > 180000
     or pieces is null or pieces < 0 then
    raise exception 'That town is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.tinytown_saves (player, progress, town, pieces) values (player, progress, town, pieces)
    on conflict on constraint tinytown_saves_pkey do nothing;
  else
    update public.tinytown_saves t
    set progress = tinytown_save_town.progress, town = tinytown_save_town.town, pieces = tinytown_save_town.pieces,
        version = t.version + 1, updated_at = now()
    where t.player = tinytown_save_town.player and t.version = tinytown_save_town.version;
  end if;
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- The switches
-- ---------------------------------------------------------------------------

alter table public.app_settings add column tinytown_enabled boolean not null default true;
alter table public.app_settings add column tinytown_maths text not null default 'on' check (tinytown_maths in ('off', 'choose', 'on'));

create function public.teacher_set_tinytown(enabled boolean default null, maths text default null, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if (enabled is null and maths is null) or (maths is not null and maths not in ('off', 'choose', 'on')) then
    raise exception 'Unknown Tiny Town setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set tinytown_enabled = coalesce(teacher_set_tinytown.enabled, s.tinytown_enabled),
      tinytown_maths = coalesce(teacher_set_tinytown.maths, s.tinytown_maths)
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- From tinytown_saves.progress: the biggest town (pieces), carts finished, bricks earned, perfect carts (a maths measure:
-- its name ends in maths_right, so the main Leaderboard board leaves it out).
create function public.tinytown_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'tinytown_pieces', coalesce((select (t.progress ->> 'piecesBest')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_carts', coalesce((select (t.progress ->> 'carts')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_bricks', coalesce((select (t.progress ->> 'bricksEarned')::int from public.tinytown_saves t where t.player = who), 0),
    'tinytown_perfect_maths_right', coalesce((select (t.progress ->> 'perfect')::int from public.tinytown_saves t where t.player = who), 0))
$$;

-- The lines on How points work (shared/tinytown/config.ts POINTS and POINT_CARTS_A_DAY).
create function public.tinytown_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Unload a brick cart: 3 points.',
    'All 5 answers right: 2 more.',
    'Only your first 5 brick carts each day earn points.'))
$$;

create function public.tinytown_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.tinytown_saves t
$$;

create function public.tinytown_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.tinytown_saves t where t.player = tinytown_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('tinytown', 'tinytown_enabled', 'public.tinytown_counts(uuid)', 'public.tinytown_point_rules()',
  'public.tinytown_players_list()', null, 'public.tinytown_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('tinytown_pieces'), ('tinytown_carts'), ('tinytown_bricks'), ('tinytown_perfect_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('tinytown-first', 'tinytown', 'First Brick', '🧱', 'tinytown_pieces', 1, 1, 'Build your first piece in Tiny Town.', 1),
  ('tinytown-village', 'tinytown', 'Little Village', '🏡', 'tinytown_pieces', 50, 2, 'Build a town with 50 pieces.', 1),
  ('tinytown-town', 'tinytown', 'Busy Town', '🏘️', 'tinytown_pieces', 200, 3, 'Build a town with 200 pieces.', 2),
  ('tinytown-city', 'tinytown', 'Big City', '🏙️', 'tinytown_pieces', 500, 4, 'Build a town with 500 pieces.', 3),
  ('tinytown-carter', 'tinytown', 'Brick Carter', '🛒', 'tinytown_carts', 10, 5, 'Unload 10 brick carts.', 1),
  ('tinytown-hauler', 'tinytown', 'Brick Hauler', '🚚', 'tinytown_carts', 50, 6, 'Unload 50 brick carts.', 2),
  ('tinytown-maker', 'tinytown', 'Brickmaker', '⚒️', 'tinytown_bricks', 1000, 7, 'Earn 1,000 bricks.', 2),
  ('tinytown-perfect', 'tinytown', 'Perfect Load', '⭐', 'tinytown_perfect_maths_right', 10, 8, 'Get all 5 right in 10 brick carts.', 2);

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

-- Unlimited today: the newest list has 'deepglow', 'brawl' once (20261218042102_boostball.sql put boostball before them).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''deepglow'', ''brawl''',
  E'''deepglow'', ''brawl'', ''tinytown'''
]]);

-- The Progress tab's "Other games" column: pieces in the biggest town. The falcon block is still in the newest body (20261218035237_reel.sql adds after it too).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.falcon_saves f join students s on s.id = f.player\n',
  E'        from public.falcon_saves f join students s on s.id = f.player\n'
  || E'      union all\n'
  || E'      select tt.player, ''tinytown'', coalesce((tt.progress ->> ''piecesBest'')::int, 0), tt.updated_at\n'
  || E'        from public.tinytown_saves tt join students s on s.id = tt.player\n'
]]);

create function public.teacher_tinytown_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('progress', t.progress, 'pieces', t.pieces, 'lastPlayed', t.updated_at)
          from public.tinytown_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Trophy: Tiny Town Trophy, a town of 500 pieces (biggest town reaches 500 in that save). Never for maths.
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('tinytown-trophy', 'tinytown', 'Tiny Town Trophy', 'Build a town of 500 pieces in Tiny Town.', 'trophy', 'once', null, 460);

create function public.tinytown_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((new.progress ->> 'piecesBest')::int, 0) >= 500
     and (tg_op = 'INSERT' or coalesce((old.progress ->> 'piecesBest')::int, 0) < 500) then
    perform public.award_trophy(new.player, 'tinytown-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Tiny Town trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of progress on public.tinytown_saves
for each row
execute function public.tinytown_save_trophies();

-- ---------------------------------------------------------------------------
-- Class quests (20261217234604_falcon_iron_more_quests.sql's pattern; shared/quests/kinds.ts has the same rows):
--   tinytown-daily  unload 1 brick cart on 5 of 7 days     tinytown-total  unload 8 brick carts in the week   (6 carts a day)
-- Any result counts: quests reward playing, never right answers.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('tinytown-daily', 'tinytown_enabled', 340, 'days', 'tinytown_carts', 1),
  ('tinytown-total', 'tinytown_enabled', 341, 'total', 'tinytown_carts', 8);

create function public.tinytown_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'tinytown_carts', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Tiny Town quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.tinytown_carts
for each row execute function public.tinytown_quest_tally();

-- ---------------------------------------------------------------------------
-- Century Chests can give a Bonus Turns Day in Tiny Town too (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks)
-- ---------------------------------------------------------------------------

create or replace function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron',
    'falcon',
    'boostball',
    'brawl',
    'deepglow',
    'tinytown'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.tinytown_load(uuid), public.tinytown_carts_today(uuid, date), public.tinytown_open_cart(uuid),
  public.tinytown_start_cart(uuid, text, boolean, jsonb), public.tinytown_cart(uuid, text),
  public.tinytown_claim(uuid, text, integer, boolean), public.tinytown_finish_cart(uuid, text, integer, jsonb, integer, integer),
  public.tinytown_save_progress(uuid, integer, jsonb), public.tinytown_save_town(uuid, integer, jsonb, text, integer),
  public.teacher_set_tinytown(boolean, text, uuid), public.teacher_tinytown_student(uuid), public.tinytown_save_trophies(),
  public.tinytown_quest_tally(), public.tinytown_counts(uuid), public.tinytown_point_rules(), public.tinytown_players_list(),
  public.tinytown_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_tinytown(boolean, text, uuid), public.teacher_tinytown_student(uuid) to authenticated;
grant execute on function
  public.tinytown_load(uuid), public.tinytown_carts_today(uuid, date), public.tinytown_open_cart(uuid),
  public.tinytown_start_cart(uuid, text, boolean, jsonb), public.tinytown_cart(uuid, text),
  public.tinytown_claim(uuid, text, integer, boolean), public.tinytown_finish_cart(uuid, text, integer, jsonb, integer, integer),
  public.tinytown_save_progress(uuid, integer, jsonb), public.tinytown_save_town(uuid, integer, jsonb, text, integer)
to service_role;

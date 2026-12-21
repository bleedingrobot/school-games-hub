-- Claw Machine (id claw): the server side and the hub (docs/CLAW-PLAN.md). Built like Menagerie
-- (20261220211754_menagerie.sql) plus a play-coin wallet and a toy album. A "coin crate" is a visit: five maths moments
-- (a coin top-up, a Super grip, a double-stars offer).
--
-- 1. claw_saves: one row a pupil. The wallet (filled up to 10 coins on each new NZ day; a coin a go), goes and catches,
--    stars, the toy album (catches of each toy), right answers in each moment, crates finished and days with one. A catch
--    is counted only once for each coin spent (`pending`). Only the `claw` server function writes it.
-- 2. claw_visits: one row a crate. Its seed, the questions as the server made them (way A: pupils never see the answers)
--    and each answer's mark. A crate closes after its last answer. Closed crates over 60 days old go.
-- 3. The switch (per class): app_settings.claw_enabled (on to start; the code switch holds the game back).
-- 4. The hub: hub_games hooks, achievements, points from the function (add_game_points, one row a finished crate), the
--    Progress tab's "Other games" block, a class quest pair and the Golden Claw trophy. No daily limit (coins come from
--    maths).
--
-- The shared teacher_progress_other_games() is changed by exact edit of its newest body (pg_temp.edit_function: if the
-- text is not found exactly once, nothing changes). Pupils can't read or change any of the game's data directly.

create table public.claw_saves (
  player uuid primary key references public.profiles (id) on delete cascade,
  coins integer not null default 10 check (coins between 0 and 99),
  coin_day date,
  grabs integer not null default 0 check (grabs >= 0),
  catches integer not null default 0 check (catches >= 0),
  stars integer not null default 0 check (stars >= 0),
  album jsonb not null default '{}'::jsonb check (jsonb_typeof(album) = 'object'),
  coins_right integer not null default 0 check (coins_right >= 0),
  grip integer not null default 0 check (grip >= 0),
  dbl integer not null default 0 check (dbl >= 0),
  visits integer not null default 0 check (visits >= 0),
  days integer not null default 0 check (days >= 0),
  last_day date,
  pending boolean not null default false,
  last_stars integer not null default 0 check (last_stars >= 0),
  doubled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.claw_visits (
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
create unique index claw_visits_seed on public.claw_visits (player, seed);
create index claw_visits_by_player on public.claw_visits (player, started_at);
create index claw_visits_open on public.claw_visits (player) where open;

alter table public.claw_saves enable row level security;
alter table public.claw_visits enable row level security;
revoke all on public.claw_saves, public.claw_visits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- The tallies as the game reads them.
create function public.claw_tallies_json(t public.claw_saves)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('coins', t.coins, 'grabs', t.grabs, 'catches', t.catches, 'stars', t.stars, 'album', t.album,
                            'coinsRight', t.coins_right, 'grip', t.grip, 'double', t.dbl, 'visits', t.visits, 'days', t.days)
$$;

-- Makes the pupil's row if it's new and fills the wallet up to 10 on a new NZ day. Returns the row.
create function public.claw_row(player uuid)
returns public.claw_saves
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.claw_saves;
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  insert into public.claw_saves as s (player, coin_day) values (claw_row.player, today)
  on conflict on constraint claw_saves_pkey do nothing;
  update public.claw_saves s
  set coins = greatest(s.coins, 10), coin_day = today, updated_at = now()
  where s.player = claw_row.player and s.coin_day is distinct from today;
  select * into r from public.claw_saves s where s.player = claw_row.player;
  return r;
end;
$$;

-- The pupil's tallies (the wallet filled for today).
create function public.claw_load(player uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  return public.claw_tallies_json(public.claw_row(player));
end;
$$;

-- One coin for a go: the coins left, or -1 if the wallet is empty.
create function public.claw_spend(player uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  left_now integer;
begin
  perform public.claw_row(player);
  update public.claw_saves s
  set coins = s.coins - 1, grabs = s.grabs + 1, pending = true, updated_at = now()
  where s.player = claw_spend.player and s.coins > 0
  returning s.coins into left_now;
  return coalesce(left_now, -1);
end;
$$;

-- A toy dropped into the prize hole: counted once for the go paid for, with its stars. Null if no go was waiting.
-- The stars of each toy are the same as shared/claw/config.ts.
create function public.claw_catch(player uuid, toy text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.claw_saves;
  star_count integer := case toy when 'kiwi' then 1 when 'sheep' then 1 when 'penguin' then 3 when 'pukeko' then 3
                                 when 'kea' then 4 when 'kakapo' then 8 end;
begin
  perform public.gem_keep_check_player(player);
  if star_count is null then
    raise exception 'That toy is not in the machine.' using errcode = '22023';
  end if;
  update public.claw_saves s
  set pending = false, catches = s.catches + 1, stars = s.stars + star_count,
      album = s.album || jsonb_build_object(toy, coalesce((s.album ->> toy)::integer, 0) + 1),
      last_stars = star_count, doubled = false, updated_at = now()
  where s.player = claw_catch.player and s.pending
  returning s.* into r;
  if not found then
    return null;
  end if;
  return public.claw_tallies_json(r);
end;
$$;

-- The pupil's open crate (with its questions and answers: the server function only), or null.
create function public.claw_open_visit(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('seed', v.seed, 'questions', v.questions, 'marks', v.marks, 'open', v.open)
  from public.claw_visits v where v.player = claw_open_visit.player and v.open
  order by v.started_at desc limit 1
$$;

-- Keeps a new crate and closes any other open one (with no finish, so it doesn't count). False if the seed was used before.
create function public.claw_start(player uuid, seed text, questions jsonb)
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
  if exists (select 1 from public.claw_visits v where v.player = claw_start.player and v.seed = claw_start.seed) then
    return false;
  end if;
  update public.claw_visits v set open = false where v.player = claw_start.player and v.open;
  delete from public.claw_visits v
  where v.player = claw_start.player and not v.open and v.started_at < now() - interval '60 days';
  insert into public.claw_visits (player, seed, questions) values (player, seed, questions);
  return true;
end;
$$;

-- Marks one answer of an open crate, once, and does what it does: a coin top-up adds 3 coins (1 if wrong, up to 99);
-- a right double-stars answer adds the last catch's stars again (once a catch); a right Super grip is counted. The
-- crate's last answer closes it and counts it (and the NZ day).
-- { finished, right, coins, stars } or null if that slot was marked already or the crate isn't open.
create function public.claw_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  r public.claw_saves;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('coins', 'grip', 'double') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.claw_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = claw_claim.player and t.seed = claw_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  perform public.claw_row(player);
  update public.claw_saves s
  set coins = case when activity = 'coins' then least(99, s.coins + case when right_answer then 3 else 1 end) else s.coins end,
      coins_right = s.coins_right + case when right_answer and activity = 'coins' then 1 else 0 end,
      grip = s.grip + case when right_answer and activity = 'grip' then 1 else 0 end,
      dbl = s.dbl + case when right_answer and activity = 'double' and not s.doubled and s.last_stars > 0 then 1 else 0 end,
      stars = s.stars + case when right_answer and activity = 'double' and not s.doubled then s.last_stars else 0 end,
      doubled = s.doubled or (right_answer and activity = 'double'),
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = claw_claim.player
  returning s.* into r;

  if done then
    update public.claw_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count, 'coins', r.coins, 'stars', r.stars);
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column claw_enabled boolean not null default true;

create function public.teacher_set_claw(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Claw Machine setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set claw_enabled = teacher_set_claw.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks
-- ---------------------------------------------------------------------------

-- Tallies of right answers end maths_right, so the boards leave them out; catches, the album, crates and days are effort.
create function public.claw_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'claw_catches', t.catches,
    'claw_kinds', (select count(*) from jsonb_each(t.album) a where a.value::text::integer > 0),
    'claw_rare', coalesce((t.album ->> 'penguin')::integer, 0) + coalesce((t.album ->> 'pukeko')::integer, 0)
                 + coalesce((t.album ->> 'kea')::integer, 0) + coalesce((t.album ->> 'kakapo')::integer, 0),
    'claw_golden', coalesce((t.album ->> 'kakapo')::integer, 0),
    'claw_coins_maths_right', t.coins_right, 'claw_grip_maths_right', t.grip, 'claw_double_maths_right', t.dbl,
    'claw_visits', t.visits, 'claw_days', t.days)
    from public.claw_saves t where t.player = who),
    jsonb_build_object('claw_catches', 0, 'claw_kinds', 0, 'claw_rare', 0, 'claw_golden', 0, 'claw_coins_maths_right', 0,
                       'claw_grip_maths_right', 0, 'claw_double_maths_right', 0, 'claw_visits', 0, 'claw_days', 0))
$$;

create function public.claw_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a coin crate (five maths moments): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.claw_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.claw_saves t
$$;

create function public.claw_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select greatest(max(v.started_at), (select t.updated_at from public.claw_saves t where t.player = claw_last_played.player))
  from public.claw_visits v where v.player = claw_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('claw', 'claw_enabled', 'public.claw_counts(uuid)', 'public.claw_point_rules()',
  'public.claw_players_list()', null, 'public.claw_last_played(uuid)', true);

insert into public.achievement_measures (measure)
values ('claw_catches'), ('claw_kinds'), ('claw_rare'), ('claw_golden'), ('claw_coins_maths_right'),
       ('claw_grip_maths_right'), ('claw_double_maths_right'), ('claw_visits'), ('claw_days');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('claw-first', 'claw', 'First Prize', '🧸', 'claw_catches', 1, 1, 'Win your first toy from the claw machine.', 1),
  ('claw-rare', 'claw', 'Rare Find', '💎', 'claw_rare', 1, 2, 'Win a rare toy: a penguin, a pūkeko, a kea or the golden kākāpō.', 1),
  ('claw-grip10', 'claw', 'Iron Grip', '💪', 'claw_grip_maths_right', 10, 3, 'Win 10 Super grips with right answers.', 2),
  ('claw-double10', 'claw', 'Star Doubler', '✨', 'claw_double_maths_right', 10, 4, 'Double the stars for 10 toys.', 2),
  ('claw-catch25', 'claw', 'Prize Collector', '🎁', 'claw_catches', 25, 5, 'Win 25 toys.', 2),
  ('claw-golden', 'claw', 'Golden Kākāpō', '🌟', 'claw_golden', 1, 6, 'Win the very rare golden kākāpō.', 2),
  ('claw-album', 'claw', 'Full Album', '📔', 'claw_kinds', 6, 7, 'Win one of every toy in the machine.', 3),
  ('claw-catch100', 'claw', 'Claw Champion', '🏅', 'claw_catches', 100, 8, 'Win 100 toys.', 3),
  ('claw-visits25', 'claw', 'Coin Collector', '🪙', 'claw_visits', 25, 9, 'Finish 25 coin crates.', 2),
  ('claw-days10', 'claw', 'Arcade Regular', '📅', 'claw_days', 10, 10, 'Finish a coin crate on 10 different days.', 3);

-- ---------------------------------------------------------------------------
-- The Progress tab's "Other games" column: coin crates finished. Anchored on Menagerie's block
-- (20261220211754_menagerie.sql); the anchor line stays, so other games can anchor on it too.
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
  E'        from public.menagerie_saves mg join students s on s.id = mg.player\n',
  E'        from public.menagerie_saves mg join students s on s.id = mg.player\n'
  || E'      union all\n'
  || E'      select cw.player, ''claw'', cw.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.claw_visits v where v.player = cw.player), cw.updated_at)\n'
  || E'        from public.claw_saves cw join students s on s.id = cw.player\n'
]]);

-- ---------------------------------------------------------------------------
-- The teacher's read of one pupil: tallies and when they last played; null if they haven't played.
-- ---------------------------------------------------------------------------

create function public.teacher_claw_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.claw_tallies_json(t) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.claw_saves t where t.player = student);
end;
$$;

-- ---------------------------------------------------------------------------
-- Class quests (same pattern as 20261217234604_falcon_iron_more_quests.sql; shared/quests/kinds.ts has the same list):
--   claw-daily  finish 1 coin crate on 5 of 7 days      claw-total  finish 5 coin crates in the week
-- A crate counts when its last answer closes it (right or wrong); one left open and replaced doesn't count.
-- ---------------------------------------------------------------------------

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('claw-daily', 'claw_enabled', 486, 'days', 'claw_finishes', 1),
  ('claw-total', 'claw_enabled', 487, 'total', 'claw_finishes', 5);

create function public.claw_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'claw_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Claw Machine quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.claw_visits
for each row execute function public.claw_quest_tally();

-- ---------------------------------------------------------------------------
-- The trophy: the Golden Claw, for finishing a coin crate on 20 different NZ days (right or wrong answers alike).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('claw-golden-claw', 'claw', 'Golden Claw', 'Finish a Claw Machine coin crate on 20 different days.', 'trophy', 'once', null, 612);

create function public.claw_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'claw-golden-claw', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Claw Machine trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.claw_saves
for each row
execute function public.claw_save_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.claw_tallies_json(public.claw_saves), public.claw_row(uuid), public.claw_load(uuid), public.claw_spend(uuid),
  public.claw_catch(uuid, text), public.claw_open_visit(uuid), public.claw_start(uuid, text, jsonb),
  public.claw_claim(uuid, text, integer, boolean, text), public.teacher_set_claw(boolean, uuid), public.claw_counts(uuid),
  public.claw_point_rules(), public.claw_players_list(), public.claw_last_played(uuid), public.teacher_claw_student(uuid),
  public.claw_quest_tally(), public.claw_save_trophies()
from public, anon, authenticated;
grant execute on function public.teacher_set_claw(boolean, uuid), public.teacher_claw_student(uuid) to authenticated;
grant execute on function
  public.claw_load(uuid), public.claw_spend(uuid), public.claw_catch(uuid, text), public.claw_open_visit(uuid),
  public.claw_start(uuid, text, jsonb), public.claw_claim(uuid, text, integer, boolean, text)
to service_role;

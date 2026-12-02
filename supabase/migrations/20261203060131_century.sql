-- Century Club (id century): 100 maths ladder questions a day (docs/plans/ladder-100/PLAN.md, stage L1).
--
-- 1. century_sets: one row a set of 10 questions the `century` server function made (kept where pupils can't read them),
--    the answers marked so far, and whether the set is finished. A pupil's last SETS_KEPT sets are kept.
-- 2. century_days: one row a pupil a New Zealand day: answers counted (right or wrong, not guesses, at most 200), by mode
--    and by pick, sets finished, best flame, when the 100 was reached.
-- 3. century_stats: one row a pupil: running totals and streaks for the achievements, trophies and titles (stages L3, L4).
-- 4. century_record(): marks slots once, counts the day, gives points at 25, 50, 75 and 100 (2 + 2 + 2 + 4) and keeps the
--    streaks. Server key only.
-- 5. my_century(): the pupil's own page read.
-- 6. The switch (app_settings.century_enabled, on to start; the code switch holds the page back) and the hub hooks.

create table public.century_sets (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9a-f]{16,40}$'),
  mode text not null check (mode in ('speed', 'chill')),
  pick text not null check (pick in ('step', 'past', 'new')),
  skills text[] not null check (cardinality(skills) between 1 and 20),
  questions jsonb not null check (jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 1 and 20),
  answered jsonb not null default '{}'::jsonb check (jsonb_typeof(answered) = 'object'),
  done boolean not null default false,
  day date not null default (now() at time zone 'Pacific/Auckland')::date,
  started_at timestamptz not null default now()
);
create unique index century_sets_seed on public.century_sets (player, seed);
create index century_sets_by_player on public.century_sets (player, started_at);

create table public.century_days (
  player uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  answered integer not null default 0 check (answered between 0 and 200),
  right_answers integer not null default 0 check (right_answers >= 0),
  speed integer not null default 0 check (speed >= 0),
  chill integer not null default 0 check (chill >= 0),
  on_step integer not null default 0 check (on_step >= 0),
  on_past integer not null default 0 check (on_past >= 0),
  on_new integer not null default 0 check (on_new >= 0),
  speed_sets integer not null default 0 check (speed_sets >= 0),
  chill_sets integer not null default 0 check (chill_sets >= 0),
  best_flame integer not null default 0 check (best_flame between 0 and 1000),
  first_at timestamptz not null default now(),
  done_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (player, day)
);
create index century_days_by_day on public.century_days (day);

create table public.century_stats (
  player uuid primary key references public.profiles (id) on delete cascade,
  answers integer not null default 0 check (answers >= 0),
  days_100 integer not null default 0 check (days_100 >= 0),
  best_day integer not null default 0 check (best_day >= 0),
  streak integer not null default 0 check (streak >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  last_school_100 date,
  full_weeks integer not null default 0 check (full_weeks >= 0),
  both_days integer not null default 0 check (both_days >= 0),
  early_days integer not null default 0 check (early_days >= 0),
  home_days integer not null default 0 check (home_days >= 0),
  weekend_days integer not null default 0 check (weekend_days >= 0),
  comebacks integer not null default 0 check (comebacks >= 0),
  speed_sets integer not null default 0 check (speed_sets >= 0),
  chill_sets integer not null default 0 check (chill_sets >= 0),
  past_answers integer not null default 0 check (past_answers >= 0),
  new_skills text[] not null default '{}' check (cardinality(new_skills) <= 400),
  best_flame integer not null default 0 check (best_flame between 0 and 1000),
  updated_at timestamptz not null default now()
);

alter table public.century_sets enable row level security;
alter table public.century_days enable row level security;
alter table public.century_stats enable row level security;
revoke all on public.century_sets, public.century_days, public.century_stats from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Days
-- ---------------------------------------------------------------------------

-- The New Zealand date now.
create function public.century_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Pacific/Auckland')::date
$$;

-- The school day (Monday to Friday) before a date.
create function public.century_school_day_before(d date)
returns date
language sql
immutable
set search_path = ''
as $$
  select case extract(isodow from d)::int when 1 then d - 3 when 7 then d - 2 else d - 1 end
$$;

-- A pupil's streak as it stands today: school days in a row with 100, still alive if the last one was today or the school
-- day before.
create function public.century_live_streak(s public.century_stats)
returns integer
language sql
stable
set search_path = ''
as $$
  select case when s.last_school_100 is not null
                and s.last_school_100 >= public.century_school_day_before(public.century_today())
              then s.streak else 0 end
$$;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- Answers counted today.
create function public.century_counted_today(player uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select d.answered from public.century_days d
                   where d.player = century_counted_today.player and d.day = public.century_today()), 0)
$$;

-- Keeps a new set (and drops the pupil's oldest beyond the newest `keep`). False if the seed was used before.
create function public.century_store_set(player uuid, seed text, mode text, pick text, skills text[], questions jsonb, keep integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if exists (select 1 from public.century_sets s where s.player = century_store_set.player and s.seed = century_store_set.seed) then
    return false;
  end if;
  delete from public.century_sets s
  where s.player = century_store_set.player
    and s.id not in (select k.id from public.century_sets k where k.player = century_store_set.player
                     order by k.started_at desc limit greatest(coalesce(keep, 60), 1) - 1);
  insert into public.century_sets (player, seed, mode, pick, skills, questions)
  values (player, seed, mode, pick, skills, questions);
  return true;
end;
$$;

-- A set as the function keeps it, or null if it isn't this pupil's.
create function public.century_load_set(player uuid, seed text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('mode', s.mode, 'pick', s.pick, 'skills', to_jsonb(s.skills), 'questions', s.questions,
                            'answered', s.answered, 'done', s.done)
  from public.century_sets s where s.player = century_load_set.player and s.seed = century_load_set.seed
$$;

-- Marks the slots of a set (each slot once), counts them on today's row and the pupil's totals, gives points at the
-- checkpoints and keeps the streaks. `items` = [{slot, value, right, counts}] already marked by the function; `counts` is
-- false for a guess. `points` = {"25": 2, ...}; `daily_max` the most a day counts.
-- Returns {claimed: [slot], right: [slot], day: {...}, reached: [checkpoint], setDone}.
create function public.century_record(player uuid, seed text, items jsonb, flame integer, points jsonb, daily_max integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.century_sets;
  today date := public.century_today();
  item jsonb;
  slot integer;
  claimed integer[] := '{}';
  rights integer[] := '{}';
  counted integer := 0;
  right_counted integer := 0;
  before integer;
  added integer;
  after integer;
  reached integer[] := '{}';
  cp integer;
  set_done boolean := false;
  st public.century_stats;
  d public.century_days;
  week_done integer;
begin
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 20
     or flame is null or flame not between 0 and 1000 or jsonb_typeof(points) is distinct from 'object'
     or daily_max is null or daily_max not between 1 and 200 then
    raise exception 'Those answers are not right.' using errcode = '22023';
  end if;
  select * into s from public.century_sets k where k.player = century_record.player and k.seed = century_record.seed for update;
  if not found then
    raise exception 'No such set.' using errcode = '22023';
  end if;

  for item in select * from jsonb_array_elements(items) loop
    slot := (item ->> 'slot')::integer;
    if slot is null or slot < 0 or slot >= jsonb_array_length(s.questions) or s.answered ? slot::text or slot = any(claimed) then
      continue;
    end if;
    claimed := claimed || slot;
    s.answered := s.answered || jsonb_build_object(slot::text, jsonb_build_object('value', item -> 'value', 'right', (item ->> 'right')::boolean));
    if (item ->> 'right')::boolean then rights := rights || slot; end if;
    if coalesce((item ->> 'counts')::boolean, true) then
      counted := counted + 1;
      if (item ->> 'right')::boolean then right_counted := right_counted + 1; end if;
    end if;
  end loop;

  if cardinality(claimed) = 0 then
    return jsonb_build_object('claimed', '[]'::jsonb, 'right', '[]'::jsonb, 'reached', '[]'::jsonb, 'setDone', s.done,
      'day', (select to_jsonb(x) - 'player' from public.century_days x where x.player = century_record.player and x.day = today));
  end if;

  set_done := not s.done and (select count(*) from jsonb_object_keys(s.answered)) >= jsonb_array_length(s.questions);
  update public.century_sets k set answered = s.answered, done = k.done or set_done where k.id = s.id;

  insert into public.century_days as x (player, day) values (player, today) on conflict on constraint century_days_pkey do nothing;
  select * into d from public.century_days x where x.player = century_record.player and x.day = today for update;
  before := d.answered;
  added := greatest(0, least(counted, daily_max - before));
  after := before + added;

  update public.century_days x set
    answered = after,
    right_answers = x.right_answers + least(right_counted, added),
    speed = x.speed + case when s.mode = 'speed' then added else 0 end,
    chill = x.chill + case when s.mode = 'chill' then added else 0 end,
    on_step = x.on_step + case when s.pick = 'step' then added else 0 end,
    on_past = x.on_past + case when s.pick = 'past' then added else 0 end,
    on_new = x.on_new + case when s.pick = 'new' then added else 0 end,
    speed_sets = x.speed_sets + case when set_done and s.mode = 'speed' then 1 else 0 end,
    chill_sets = x.chill_sets + case when set_done and s.mode = 'chill' then 1 else 0 end,
    -- The flame is the browser's count of right answers in a row: never more than the right answers counted today.
    best_flame = greatest(x.best_flame, least(flame, x.right_answers + least(right_counted, added))),
    done_at = case when x.done_at is null and after >= 100 then now() else x.done_at end,
    updated_at = now()
  where x.player = century_record.player and x.day = today
  returning * into d;

  insert into public.century_stats as t (player) values (player) on conflict on constraint century_stats_pkey do nothing;
  update public.century_stats t set
    answers = t.answers + added,
    best_day = greatest(t.best_day, after),
    speed_sets = t.speed_sets + case when set_done and s.mode = 'speed' then 1 else 0 end,
    chill_sets = t.chill_sets + case when set_done and s.mode = 'chill' then 1 else 0 end,
    past_answers = t.past_answers + case when s.pick = 'past' then added else 0 end,
    new_skills = case when s.pick = 'new' and added > 0
                      then (select coalesce(array_agg(distinct v), '{}') from unnest(t.new_skills || s.skills) v)
                      else t.new_skills end,
    best_flame = greatest(t.best_flame, d.best_flame),
    updated_at = now()
  where t.player = century_record.player
  returning * into st;

  foreach cp in array array[25, 50, 75, 100] loop
    if before < cp and after >= cp then
      reached := reached || cp;
      perform public.add_game_points(player, 'century', coalesce((points ->> cp::text)::integer, 0), 'century:' || today || ':' || cp);
    end if;
  end loop;

  -- The daily 100: streaks and the days the achievements count.
  if 100 = any(reached) then
    st.days_100 := st.days_100 + 1;
    if extract(isodow from today) between 1 and 5 then
      if st.last_school_100 is not null and today - st.last_school_100 >= 8 then
        st.comebacks := st.comebacks + 1;
      end if;
      if st.last_school_100 = public.century_school_day_before(today) then
        st.streak := st.streak + 1;
      elsif st.last_school_100 is distinct from today then
        st.streak := 1;
      end if;
      st.last_school_100 := today;
      st.best_streak := greatest(st.best_streak, st.streak);
      select count(*) into week_done from public.century_days w
      where w.player = century_record.player and w.done_at is not null
        and w.day between today - (extract(isodow from today)::int - 1) and today - (extract(isodow from today)::int - 1) + 4;
      if week_done = 5 then st.full_weeks := st.full_weeks + 1; end if;
    else
      st.weekend_days := st.weekend_days + 1;
    end if;
    if (now() at time zone 'Pacific/Auckland')::time < '09:00' then st.early_days := st.early_days + 1; end if;
    if public.home_time(now()) then st.home_days := st.home_days + 1; end if;
    if d.speed > 0 and d.chill > 0 then st.both_days := st.both_days + 1; end if;
    update public.century_stats t set
      days_100 = st.days_100, streak = st.streak, best_streak = st.best_streak, last_school_100 = st.last_school_100,
      full_weeks = st.full_weeks, weekend_days = st.weekend_days, early_days = st.early_days, home_days = st.home_days,
      both_days = st.both_days, comebacks = st.comebacks
    where t.player = century_record.player;
  end if;

  if cardinality(reached) > 0 or set_done then
    -- Trophies, titles and frames (century_awards, 20261203062940_century_awards.sql): a failure never stops the count.
    begin
      perform public.century_awards(player, 100 = any(reached));
    exception when others then
      raise warning 'century awards for %: %', player, sqlerrm;
    end;
    perform public.game_progress_changed(player, 'century');
  end if;

  return jsonb_build_object('claimed', to_jsonb(claimed), 'right', to_jsonb(rights), 'reached', to_jsonb(reached),
    'setDone', set_done, 'day', to_jsonb(d) - 'player');
end;
$$;

-- ---------------------------------------------------------------------------
-- The pupil's read
-- ---------------------------------------------------------------------------

-- Today's row, the totals, the live streak, this week (Monday to Friday) and whether the class has Century Club on.
create function public.my_century()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := public.century_today();
  monday date := today - (extract(isodow from today)::int - 1);
  st public.century_stats;
begin
  if me is null then
    raise exception 'Please sign in.' using errcode = '42501';
  end if;
  select * into st from public.century_stats t where t.player = me;
  return jsonb_build_object(
    'on', coalesce((select s.century_enabled from public.settings_of(me) s limit 1), true),
    'today', (select to_jsonb(x) - 'player' from public.century_days x where x.player = me and x.day = today),
    'stats', case when st.player is null then null else to_jsonb(st) - 'player' - 'new_skills'
                  || jsonb_build_object('new_skills', cardinality(st.new_skills), 'streak', public.century_live_streak(st)) end,
    'week', (select jsonb_agg(jsonb_build_object('day', g.day::date, 'answered', coalesce(x.answered, 0), 'done', x.done_at is not null) order by g.day)
             from generate_series(monday, monday + 4, interval '1 day') g(day)
             left join public.century_days x on x.player = me and x.day = g.day::date)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- The switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column century_enabled boolean not null default true;

create function public.teacher_set_century(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Century Club setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set century_enabled = teacher_set_century.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hooks (the achievements are in 20261203062940_century_awards.sql)
-- ---------------------------------------------------------------------------

-- Measures: effort only (answers, days, sets). New steps tried shows maths level, so it ends in _step; the flame is a
-- speed best, so it ends in _step too: the boards leave both out.
create function public.century_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with t as (select * from public.century_stats s where s.player = who)
  select jsonb_build_object(
    'century_days', coalesce((select days_100 from t), 0),
    'century_answers', coalesce((select answers from t), 0),
    'century_streak', coalesce((select best_streak from t), 0),
    'century_full_weeks', coalesce((select full_weeks from t), 0),
    'century_best_day', coalesce((select best_day from t), 0),
    'century_speed_sets', coalesce((select speed_sets from t), 0),
    'century_chill_sets', coalesce((select chill_sets from t), 0),
    'century_both_days', coalesce((select both_days from t), 0),
    'century_past', coalesce((select past_answers from t), 0),
    'century_early', coalesce((select early_days from t), 0),
    'century_home', coalesce((select home_days from t), 0),
    'century_weekend', coalesce((select weekend_days from t), 0),
    'century_comebacks', coalesce((select comebacks from t), 0),
    'century_new_step', coalesce((select cardinality(new_skills) from t), 0),
    'century_flame_step', coalesce((select best_flame from t), 0))
$$;

create function public.century_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Answer 25, 50 and 75 Century Club questions in a day: 2 points each.',
    'Reach your daily 100: 4 more points.'))
$$;

create function public.century_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select s.player from public.century_stats s
$$;

create function public.century_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(d.updated_at) from public.century_days d where d.player = century_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('century', 'century_enabled', 'public.century_counts(uuid)', 'public.century_point_rules()',
  'public.century_players_list()', null, 'public.century_last_played(uuid)', true);

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.century_today(), public.century_school_day_before(date), public.century_live_streak(public.century_stats),
  public.century_counted_today(uuid), public.century_store_set(uuid, text, text, text, text[], jsonb, integer),
  public.century_load_set(uuid, text), public.century_record(uuid, text, jsonb, integer, jsonb, integer),
  public.my_century(), public.teacher_set_century(boolean, uuid),
  public.century_counts(uuid), public.century_point_rules(), public.century_players_list(), public.century_last_played(uuid)
from public, anon, authenticated;
grant execute on function public.my_century(), public.teacher_set_century(boolean, uuid) to authenticated;
grant execute on function
  public.century_counted_today(uuid), public.century_store_set(uuid, text, text, text, text[], jsonb, integer),
  public.century_load_set(uuid, text), public.century_record(uuid, text, jsonb, integer, jsonb, integer)
to service_role;

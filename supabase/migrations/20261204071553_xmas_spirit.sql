-- Christmas Spirit: a whole-school December quest for Years 4 to 6 (docs/plans/xmas-spirit/PLAN.md, James 4 Dec 2026 NZ).
-- Off until a school admin starts it (James: only admins start whole-school quests); then one easy challenge in each of 10
-- games, counted until 31 December (NZ). Every challenge finished adds to one school
-- Spirit meter that lights a big Christmas tree for everyone. Over-the-top Christmas rewards along the way.
--
--   1. xmas_challenges: the 10 challenges (mirrors XMAS_CHALLENGES in shared/xmas/challenges.ts; a test checks)
--   2. Who and when: xmas_runs (started and stopped by a school admin), xmas_running(), xmas_player(); admin_xmas(),
--      admin_start_xmas(), admin_stop_xmas()
--   3. quest_add() keeps December tallies for Christmas players too (body copied from 20261118003100, plus the Christmas part)
--   4. xmas_wins, xmas_check(), xmas_awards(): titles, frames and the Christmas Spirit trophy
--   5. my_xmas() for the home page, teacher_xmas_class() for the teacher's Quests tab
--   6. Who can call what
--
-- Counting rides on quest_tallies (the class quests' watchers on each game's own table), so no game's code changes. Days
-- before this went live only count where a class quest was already keeping that game's tally.

-- 1. The challenges -------------------------------------------------------------

create table public.xmas_challenges (
  id text primary key check (id ~ '^[a-z][a-z-]{0,23}$'),
  measure text not null unique check (measure ~ '^[a-z][a-z_]{0,31}$'),
  amount integer not null check (amount between 1 and 1000),
  sort integer not null
);
alter table public.xmas_challenges enable row level security;
comment on table public.xmas_challenges is 'Christmas Spirit (December 2026): the 10 easy challenges, each a quest_tallies measure and a December total.';

insert into public.xmas_challenges (id, measure, amount, sort) values
  ('toonflap', 'toonflap_runs', 5, 1),
  ('goblinstorm', 'goblinstorm_runs', 3, 2),
  ('archery', 'archery_fights', 2, 3),
  ('diamond', 'diamond_levels', 3, 4),
  ('neonjump', 'neonjump_finishes', 2, 5),
  ('marble', 'marble_runs', 3, 6),
  ('potion', 'potion_answers', 20, 7),
  ('dragon-maths', 'lord_arena', 2, 8),
  ('isles', 'isles_races', 2, 9),
  ('bonkers', 'bonkers_adventures', 1, 10);

-- 2. Who and when -----------------------------------------------------------------

-- One row per school once an admin has started it. Stopping keeps the row (and every win); starting again clears stopped_at.
create table public.xmas_runs (
  school_id integer primary key,
  started_on date not null,
  started_by uuid references public.profiles (id) on delete set null,
  stopped_at timestamptz
);
alter table public.xmas_runs enable row level security;
comment on table public.xmas_runs is 'Christmas Spirit (December 2026): started and stopped by a school admin, one row per school.';

-- Whether Christmas Spirit is counting at a school on a NZ day: started, not stopped, in December 2026.
create function public.xmas_running(school integer, on_day date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select on_day between date '2026-12-01' and date '2026-12-31' and exists (
    select 1 from public.xmas_runs r where r.school_id = school and r.stopped_at is null and on_day >= r.started_on)
$$;

-- Years 4 to 6 pupils, and teachers (they can play along). Hidden accounts are left out.
create function public.xmas_player(who uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = who and not p.hidden
      and (p.role = 'teacher' or (p.role = 'student' and coalesce(public.year_level_of(p.id), 0) between 4 and 6)))
$$;

-- 4 (first, so quest_add can call it). Wins and awards ----------------------------

create table public.xmas_wins (
  player uuid not null references public.profiles (id) on delete cascade,
  challenge text not null references public.xmas_challenges (id),
  school_id integer,
  won_at timestamptz not null default now(),
  primary key (player, challenge)
);
alter table public.xmas_wins enable row level security;
create index xmas_wins_school on public.xmas_wins (school_id);
comment on table public.xmas_wins is 'Christmas Spirit (December 2026): which challenges a player finished. Each one adds to the school meter.';

-- Christmas titles (the gold ones are special titles) and frames.
create or replace function public.special_title_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'ultimate-dragon-slayer',
    'tess-the-best',
    'the-famous',
    'the-gem-lord',
    'sky-isle-queen',
    'century-hero',
    'century-climber',
    'century-ninja',
    'century-brain',
    'century-rung-runner',
    'century-unstoppable',
    'century-crusher',
    'century-speed-spark',
    'century-calm',
    'century-centurion',
    'xmas-elf',
    'xmas-snow-wizard',
    'xmas-reindeer',
    'xmas-legend'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- Mirrors XMAS_FRAMES in shared/quests/frames.ts (shared/quests/frames.test.ts checks they match).
create function public.xmas_frame_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'xmas-candy',
    'xmas-lights',
    'xmas-star'
  ]::text[]
$$;

revoke execute on function public.xmas_frame_ids() from public, anon, authenticated;

alter table public.owned_frames drop constraint owned_frames_frame_check;
alter table public.owned_frames add constraint owned_frames_frame_check
  check (frame = any (public.quest_frame_ids()) or frame = any (public.century_frame_ids()) or frame = any (public.xmas_frame_ids()));

-- The Christmas Spirit trophy: bronze at 3 challenges, silver at 6, gold at all 10 (the Christmas Legend).
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('xmas-spirit', 'quests', 'Christmas Spirit', 'Finish Christmas challenges in December: 3 for bronze, 6 for silver, all 10 for gold.', 'trophy', 'steps', null, 390);

-- What a player's Christmas wins have earned (shared/xmas/challenges.ts XMAS_REWARDS says the same). Safe to call again.
create function public.xmas_awards(who uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  won integer;
  step integer;
begin
  select count(*) into won from public.xmas_wins w where w.player = who;

  insert into public.owned_titles (player, title)
  select who, t.title from (values
    ('xmas-elf', won >= 1),
    ('xmas-snow-wizard', won >= 5),
    ('xmas-reindeer', won >= 8),
    ('xmas-legend', won >= 10)
  ) as t(title, earned)
  where t.earned
  on conflict do nothing;

  insert into public.owned_frames (player, frame)
  select who, f.frame from (values
    ('xmas-candy', won >= 3),
    ('xmas-lights', won >= 7),
    ('xmas-star', won >= 10)
  ) as f(frame, earned)
  where f.earned
  on conflict do nothing;

  for step in 1..3 loop
    if won >= (array[3, 6, 10])[step] then
      perform public.award_trophy(who, 'xmas-spirit', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

-- Writes the win for a Christmas challenge on `what` once the December total reaches its amount.
create function public.xmas_check(who uuid, what text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.xmas_challenges;
  got integer;
  added integer;
begin
  select * into c from public.xmas_challenges x where x.measure = what;
  if not found then
    return;
  end if;
  select coalesce(sum(t.n), 0) into got from public.quest_tallies t
  where t.player = who and t.measure = what and t.day between date '2026-12-01' and date '2026-12-31';
  if got >= c.amount then
    insert into public.xmas_wins (player, challenge, school_id)
    select who, c.id, p.school_id from public.profiles p where p.id = who
    on conflict do nothing;
    get diagnostics added = row_count;
    if added > 0 then
      perform public.xmas_awards(who);
    end if;
  end if;
end;
$$;

-- 3. Counting -----------------------------------------------------------------------

-- As 20261118003100, and in December a Christmas player's tally is kept for the Christmas measures too. A Christmas error is
-- only a warning: it never stops a class quest counting or a game saving.
create or replace function public.quest_add(who uuid, what text, n integer default 1, key text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := public.nz_day(now());
  k text;
  questing boolean;
  xmas boolean := false;
begin
  if who is null or coalesce(n, 0) <= 0 then
    return;
  end if;
  questing := exists (select 1 from public.quest_classes_running(who, today) cq
                      join public.quest_kinds qk on qk.id = cq.kind where qk.measure = what);
  if key is null and today between date '2026-12-01' and date '2026-12-31' then
    begin
      xmas := exists (select 1 from public.xmas_challenges x where x.measure = what) and public.xmas_player(who)
              and public.xmas_running((select p.school_id from public.profiles p where p.id = who), today);
    exception when others then
      raise warning 'Christmas Spirit check failed: %', sqlerrm;
    end;
  end if;
  if not questing and not xmas then
    return;
  end if;
  if key is null then
    insert into public.quest_tallies (player, measure, day, n) values (who, what, today, n)
    on conflict (player, measure, day) do update set n = public.quest_tallies.n + excluded.n;
  else
    insert into public.quest_marks (player, measure, day, key) values (who, what, today, left(key, 60))
    on conflict do nothing;
  end if;
  if questing then
    for k in select distinct cq.kind from public.quest_classes_running(who, today) cq
             join public.quest_kinds qk on qk.id = cq.kind where qk.measure = what loop
      perform public.quest_win_check(who, k, today);
    end loop;
  end if;
  if xmas then
    begin
      perform public.xmas_check(who, what);
    exception when others then
      raise warning 'Christmas Spirit win failed: %', sqlerrm;
    end;
  end if;
end;
$$;

-- 5. Screens --------------------------------------------------------------------------

-- The home page card. Null for anyone not in it (Years 1 to 3, other years), or while it isn't running at my school.
-- school: every challenge finished by anyone at my school (the Spirit meter); legends: how many have done all 10.
create function public.my_xmas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with me as (
    select p.id, p.school_id from public.profiles p
    where p.id = auth.uid() and public.is_school_user() and public.xmas_player(p.id)
      and public.xmas_running(p.school_id, public.nz_day(now()))
  )
  select jsonb_build_object(
    'today', public.nz_day(now()),
    'challenges', (select jsonb_agg(jsonb_build_object(
                     'id', c.id,
                     'count', least(c.amount, coalesce((select sum(t.n) from public.quest_tallies t
                                                        where t.player = me.id and t.measure = c.measure
                                                          and t.day between date '2026-12-01' and date '2026-12-31'), 0)),
                     'target', c.amount,
                     'done', exists (select 1 from public.xmas_wins w where w.player = me.id and w.challenge = c.id))
                   order by c.sort) from public.xmas_challenges c),
    'school', (select count(*) from public.xmas_wins w where w.school_id = me.school_id),
    'legends', (select count(*) from (select w.player from public.xmas_wins w where w.school_id = me.school_id
                                       group by w.player having count(*) >= 10) l))
  from me
$$;

-- The teacher's view of a class: each pupil's challenges (Years 4 to 6 only) and the school meter.
create function public.teacher_xmas_class(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class, true) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  return jsonb_build_object(
    'today', public.nz_day(now()),
    'running', public.xmas_running(school, public.nz_day(now())),
    'school', (select count(*) from public.xmas_wins w where w.school_id = school),
    'pupils', coalesce((select jsonb_agg(jsonb_build_object(
                 'id', cm.student_id,
                 'done', coalesce((select jsonb_agg(w.challenge) from public.xmas_wins w where w.player = cm.student_id), '[]'::jsonb),
                 'counts', coalesce((select jsonb_object_agg(c.id, least(c.amount, coalesce((
                              select sum(t.n) from public.quest_tallies t
                              where t.player = cm.student_id and t.measure = c.measure
                                and t.day between date '2026-12-01' and date '2026-12-31'), 0)))
                            from public.xmas_challenges c), '{}'::jsonb)))
               from public.class_members cm
               join public.profiles p on p.id = cm.student_id and p.role = 'student' and not p.hidden
               where cm.class_id = target_class and coalesce(public.year_level_of(cm.student_id), 0) between 4 and 6), '[]'::jsonb));
end;
$$;

-- Admin: whether it is running at my school, the meter, how many have joined in, and the legends.
create function public.admin_xmas()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
  r public.xmas_runs;
begin
  perform public.require_school_admin();
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  select * into r from public.xmas_runs x where x.school_id = school;
  return jsonb_build_object(
    'today', public.nz_day(now()),
    'running', public.xmas_running(school, public.nz_day(now())),
    'startedOn', r.started_on,
    'stoppedAt', r.stopped_at,
    'school', (select count(*) from public.xmas_wins w where w.school_id = school),
    'players', (select count(distinct w.player) from public.xmas_wins w where w.school_id = school),
    'legends', (select count(*) from (select w.player from public.xmas_wins w where w.school_id = school
                                       group by w.player having count(*) >= 10) l));
end;
$$;

create function public.admin_start_xmas()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer;
  today date := public.nz_day(now());
begin
  perform public.require_school_admin();
  if today > date '2026-12-31' then
    raise exception 'Christmas Spirit has finished for this year.' using errcode = '22023';
  end if;
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  insert into public.xmas_runs (school_id, started_on, started_by) values (school, greatest(today, date '2026-12-01'), auth.uid())
  on conflict (school_id) do update set stopped_at = null, started_by = excluded.started_by
    -- Starting again keeps the first start day, so goes in between still count.
    , started_on = least(public.xmas_runs.started_on, excluded.started_on);
end;
$$;

create function public.admin_stop_xmas()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_school_admin();
  update public.xmas_runs r set stopped_at = now()
  where r.school_id = (select p.school_id from public.profiles p where p.id = auth.uid()) and r.stopped_at is null;
end;
$$;

-- 6. Who can call what --------------------------------------------------------------------

revoke execute on function
  public.xmas_running(integer, date), public.xmas_player(uuid), public.xmas_awards(uuid), public.xmas_check(uuid, text),
  public.quest_add(uuid, text, integer, text)
from public, anon, authenticated;
revoke execute on function public.my_xmas(), public.teacher_xmas_class(uuid), public.admin_xmas(), public.admin_start_xmas(),
  public.admin_stop_xmas() from public, anon;
grant execute on function public.my_xmas(), public.teacher_xmas_class(uuid), public.admin_xmas(), public.admin_start_xmas(),
  public.admin_stop_xmas() to authenticated;

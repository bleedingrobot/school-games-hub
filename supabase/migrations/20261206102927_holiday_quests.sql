-- Holiday quests: a whole-school quest for each New Zealand public holiday (docs/plans/holiday-quests/PLAN.md, James 6 Dec
-- 2026 NZ: "plan and create a school quest like the Christmas one, use that as a template"). Built the Christmas Spirit way
-- (20261204071553_xmas_spirit.sql): Years 4 to 6 and teachers, off until a school admin switches it on, counting rides on the
-- class-quest watchers (quest_add), one school meter, titles, a frame and a trophy in three metals.
--
-- Seven quests, each for a short window around its holiday: New Year, Waitangi Day, Easter, ANZAC Day, King's Birthday,
-- Matariki, Labour Day (Christmas and Boxing Day are Christmas Spirit's). Dates are per year in holiday_windows (2027 here;
-- add a year's rows to run them again: Easter and Matariki move).
--
--   1. holiday_quests, holiday_windows, holiday_challenges, holiday_rewards (mirror shared/holidays/quests.ts; a test checks)
--   2. Who and when: holiday_runs (switched on or off by a school admin per quest and year), holiday_running()
--   3. Wins and awards: holiday_wins, holiday_check(), holiday_awards(); titles, frames, trophies
--   4. quest_add() also keeps tallies for holiday players (body copied from 20261204071553, plus the holiday part)
--   5. Screens: my_holiday(), teacher_holiday_class(), admin_holidays(), admin_set_holiday()
--   6. Who can call what

-- 1. The quests -------------------------------------------------------------------

create table public.holiday_quests (
  id text primary key check (id ~ '^[a-z][a-z-]{0,15}$'),
  name text not null,
  sort integer not null
);
alter table public.holiday_quests enable row level security;
comment on table public.holiday_quests is 'Holiday quests: one whole-school quest per NZ public holiday (docs/plans/holiday-quests/PLAN.md).';

insert into public.holiday_quests (id, name, sort) values
  ('new-year', 'New Year Fireworks', 1),
  ('waitangi', 'Waitangi Day: Together', 2),
  ('easter', 'Easter Egg Hunt', 3),
  ('anzac', 'ANZAC Day: We Remember', 4),
  ('kings', 'King''s Birthday Crown Jewels', 5),
  ('matariki', 'Matariki: Nine Stars', 6),
  ('labour', 'Labour Day: Build It', 7);

-- When each one counts (NZ days, both ends counted). Windows never overlap.
create table public.holiday_windows (
  quest text not null references public.holiday_quests (id),
  year integer not null check (year between 2026 and 2100),
  starts date not null,
  ends date not null check (ends >= starts and ends - starts <= 31),
  primary key (quest, year)
);
alter table public.holiday_windows enable row level security;
comment on table public.holiday_windows is 'Holiday quests: the days each quest counts in a year (NZ).';

insert into public.holiday_windows (quest, year, starts, ends) values
  ('new-year', 2027, date '2027-01-01', date '2027-01-17'),
  ('waitangi', 2027, date '2027-02-01', date '2027-02-14'),
  ('easter', 2027, date '2027-03-15', date '2027-04-04'),
  ('anzac', 2027, date '2027-04-19', date '2027-05-02'),
  ('kings', 2027, date '2027-05-31', date '2027-06-11'),
  ('matariki', 2027, date '2027-06-14', date '2027-07-02'),
  ('labour', 2027, date '2027-10-18', date '2027-10-29');

create table public.holiday_challenges (
  quest text not null references public.holiday_quests (id),
  id text not null check (id ~ '^[a-z][a-z-]{0,23}$'),
  measure text not null check (measure ~ '^[a-z][a-z_]{0,31}$'),
  amount integer not null check (amount between 1 and 1000),
  sort integer not null,
  primary key (quest, id),
  unique (quest, measure)
);
alter table public.holiday_challenges enable row level security;
create index holiday_challenges_measure on public.holiday_challenges (measure);
comment on table public.holiday_challenges is 'Holiday quests: each quest''s easy challenges, a quest_tallies measure and a total over the window.';

-- (quest, game, measure, amount, sort): mirrors HOLIDAY_QUESTS challenges in shared/holidays/quests.ts.
insert into public.holiday_challenges (quest, id, measure, amount, sort) values
  ('new-year', 'toonflap', 'toonflap_runs', 5, 1),
  ('new-year', 'marble', 'marble_runs', 3, 2),
  ('new-year', 'diamond', 'diamond_levels', 3, 3),
  ('new-year', 'neonjump', 'neonjump_finishes', 2, 4),
  ('new-year', 'isles', 'isles_races', 2, 5),
  ('new-year', 'potion', 'potion_answers', 20, 6),
  ('waitangi', 'isles', 'isles_races', 2, 1),
  ('waitangi', 'marble', 'marble_runs', 3, 2),
  ('waitangi', 'toonflap', 'toonflap_runs', 5, 3),
  ('waitangi', 'diamond', 'diamond_levels', 3, 4),
  ('waitangi', 'potion', 'potion_answers', 20, 5),
  ('waitangi', 'neonjump', 'neonjump_finishes', 2, 6),
  ('easter', 'toonflap', 'toonflap_runs', 5, 1),
  ('easter', 'goblinstorm', 'goblinstorm_runs', 3, 2),
  ('easter', 'archery', 'archery_fights', 2, 3),
  ('easter', 'diamond', 'diamond_levels', 3, 4),
  ('easter', 'neonjump', 'neonjump_finishes', 2, 5),
  ('easter', 'marble', 'marble_runs', 3, 6),
  ('easter', 'potion', 'potion_answers', 20, 7),
  ('easter', 'isles', 'isles_races', 2, 8),
  ('anzac', 'toonflap', 'toonflap_runs', 5, 1),
  ('anzac', 'marble', 'marble_runs', 3, 2),
  ('anzac', 'diamond', 'diamond_levels', 3, 3),
  ('anzac', 'neonjump', 'neonjump_finishes', 2, 4),
  ('anzac', 'potion', 'potion_answers', 20, 5),
  ('anzac', 'isles', 'isles_races', 2, 6),
  ('kings', 'archery', 'archery_fights', 2, 1),
  ('kings', 'dragon-maths', 'lord_arena', 2, 2),
  ('kings', 'goblinstorm', 'goblinstorm_runs', 3, 3),
  ('kings', 'bonkers', 'bonkers_adventures', 1, 4),
  ('kings', 'diamond', 'diamond_levels', 3, 5),
  ('kings', 'potion', 'potion_answers', 20, 6),
  ('matariki', 'potion', 'potion_answers', 20, 1),
  ('matariki', 'neonjump', 'neonjump_finishes', 2, 2),
  ('matariki', 'diamond', 'diamond_levels', 3, 3),
  ('matariki', 'toonflap', 'toonflap_runs', 5, 4),
  ('matariki', 'marble', 'marble_runs', 3, 5),
  ('matariki', 'isles', 'isles_races', 2, 6),
  ('matariki', 'goblinstorm', 'goblinstorm_runs', 3, 7),
  ('matariki', 'archery', 'archery_fights', 2, 8),
  ('matariki', 'dragon-maths', 'lord_arena', 2, 9),
  ('labour', 'toonflap', 'toonflap_runs', 5, 1),
  ('labour', 'goblinstorm', 'goblinstorm_runs', 3, 2),
  ('labour', 'diamond', 'diamond_levels', 3, 3),
  ('labour', 'neonjump', 'neonjump_finishes', 2, 4),
  ('labour', 'marble', 'marble_runs', 3, 5),
  ('labour', 'potion', 'potion_answers', 20, 6),
  ('labour', 'isles', 'isles_races', 2, 7),
  ('labour', 'bonkers', 'bonkers_adventures', 1, 8);

-- What so many challenges done in a window earns: a title, a frame, a trophy step (1 bronze, 2 silver, 3 gold).
create table public.holiday_rewards (
  quest text not null references public.holiday_quests (id),
  at integer not null check (at >= 1),
  title text,
  frame text,
  step integer check (step between 1 and 3),
  primary key (quest, at)
);
alter table public.holiday_rewards enable row level security;
comment on table public.holiday_rewards is 'Holiday quests: titles, frames and trophy steps for challenges done (shared/holidays/quests.ts rewards say the same).';

insert into public.holiday_rewards (quest, at, title, frame, step) values
  ('new-year', 1, 'ny-spark', null, null),
  ('new-year', 2, null, 'ny-fireworks', 1),
  ('new-year', 4, null, null, 2),
  ('new-year', 6, 'ny-legend', null, 3),
  ('waitangi', 1, 'waitangi-team', null, null),
  ('waitangi', 2, null, 'waitangi-flax', 1),
  ('waitangi', 4, null, null, 2),
  ('waitangi', 6, 'waitangi-legend', null, 3),
  ('easter', 1, 'easter-hunter', null, null),
  ('easter', 3, null, 'easter-egg', 1),
  ('easter', 5, null, null, 2),
  ('easter', 8, 'easter-legend', null, 3),
  ('anzac', 1, 'anzac-planter', null, null),
  ('anzac', 2, null, 'anzac-poppy', 1),
  ('anzac', 4, null, null, 2),
  ('anzac', 6, 'anzac-keeper', null, 3),
  ('kings', 1, 'kings-helper', null, null),
  ('kings', 2, null, 'kings-crown', 1),
  ('kings', 4, null, null, 2),
  ('kings', 6, 'kings-legend', null, 3),
  ('matariki', 1, 'matariki-gazer', null, null),
  ('matariki', 3, null, 'matariki-stars', 1),
  ('matariki', 6, null, null, 2),
  ('matariki', 9, 'matariki-legend', null, 3),
  ('labour', 1, 'labour-builder', null, null),
  ('labour', 3, null, 'labour-tools', 1),
  ('labour', 5, null, null, 2),
  ('labour', 8, 'labour-legend', null, 3);

-- 2. Who and when ----------------------------------------------------------------------

-- One row per school, quest and year once an admin has switched it on (it can be switched on ahead of its window).
-- Switching off keeps the row and every win; switching on again clears off_at.
create table public.holiday_runs (
  school_id integer not null,
  quest text not null,
  year integer not null,
  on_at timestamptz not null default now(),
  on_by uuid references public.profiles (id) on delete set null,
  off_at timestamptz,
  primary key (school_id, quest, year),
  foreign key (quest, year) references public.holiday_windows (quest, year)
);
alter table public.holiday_runs enable row level security;
comment on table public.holiday_runs is 'Holiday quests: switched on and off by a school admin, per quest and year.';

-- Whether a holiday quest counts at a school on a NZ day: switched on and the day is in its window.
create function public.holiday_running(school integer, which text, yr integer, on_day date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.holiday_runs r
    join public.holiday_windows w on w.quest = r.quest and w.year = r.year
    where r.school_id = school and r.quest = which and r.year = yr and r.off_at is null
      and on_day between w.starts and w.ends)
$$;

-- 3. Wins and awards -----------------------------------------------------------------------

create table public.holiday_wins (
  player uuid not null references public.profiles (id) on delete cascade,
  quest text not null,
  year integer not null,
  challenge text not null,
  school_id integer,
  won_at timestamptz not null default now(),
  primary key (player, quest, year, challenge),
  foreign key (quest, challenge) references public.holiday_challenges (quest, id)
);
alter table public.holiday_wins enable row level security;
create index holiday_wins_school on public.holiday_wins (school_id, quest, year);
comment on table public.holiday_wins is 'Holiday quests: which challenges a player finished in a quest''s window. Each adds to the school meter.';

-- Holiday titles join the special titles (the Christmas list from 20261204071553 kept as it is).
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
    'xmas-legend',
    'ny-spark',
    'ny-legend',
    'waitangi-team',
    'waitangi-legend',
    'easter-hunter',
    'easter-legend',
    'anzac-planter',
    'anzac-keeper',
    'kings-helper',
    'kings-legend',
    'matariki-gazer',
    'matariki-legend',
    'labour-builder',
    'labour-legend'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- Mirrors HOLIDAY_FRAMES in shared/quests/frames.ts (shared/quests/frames.test.ts checks they match).
create function public.holiday_frame_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'ny-fireworks',
    'waitangi-flax',
    'easter-egg',
    'anzac-poppy',
    'kings-crown',
    'matariki-stars',
    'labour-tools'
  ]::text[]
$$;

revoke execute on function public.holiday_frame_ids() from public, anon, authenticated;

alter table public.owned_frames drop constraint owned_frames_frame_check;
alter table public.owned_frames add constraint owned_frames_frame_check
  check (frame = any (public.quest_frame_ids()) or frame = any (public.century_frame_ids()) or frame = any (public.xmas_frame_ids())
         or frame = any (public.holiday_frame_ids()));

-- One trophy per quest, in steps (bronze, silver, gold). Painted art is mapped in src/avatar/paintedArt.ts.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('holiday-new-year', 'quests', 'New Year Fireworks', 'Finish New Year challenges in January: 2 for bronze, 4 for silver, all 6 for gold.', 'trophy', 'steps', null, 391),
  ('holiday-waitangi', 'quests', 'Waitangi Day', 'Finish Waitangi Day challenges in February: 2 for bronze, 4 for silver, all 6 for gold.', 'trophy', 'steps', null, 392),
  ('holiday-easter', 'quests', 'Easter Egg Hunt', 'Find Easter eggs in Easter challenges: 3 for bronze, 5 for silver, all 8 for gold.', 'trophy', 'steps', null, 393),
  ('holiday-anzac', 'quests', 'ANZAC Poppy', 'Lay poppies in ANZAC Day challenges: 2 for bronze, 4 for silver, all 6 for gold.', 'trophy', 'steps', null, 394),
  ('holiday-kings', 'quests', 'King''s Birthday Crown', 'Win crown jewels in King''s Birthday challenges: 2 for bronze, 4 for silver, all 6 for gold.', 'trophy', 'steps', null, 395),
  ('holiday-matariki', 'quests', 'Matariki Stars', 'Light the stars of Matariki in its challenges: 3 for bronze, 6 for silver, all 9 for gold.', 'trophy', 'steps', null, 396),
  ('holiday-labour', 'quests', 'Labour Day Builder', 'Finish Labour Day challenges in October: 3 for bronze, 5 for silver, all 8 for gold.', 'trophy', 'steps', null, 397);

-- What a player's wins in a quest's year have earned. Safe to call again.
create function public.holiday_awards(who uuid, which text, yr integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  won integer;
  r public.holiday_rewards;
begin
  select count(*) into won from public.holiday_wins w where w.player = who and w.quest = which and w.year = yr;
  for r in select * from public.holiday_rewards x where x.quest = which and x.at <= won order by x.at loop
    if r.title is not null then
      insert into public.owned_titles (player, title) values (who, r.title) on conflict do nothing;
    end if;
    if r.frame is not null then
      insert into public.owned_frames (player, frame) values (who, r.frame) on conflict do nothing;
    end if;
    if r.step is not null then
      perform public.award_trophy(who, 'holiday-' || which, jsonb_build_object('step', r.step));
    end if;
  end loop;
end;
$$;

-- Writes the win for the holiday challenge on `what` (in the quest whose window has `on_day`) once the window's total
-- reaches its amount.
create function public.holiday_check(who uuid, what text, on_day date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c record;
  got integer;
  added integer;
begin
  select h.quest, h.id, h.amount, w.year, w.starts, w.ends into c
  from public.holiday_challenges h
  join public.holiday_windows w on w.quest = h.quest and on_day between w.starts and w.ends
  where h.measure = what
  limit 1;
  if not found then
    return;
  end if;
  select coalesce(sum(t.n), 0) into got from public.quest_tallies t
  where t.player = who and t.measure = what and t.day between c.starts and c.ends;
  if got >= c.amount then
    insert into public.holiday_wins (player, quest, year, challenge, school_id)
    select who, c.quest, c.year, c.id, p.school_id from public.profiles p where p.id = who
    on conflict do nothing;
    get diagnostics added = row_count;
    if added > 0 then
      perform public.holiday_awards(who, c.quest, c.year);
    end if;
  end if;
end;
$$;

-- 4. Counting -----------------------------------------------------------------------------

-- As 20261204071553, and while a holiday quest is on at a holiday player's school, their tally is kept for its measures
-- too. A holiday error is only a warning: it never stops a class quest counting or a game saving. Any newer migration that
-- replaces quest_add must keep the Christmas and the holiday parts.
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
  holiday boolean := false;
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
  if key is null then
    begin
      holiday := exists (
        select 1 from public.holiday_challenges h
        join public.holiday_windows w on w.quest = h.quest and today between w.starts and w.ends
        where h.measure = what
          and public.holiday_running((select p.school_id from public.profiles p where p.id = who), w.quest, w.year, today))
        and public.xmas_player(who);
    exception when others then
      raise warning 'Holiday quest check failed: %', sqlerrm;
    end;
  end if;
  if not questing and not xmas and not holiday then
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
  if holiday then
    begin
      perform public.holiday_check(who, what, today);
    exception when others then
      raise warning 'Holiday quest win failed: %', sqlerrm;
    end;
  end if;
end;
$$;

-- 5. Screens ------------------------------------------------------------------------------

-- A player's challenges in one quest window (counts capped at the amount), for the home card and the teacher's table.
create function public.holiday_progress(who uuid, which text, yr integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id,
           'count', least(c.amount, coalesce((select sum(t.n) from public.quest_tallies t
                                              where t.player = who and t.measure = c.measure
                                                and t.day between w.starts and w.ends), 0)),
           'target', c.amount,
           'done', exists (select 1 from public.holiday_wins x
                           where x.player = who and x.quest = which and x.year = yr and x.challenge = c.id))
         order by c.sort), '[]'::jsonb)
  from public.holiday_challenges c
  join public.holiday_windows w on w.quest = c.quest and w.year = yr
  where c.quest = which
$$;

-- The home page card: the quest on today at my school, or null (not Years 4 to 6, none today, or not switched on).
create function public.my_holiday()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with me as (
    select p.id, p.school_id from public.profiles p
    where p.id = auth.uid() and public.is_school_user() and public.xmas_player(p.id)
  ), q as (
    select w.* from public.holiday_windows w, me
    where public.nz_day(now()) between w.starts and w.ends
      and public.holiday_running(me.school_id, w.quest, w.year, public.nz_day(now()))
    limit 1
  )
  select jsonb_build_object(
    'quest', q.quest,
    'year', q.year,
    'today', public.nz_day(now()),
    'ends', q.ends,
    'challenges', public.holiday_progress(me.id, q.quest, q.year),
    'school', (select count(*) from public.holiday_wins w where w.school_id = me.school_id and w.quest = q.quest and w.year = q.year),
    'legends', (select count(*) from (
                  select w.player from public.holiday_wins w
                  where w.school_id = me.school_id and w.quest = q.quest and w.year = q.year
                  group by w.player
                  having count(*) >= (select count(*) from public.holiday_challenges c where c.quest = q.quest)) l))
  from me, q
$$;

-- The teacher's view of a class: the quest on now, or the last one (up to 3 weeks after it ended) if anyone won in it.
create function public.teacher_holiday_class(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
  today date := public.nz_day(now());
  w public.holiday_windows;
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class, true) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  select x.* into w from public.holiday_windows x
  where x.starts <= today and x.ends >= today - 21
    and (public.holiday_running(school, x.quest, x.year, today)
         or exists (select 1 from public.holiday_wins h where h.school_id = school and h.quest = x.quest and h.year = x.year))
  order by x.starts desc
  limit 1;
  if not found then
    return null;
  end if;
  return jsonb_build_object(
    'quest', w.quest,
    'year', w.year,
    'today', today,
    'running', public.holiday_running(school, w.quest, w.year, today),
    'school', (select count(*) from public.holiday_wins h where h.school_id = school and h.quest = w.quest and h.year = w.year),
    'pupils', coalesce((select jsonb_agg(jsonb_build_object(
                 'id', cm.student_id,
                 'challenges', public.holiday_progress(cm.student_id, w.quest, w.year)))
               from public.class_members cm
               join public.profiles p on p.id = cm.student_id and p.role = 'student' and not p.hidden
               where cm.class_id = target_class and coalesce(public.year_level_of(cm.student_id), 0) between 4 and 6), '[]'::jsonb));
end;
$$;

-- Admin: every quest window from this year on, whether it is switched on at my school, and its totals.
create function public.admin_holidays()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
  today date := public.nz_day(now());
begin
  perform public.require_school_admin();
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  return jsonb_build_object(
    'today', today,
    'quests', coalesce((select jsonb_agg(jsonb_build_object(
                'quest', w.quest,
                'year', w.year,
                'starts', w.starts,
                'ends', w.ends,
                'on', r.school_id is not null and r.off_at is null,
                'onAt', r.on_at,
                'offAt', r.off_at,
                'school', (select count(*) from public.holiday_wins h where h.school_id = school and h.quest = w.quest and h.year = w.year),
                'players', (select count(distinct h.player) from public.holiday_wins h where h.school_id = school and h.quest = w.quest and h.year = w.year))
              order by w.starts)
              from public.holiday_windows w
              left join public.holiday_runs r on r.school_id = school and r.quest = w.quest and r.year = w.year
              where w.ends >= today - 60), '[]'::jsonb));
end;
$$;

-- Switch one quest on or off for my school (ahead of its window is fine). Off keeps every win and reward.
create function public.admin_set_holiday(which text, yr integer, turn_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer;
  w public.holiday_windows;
begin
  perform public.require_school_admin();
  select * into w from public.holiday_windows x where x.quest = which and x.year = yr;
  if not found then
    raise exception 'There is no such holiday quest.' using errcode = '22023';
  end if;
  select p.school_id into school from public.profiles p where p.id = auth.uid();
  if turn_on then
    if w.ends < public.nz_day(now()) then
      raise exception 'That holiday quest has finished.' using errcode = '22023';
    end if;
    insert into public.holiday_runs (school_id, quest, year, on_by) values (school, which, yr, auth.uid())
    on conflict (school_id, quest, year) do update set off_at = null, on_at = now(), on_by = excluded.on_by;
  else
    update public.holiday_runs r set off_at = now()
    where r.school_id = school and r.quest = which and r.year = yr and r.off_at is null;
  end if;
end;
$$;

-- 6. Who can call what ------------------------------------------------------------------------

revoke execute on function
  public.holiday_running(integer, text, integer, date), public.holiday_awards(uuid, text, integer),
  public.holiday_check(uuid, text, date), public.holiday_progress(uuid, text, integer),
  public.quest_add(uuid, text, integer, text)
from public, anon, authenticated;
revoke execute on function public.my_holiday(), public.teacher_holiday_class(uuid), public.admin_holidays(),
  public.admin_set_holiday(text, integer, boolean) from public, anon;
grant execute on function public.my_holiday(), public.teacher_holiday_class(uuid), public.admin_holidays(),
  public.admin_set_holiday(text, integer, boolean) to authenticated;

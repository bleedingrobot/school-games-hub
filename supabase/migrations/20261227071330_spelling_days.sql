-- A daily plan for each weekly spelling list (docs/plans/spelling-tests/PLAN.md, "The daily plan"; James, 27 Dec 2026, by card: "Yes,
-- but teachers choose"). Adds two columns and one table; nothing is dropped or deleted.
--   1. spelling_weeks.days: what is on each day, Monday to Friday: an activity, or null for nothing. A week with no plan (every week
--      set before this) works as it did. spelling_weeks.starts: the Monday it starts on.
--   2. spelling_days_done: which days' activities each student has finished. The first try and the test aren't in it: their goes say.
--   3. spelling_class, spelling_week_save, spelling_results, my_spelling and my_spelling_waiting know about the plan. Otherwise
--      they are as 20261226200002_spelling_tests.sql made them.
--   4. New: spelling_week_days (change the plan, also once students have started) and spelling_day_done.

alter table public.spelling_weeks add column days jsonb, add column starts date;
alter table public.spelling_weeks add constraint spelling_weeks_plan check (
  (days is null) = (starts is null) and (days is null or (jsonb_typeof(days) = 'array' and jsonb_array_length(days) = 5)));

create table public.spelling_days_done (
  week bigint not null references public.spelling_weeks (id) on delete cascade,
  student uuid not null references public.profiles (id) on delete cascade,
  day smallint not null check (day between 0 and 4),
  done_at timestamptz not null default now(),
  primary key (week, student, day)
);
create index spelling_days_done_by_student on public.spelling_days_done (student);
alter table public.spelling_days_done enable row level security;
-- No policy and no grant, like the other spelling tables: only the functions touch it.
revoke all on public.spelling_days_done from public, anon, authenticated;

-- A plan as the teacher's screen sends it. Returns the Monday it starts on; anything else is refused. shared/spelling/days.ts has
-- the same rules, so a teacher is told before saving.
create function public.spelling_clean_days(days jsonb, starts text)
returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  monday date;
begin
  if jsonb_typeof(days) is distinct from 'array' or jsonb_array_length(days) <> 5 or exists (
    select 1 from jsonb_array_elements(days) d
    where d <> 'null'::jsonb and not (d <@ '["first", "build", "game", "sentence", "practice", "test"]'::jsonb and jsonb_typeof(d) = 'string')
  ) then
    raise exception 'That daily plan couldn''t be read.' using errcode = '22023';
  end if;
  if days <@ '[null]'::jsonb then raise exception 'Put something on at least one day.' using errcode = '22023'; end if;
  if exists (
    select 1 from jsonb_array_elements_text(days) with ordinality as a(what, n), jsonb_array_elements_text(days) with ordinality as b(what, n)
    where a.n < b.n and (b.what = 'first' or a.what = 'test')
  ) then
    raise exception 'The first try has to come first and the test last.' using errcode = '22023';
  end if;
  if coalesce(starts, '') !~ '^\d{4}-\d\d-\d\d$' then raise exception 'Pick the week it starts.' using errcode = '22023'; end if;
  monday := starts::date;
  if extract(isodow from monday) <> 1 or abs(monday - public.nz_day(now())) > 200 then
    raise exception 'Pick the week it starts.' using errcode = '22023';
  end if;
  return monday;
end;
$$;

-- The Spelling tab.
create or replace function public.spelling_class(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.spelling_my_class(target_class);
  return jsonb_build_object(
    'open', coalesce((select c.open from public.spelling_classes c where c.class_id = target_class), false),
    'mayOpen', public.is_school_admin(),
    'students', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.display_name, 'realName', nullif(split_part(u.email, '@', 1), ''),
                                          'colour', coalesce(k.colour, 'blue')) order by split_part(u.email, '@', 1), p.display_name)
      from public.class_members m join public.profiles p on p.id = m.student_id left join auth.users u on u.id = p.id
      left join public.spelling_colours k on k.class_id = m.class_id and k.student = m.student_id
      where m.class_id = target_class), '[]'::jsonb),
    'weeks', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'title', w.title, 'rule', w.rule, 'practice', w.practice, 'year', w.year, 'week', w.week,
          'items', w.items, 'firstTry', w.first_try, 'days', w.days, 'starts', w.starts, 'stage', w.stage, 'createdAt', w.created_at,
          'started', exists (select 1 from public.spelling_goes g join public.class_members m on m.class_id = w.class_id and m.student_id = g.student where g.week = w.id)
            or exists (select 1 from public.spelling_days_done d join public.class_members m on m.class_id = w.class_id and m.student_id = d.student where d.week = w.id),
          'tested', (select count(distinct g.student) from public.spelling_goes g join public.class_members m on m.class_id = w.class_id and m.student_id = g.student
                     where g.week = w.id and g.kind = 'test' and g.finished_at is not null)) order by w.created_at desc)
      from (select * from public.spelling_weeks x where x.class_id = target_class and not x.away order by x.created_at desc limit 45) w), '[]'::jsonb),
    'asks', coalesce((select jsonb_agg(jsonb_build_object('word', a.word, 'sentence', a.sentence) order by a.asked_at)
                      from public.spelling_asks a where a.teacher = auth.uid()), '[]'::jsonb));
end;
$$;

-- Set a week (target null) or change one before anyone has started it. Returns its id.
create or replace function public.spelling_week_save(target_class uuid, target bigint, details jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  tidy text := left(btrim(coalesce(details ->> 'title', '')), 80);
  new_days jsonb := nullif(details -> 'days', 'null'::jsonb);
  new_starts date;
  new_first boolean := coalesce((details ->> 'firstTry')::boolean, true);
  new_id bigint;
begin
  perform public.spelling_my_class(target_class);
  perform public.spelling_clean_items(details -> 'items');
  if tidy = '' then raise exception 'Give the week a name.' using errcode = '22023'; end if;
  if new_days is not null then
    new_starts := public.spelling_clean_days(new_days, details ->> 'starts');
    new_first := new_days ? 'first';
  end if;
  if target is null then
    insert into public.spelling_weeks (class_id, teacher, title, rule, practice, year, week, items, first_try, days, starts)
    values (target_class, auth.uid(), tidy, left(coalesce(details ->> 'rule', ''), 200), details ->> 'practice', (details ->> 'year')::smallint,
            (details ->> 'week')::smallint, details -> 'items', new_first, new_days, new_starts)
    returning id into new_id;
    return new_id;
  end if;
  if exists (select 1 from public.spelling_goes g join public.class_members m on m.class_id = target_class and m.student_id = g.student where g.week = target) then
    raise exception 'Students have started this week, so its words can''t change now.' using errcode = '55000';
  end if;
  update public.spelling_weeks w
  set title = tidy, rule = left(coalesce(details ->> 'rule', ''), 200), practice = details ->> 'practice', year = (details ->> 'year')::smallint,
      week = (details ->> 'week')::smallint, items = details -> 'items', first_try = new_first, days = new_days, starts = new_starts
  where w.id = target and w.class_id = target_class and w.stage = 'practice'
  returning w.id into new_id;
  if new_id is null then raise exception 'The test is open, so its words can''t change now.' using errcode = '55000'; end if;
  return new_id;
end;
$$;

-- Change what is on each day, or stop using a plan (new_days null). Works after students have started; a day they have done stays done.
create function public.spelling_week_days(target bigint, new_days jsonb, new_starts text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks := public.spelling_my_week(target);
  tidy jsonb := nullif(new_days, 'null'::jsonb);
begin
  if w.stage <> 'practice' then raise exception 'The test is open, so the days can''t change now.' using errcode = '55000'; end if;
  if tidy is null then
    update public.spelling_weeks x set days = null, starts = null where x.id = w.id;
  else
    update public.spelling_weeks x set days = tidy, starts = public.spelling_clean_days(tidy, new_starts), first_try = tidy ? 'first' where x.id = w.id;
  end if;
end;
$$;

-- Everyone's goes at one week, with what they typed, and the days they have done. Only the class's own students.
create or replace function public.spelling_results(target bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks := public.spelling_my_week(target);
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object('student', m.student_id,
      'practised', (select count(*) from public.spelling_practised p where p.week = w.id and p.student = m.student_id),
      'days', coalesce((select jsonb_agg(d.day order by d.day) from public.spelling_days_done d where d.week = w.id and d.student = m.student_id), '[]'::jsonb),
      'goes', coalesce((
        select jsonb_agg(jsonb_build_object('id', g.id, 'kind', g.kind, 'again', g.again, 'done', g.finished_at is not null, 'colour', g.colour,
          'words', (select jsonb_agg(jsonb_build_object('word', x.item ->> 'word', 'parts', x.item -> 'parts', 'back', coalesce((x.item ->> 'back')::boolean, false),
                      'typed', a.typed, 'right', coalesce(a.teacher_right, a.is_right), 'changed', a.teacher_right is not null) order by x.n)
                    from jsonb_array_elements(g.words) with ordinality as x(item, n)
                    left join public.spelling_answers a on a.go = g.id and a.pos = x.n - 1)) order by g.started_at, g.id)
        from public.spelling_goes g where g.week = w.id and g.student = m.student_id), '[]'::jsonb)))
    from public.class_members m where m.class_id = w.class_id), '[]'::jsonb);
end;
$$;

-- What there is to do. A student: their classes' weeks, from the Monday they start. A teacher: the one week they are trying, as a
-- green, blue or red student, with every day open.
create or replace function public.my_spelling(try_week bigint default null, try_colour text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := public.nz_day(now());
begin
  return jsonb_build_object(
    'weeks', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'title', w.title, 'rule', w.rule, 'stage', w.stage, 'firstTry', w.first_try,
          'first', f.id, 'firstDone', f.finished_at is not null, 'test', t.id, 'testDone', t.finished_at is not null, 'testAgain', coalesce(t.again, false),
          'score', case when t.finished_at is not null then (select count(*) from public.spelling_answers a where a.go = t.id and coalesce(a.teacher_right, a.is_right)) end,
          'outOf', case when t.finished_at is not null then jsonb_array_length(t.words) end,
          'starts', w.starts,
          -- The daily plan: each day that has something on it, whether it is open yet, and whether it is done.
          'days', case when w.days is not null then coalesce((
            select jsonb_agg(jsonb_build_object('day', d.n - 1, 'activity', d.activity, 'opens', w.starts + (d.n - 1)::int,
                'open', try_week is not null or w.starts + (d.n - 1)::int <= today,
                'done', case d.activity when 'first' then f.finished_at is not null when 'test' then t.finished_at is not null
                  else exists (select 1 from public.spelling_days_done x where x.week = w.id and x.student = me and x.day = d.n - 1) end) order by d.n)
            from jsonb_array_elements_text(w.days) with ordinality as d(activity, n) where d.activity is not null), '[]'::jsonb) end,
          -- The words to practise: the ones missed in the first try, or the whole list when there isn't one. With a daily plan the
          -- rest of the list comes too, after the missed ones, so everybody has something each day. Never during the test.
          'practice', case when w.stage <> 'practice' or (w.first_try and f.finished_at is null and (try_week is null or w.days is null)) then '[]'::jsonb
            else coalesce((
              select jsonb_agg(jsonb_build_object('word', i.item ->> 'word', 'parts', i.item -> 'parts', 'sentence', i.item ->> 'sentence',
                                                  'clip', i.item ->> 'clip', 'say', i.item ->> 'say', 'missed', q.missed,
                                                  'times', coalesce((select p.times from public.spelling_practised p where p.week = w.id and p.student = me and p.word = i.item ->> 'word'), 0)) order by i.n)
              from jsonb_array_elements(w.items) with ordinality as i(item, n)
              cross join lateral (select not w.first_try or exists (
                  select 1 from jsonb_array_elements(f.words) with ordinality as x(item, n) join public.spelling_answers a on a.go = f.id and a.pos = x.n - 1
                  where x.item ->> 'word' = i.item ->> 'word' and not coalesce(a.teacher_right, a.is_right)) as missed) q
              where i.item -> 'colours' ? c.colour and (q.missed or w.days is not null)), '[]'::jsonb) end)
        order by w.created_at desc)
      from (
        select x.* from public.spelling_weeks x
        where not x.away and (
          (try_week is not null and x.id = try_week and public.is_teacher())
          or (try_week is null and x.class_id in (select m.class_id from public.class_members m join public.spelling_classes o on o.class_id = m.class_id and o.open where m.student_id = me)
              and (x.starts is null or x.starts <= today or x.stage <> 'practice')
              and (x.stage <> 'closed' or x.closed_at > now() - interval '21 days'
                   or exists (select 1 from public.spelling_goes g where g.week = x.id and g.student = me and g.finished_at is null and g.again))))
        order by x.created_at desc limit 6) w
      cross join lateral (select case when try_week is not null and try_colour in ('green', 'blue', 'red') then try_colour
        else coalesce((select k.colour from public.spelling_colours k where k.class_id = w.class_id and k.student = me), 'blue') end as colour) c
      left join lateral (select * from public.spelling_goes g where g.week = w.id and g.student = me and g.kind = 'first'
                           and (try_week is null or g.colour = c.colour) order by g.started_at desc, g.id desc limit 1) f on true
      left join lateral (select * from public.spelling_goes g where g.week = w.id and g.student = me and g.kind = 'test'
                           and (try_week is null or g.colour = c.colour) order by g.started_at desc, g.id desc limit 1) t on true
      where public.spelling_role(w) is not null), '[]'::jsonb),
    'toWin', coalesce((select jsonb_agg(b.word order by b.word) from public.spelling_comebacks(me) b where b.rights < 2), '[]'::jsonb),
    'won', coalesce((select jsonb_agg(b.word order by b.word) from public.spelling_comebacks(me) b where b.rights >= 2), '[]'::jsonb));
end;
$$;

-- Is there any spelling for me? Part of the home page's one answer.
create or replace function public.my_spelling_waiting()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.class_members m join public.spelling_classes o on o.class_id = m.class_id and o.open
    join public.spelling_weeks w on w.class_id = m.class_id and not w.away
      and (w.starts is null or w.starts <= public.nz_day(now()) or w.stage <> 'practice')
    where m.student_id = auth.uid())
$$;

-- A student has finished a day's activity. A day opens on its own date and stays open, so a missed one can be done later. A teacher
-- trying it out leaves no mark.
create function public.spelling_day_done(target bigint, at_day integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks;
  who text;
begin
  select * into w from public.spelling_weeks x where x.id = target;
  who := public.spelling_role(w);
  if who is null then raise exception 'That spelling isn''t open to you.' using errcode = '42501'; end if;
  if at_day is null or at_day not between 0 and 4 or coalesce(w.days ->> at_day, 'first') in ('first', 'test') or w.starts + at_day > public.nz_day(now()) then
    raise exception 'There is nothing to finish on that day.' using errcode = '22023';
  end if;
  if who = 'teacher' then return; end if;
  insert into public.spelling_days_done (week, student, day) values (w.id, auth.uid(), at_day) on conflict do nothing;
end;
$$;

revoke all on function public.spelling_clean_days(jsonb, text) from public, anon, authenticated;
revoke all on function public.spelling_week_days(bigint, jsonb, text), public.spelling_day_done(bigint, integer) from public, anon;
grant execute on function public.spelling_week_days(bigint, jsonb, text), public.spelling_day_done(bigint, integer) to authenticated;

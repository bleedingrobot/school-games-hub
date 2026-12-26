-- Weekly spelling tests (docs/plans/spelling-tests/PLAN.md; James, 26 Dec 2026: "Build it, Years 4 to 6 first"). All new tables
-- and functions; nothing is dropped or deleted, only my_home_page() gains one part, and the literacy ladder and the maths records are never touched.
--   1. spelling_classes: may this class's students use spelling? Off for every class until a school admin turns it on.
--   2. spelling_colours: each student's word list (green, blue, red). Its own, because maths groups are already in use. Only
--      teachers ever get it.
--   3. spelling_weeks: a class's week: its words (each with its sound parts, its sentence and the names of Bella's clips), and
--      where it is up to: practice, test, closed. Never deleted: a teacher can put one away.
--   4. spelling_goes: one student's first try, test or second test, with the words it was started with.
--   5. spelling_answers: what they typed for each word, marked here (never by the browser), and a teacher's change of mind.
--   6. spelling_practised: the words a student has practised.
--   7. spelling_asks: words a teacher typed that Bella hasn't recorded yet.
-- Until a go is finished the student is never sent the words, only the clips to play. A teacher can try a week as a student: those
-- goes are the teacher's own and are left out of the class's results.

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------
create table public.spelling_classes (
  class_id uuid primary key references public.classes (id) on delete cascade,
  open boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.spelling_colours (
  class_id uuid not null references public.classes (id) on delete cascade,
  student uuid not null references public.profiles (id) on delete cascade,
  colour text not null check (colour in ('green', 'blue', 'red')),
  updated_at timestamptz not null default now(),
  primary key (class_id, student)
);
create index spelling_colours_by_student on public.spelling_colours (student);
create table public.spelling_weeks (
  id bigint generated always as identity primary key,
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  rule text not null default '' check (char_length(rule) <= 200),
  practice text check (practice ~ '^Y[456] SPL\.P[0-9]$'),
  year smallint check (year between 1 and 8),
  week smallint check (week between 1 and 40),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  first_try boolean not null default true,
  stage text not null default 'practice' check (stage in ('practice', 'test', 'closed')),
  away boolean not null default false,
  created_at timestamptz not null default now(),
  tested_at timestamptz,
  closed_at timestamptz
);
create index spelling_weeks_by_class on public.spelling_weeks (class_id, created_at desc);
create index spelling_weeks_by_teacher on public.spelling_weeks (teacher);
create table public.spelling_goes (
  id bigint generated always as identity primary key,
  week bigint not null references public.spelling_weeks (id) on delete cascade,
  student uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('first', 'test')),
  again boolean not null default false,
  colour text not null check (colour in ('green', 'blue', 'red')),
  words jsonb not null check (jsonb_typeof(words) = 'array'),
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index spelling_goes_by_week on public.spelling_goes (week, student, kind);
create index spelling_goes_by_student on public.spelling_goes (student, finished_at desc);
create unique index spelling_goes_one_open on public.spelling_goes (week, student, kind) where finished_at is null;
create table public.spelling_answers (
  go bigint not null references public.spelling_goes (id) on delete cascade,
  pos smallint not null check (pos between 0 and 79),
  typed text not null default '' check (char_length(typed) <= 40),
  is_right boolean not null,
  teacher_right boolean,
  saved_at timestamptz not null default now(),
  primary key (go, pos)
);
create table public.spelling_practised (
  week bigint not null references public.spelling_weeks (id) on delete cascade,
  student uuid not null references public.profiles (id) on delete cascade,
  word text not null check (char_length(word) between 1 and 40),
  times integer not null default 1,
  last_at timestamptz not null default now(),
  primary key (week, student, word)
);
create index spelling_practised_by_student on public.spelling_practised (student);
create table public.spelling_asks (
  id bigint generated always as identity primary key,
  teacher uuid not null references public.profiles (id) on delete cascade,
  word text not null check (char_length(word) between 1 and 40),
  sentence text not null default '' check (char_length(sentence) <= 160),
  asked_at timestamptz not null default now(),
  unique (teacher, word)
);
alter table public.spelling_classes enable row level security;
alter table public.spelling_colours enable row level security;
alter table public.spelling_weeks enable row level security;
alter table public.spelling_goes enable row level security;
alter table public.spelling_answers enable row level security;
alter table public.spelling_practised enable row level security;
alter table public.spelling_asks enable row level security;
-- No policy and no grant: only the functions below touch them.
revoke all on public.spelling_classes, public.spelling_colours, public.spelling_weeks, public.spelling_goes, public.spelling_answers,
  public.spelling_practised, public.spelling_asks from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Helpers (never called from the browser)
-- ---------------------------------------------------------------------------

-- Is it the word? Curly apostrophes and spare spaces don't matter, and capitals only matter in a word that needs one.
create function public.spelling_is_right(word text, typed text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when w.word = lower(w.word) then lower(w.typed) = w.word else w.typed = w.word end
  from (select normalize(spelling_is_right.word, NFC) as word,
               normalize(btrim(regexp_replace(translate(coalesce(spelling_is_right.typed, ''), '’‘`', ''''''''), '\s+', ' ', 'g')), NFC) as typed) w
$$;

-- May I run this class's spelling? One of its teachers (or a school admin).
create function public.spelling_my_class(target uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() or target is null or not public.teaches_class(target, true) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
end;
$$;

create function public.spelling_my_week(target bigint)
returns public.spelling_weeks
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks;
begin
  select * into w from public.spelling_weeks x where x.id = target;
  if w.id is null then raise exception 'That week isn''t there.' using errcode = '42501'; end if;
  perform public.spelling_my_class(w.class_id);
  return w;
end;
$$;

-- The words of a week as the teacher's screen sends them; anything else is refused.
create function public.spelling_clean_items(items jsonb)
returns void
language plpgsql
immutable
set search_path = ''
as $$
begin
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) not between 1 and 80 or pg_column_size(items) > 60000 then
    raise exception 'Pick between 1 and 80 words.' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e ->> 'word', '') !~ '^[A-Za-zĀĒĪŌŪāēīōū'' -]{1,40}$'
       or coalesce(char_length(e ->> 'sentence'), 0) not between 1 and 160
       or coalesce(e ->> 'clip', '') !~ '^[0-9a-z]{6,16}$' or coalesce(e ->> 'say', '') !~ '^[0-9a-z]{6,16}$'
       or jsonb_typeof(e -> 'parts') is distinct from 'array'
       or (select string_agg(p, '' order by n) from jsonb_array_elements_text(
             case when jsonb_typeof(e -> 'parts') = 'array' then e -> 'parts' else '[]'::jsonb end) with ordinality as x(p, n)) is distinct from e ->> 'word'
       or jsonb_typeof(e -> 'colours') is distinct from 'array'
       or not (e -> 'colours' <@ '["green", "blue", "red"]'::jsonb) or e -> 'colours' = '[]'::jsonb
  ) then
    raise exception 'Those words couldn''t be read.' using errcode = '22023';
  end if;
  if (select count(distinct e ->> 'word') from jsonb_array_elements(items) e) <> jsonb_array_length(items) then
    raise exception 'A word is in there twice.' using errcode = '22023';
  end if;
end;
$$;

-- The words a student has to win back, worked out from their tests each time, so a teacher's change of mark needs nothing else.
-- A missed word is due at the next test. Right then, it is due once more three weeks later. Right both times, it is won back.
-- A second go at the same test changes nothing here.
create function public.spelling_comebacks(student uuid)
returns table (word text, item jsonb, rights integer, due boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with tested as (
    select g.words -> a.pos::int as item, coalesce(a.teacher_right, a.is_right) as ok, g.finished_at as at
    from public.spelling_goes g join public.spelling_answers a on a.go = g.id
    where g.student = spelling_comebacks.student and g.kind = 'test' and not g.again and g.finished_at is not null
  ), missed as (
    select t.item ->> 'word' as word, max(t.at) as at from tested t where not t.ok group by 1
  )
  select m.word, (select t.item from tested t where t.item ->> 'word' = m.word order by t.at desc limit 1),
         count(r.at)::int, count(r.at) = 0 or (count(r.at) = 1 and max(r.at) < now() - interval '20 days')
  from missed m left join tested r on r.item ->> 'word' = m.word and r.ok and r.at > m.at
  group by m.word
$$;

-- Who is asking about this week: 'student' (in the class, and the class is open), 'teacher' (trying it as a student), or null.
create function public.spelling_role(w public.spelling_weeks)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when w.id is null or w.away then null
    when public.is_teacher() and public.teaches_class(w.class_id, true) then 'teacher'
    when public.is_school_user()
     and exists (select 1 from public.class_members m where m.class_id = w.class_id and m.student_id = auth.uid())
     and exists (select 1 from public.spelling_classes c where c.class_id = w.class_id and c.open) then 'student'
  end
$$;

-- One go as its student sees it. The words, their parts and the marks come only once it is finished.
create function public.spelling_go_json(g public.spelling_goes)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', g.id, 'week', g.week, 'kind', g.kind, 'again', g.again, 'done', g.finished_at is not null,
    'words', (select jsonb_agg(
        jsonb_build_object('clip', x.item ->> 'clip', 'say', x.item ->> 'say', 'typed', a.typed)
        || case when g.finished_at is null then '{}'::jsonb else jsonb_build_object('word', x.item ->> 'word', 'parts', x.item -> 'parts',
             'back', coalesce((x.item ->> 'back')::boolean, false), 'right', coalesce(a.teacher_right, a.is_right, false)) end
        order by x.n)
      from jsonb_array_elements(g.words) with ordinality as x(item, n)
      left join public.spelling_answers a on a.go = g.id and a.pos = x.n - 1))
$$;

-- ---------------------------------------------------------------------------
-- 3. The teacher
-- ---------------------------------------------------------------------------

-- The Spelling tab: every week set for the class, each student and their list, and words waiting for Bella.
create function public.spelling_class(target_class uuid)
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
          'items', w.items, 'firstTry', w.first_try, 'stage', w.stage, 'createdAt', w.created_at,
          'started', exists (select 1 from public.spelling_goes g join public.class_members m on m.class_id = w.class_id and m.student_id = g.student where g.week = w.id),
          'tested', (select count(distinct g.student) from public.spelling_goes g join public.class_members m on m.class_id = w.class_id and m.student_id = g.student
                     where g.week = w.id and g.kind = 'test' and g.finished_at is not null)) order by w.created_at desc)
      from (select * from public.spelling_weeks x where x.class_id = target_class and not x.away order by x.created_at desc limit 45) w), '[]'::jsonb),
    'asks', coalesce((select jsonb_agg(jsonb_build_object('word', a.word, 'sentence', a.sentence) order by a.asked_at)
                      from public.spelling_asks a where a.teacher = auth.uid()), '[]'::jsonb));
end;
$$;

-- Set a week (target null) or change one before anyone has started it. Returns its id.
create function public.spelling_week_save(target_class uuid, target bigint, details jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  tidy text := left(btrim(coalesce(details ->> 'title', '')), 80);
  new_id bigint;
begin
  perform public.spelling_my_class(target_class);
  perform public.spelling_clean_items(details -> 'items');
  if tidy = '' then raise exception 'Give the week a name.' using errcode = '22023'; end if;
  if target is null then
    insert into public.spelling_weeks (class_id, teacher, title, rule, practice, year, week, items, first_try)
    values (target_class, auth.uid(), tidy, left(coalesce(details ->> 'rule', ''), 200), details ->> 'practice', (details ->> 'year')::smallint,
            (details ->> 'week')::smallint, details -> 'items', coalesce((details ->> 'firstTry')::boolean, true))
    returning id into new_id;
    return new_id;
  end if;
  if exists (select 1 from public.spelling_goes g join public.class_members m on m.class_id = target_class and m.student_id = g.student where g.week = target) then
    raise exception 'Students have started this week, so its words can''t change now.' using errcode = '55000';
  end if;
  update public.spelling_weeks w
  set title = tidy, rule = left(coalesce(details ->> 'rule', ''), 200), practice = details ->> 'practice', year = (details ->> 'year')::smallint,
      week = (details ->> 'week')::smallint, items = details -> 'items', first_try = coalesce((details ->> 'firstTry')::boolean, true)
  where w.id = target and w.class_id = target_class and w.stage = 'practice'
  returning w.id into new_id;
  if new_id is null then raise exception 'The test is open, so its words can''t change now.' using errcode = '55000'; end if;
  return new_id;
end;
$$;

-- Open the test, close it, or go back to practice. 'away' puts the week away (it is kept, not deleted).
create function public.spelling_week_stage(target bigint, new_stage text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks := public.spelling_my_week(target);
begin
  if new_stage = 'away' then
    update public.spelling_weeks x set away = true where x.id = w.id;
    return;
  end if;
  if new_stage is null or new_stage not in ('practice', 'test', 'closed') then
    raise exception 'Pick practice, test or closed.' using errcode = '22023';
  end if;
  update public.spelling_weeks x
  set stage = new_stage, tested_at = case when new_stage = 'test' then coalesce(x.tested_at, now()) else x.tested_at end,
      closed_at = case when new_stage = 'closed' then now() end
  where x.id = w.id;
end;
$$;

create function public.spelling_set_colour(target_class uuid, students uuid[], new_colour text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.spelling_my_class(target_class);
  if new_colour is null or new_colour not in ('green', 'blue', 'red') then
    raise exception 'Pick a list.' using errcode = '22023';
  end if;
  insert into public.spelling_colours as k (class_id, student, colour)
  select target_class, m.student_id, new_colour from public.class_members m
  where m.class_id = target_class and m.student_id = any (students)
  on conflict (class_id, student) do update set colour = excluded.colour, updated_at = now();
end;
$$;

-- Everyone's goes at one week, with what they typed. Only the class's own students.
create function public.spelling_results(target bigint)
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

-- A teacher changes a mark (null puts the automatic mark back).
create function public.spelling_change_mark(target bigint, at_pos integer, now_right boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.spelling_goes;
begin
  select * into g from public.spelling_goes x where x.id = target;
  perform public.spelling_my_week(g.week);
  if g.finished_at is null then raise exception 'They haven''t finished yet.' using errcode = '55000'; end if;
  update public.spelling_answers a set teacher_right = now_right where a.go = target and a.pos = at_pos;
end;
$$;

-- Let one student do the test again (or do it late). Both scores are kept.
create function public.spelling_let_again(target bigint, target_student uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks := public.spelling_my_week(target);
  old public.spelling_goes;
begin
  if not exists (select 1 from public.class_members m where m.class_id = w.class_id and m.student_id = target_student) then
    raise exception 'That student isn''t in this class.' using errcode = '42501';
  end if;
  select * into old from public.spelling_goes g
  where g.week = w.id and g.student = target_student and g.kind = 'test' and g.finished_at is not null order by g.started_at, g.id limit 1;
  if old.id is null then raise exception 'They haven''t done the test yet. Open it for them instead.' using errcode = '55000'; end if;
  insert into public.spelling_goes (week, student, kind, again, colour, words)
  values (w.id, target_student, 'test', true, old.colour, old.words)
  on conflict (week, student, kind) where finished_at is null do nothing;
end;
$$;

-- Words Bella hasn't recorded. They wait here until a recording run adds them (docs/plans/spelling-tests/PLAN.md).
create function public.spelling_ask(new_word text, new_sentence text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  tidy text := btrim(coalesce(new_word, ''));
begin
  perform public.require_teacher();
  if tidy !~ '^[A-Za-zĀĒĪŌŪāēīōū'' -]{1,40}$' then
    raise exception 'A word can only have letters, macrons, apostrophes, hyphens and spaces.' using errcode = '22023';
  end if;
  if (select count(*) from public.spelling_asks a where a.teacher = auth.uid()) >= 200 then
    raise exception 'You have 200 words waiting already.' using errcode = '55000';
  end if;
  insert into public.spelling_asks as a (teacher, word, sentence) values (auth.uid(), tidy, left(btrim(coalesce(new_sentence, '')), 160))
  on conflict (teacher, word) do update set sentence = excluded.sentence;
end;
$$;

-- Take a waiting word off my own list.
create function public.spelling_unask(old_word text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  delete from public.spelling_asks a where a.teacher = auth.uid() and a.word = old_word;
end;
$$;

-- Turn spelling on or off for a class's students. School admins only while it is being tried out.
create function public.spelling_open_class(target_class uuid, now_open boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.spelling_my_class(target_class);
  if not public.is_school_admin() then
    raise exception 'Only a school admin can open spelling to a class.' using errcode = '42501';
  end if;
  insert into public.spelling_classes as c (class_id, open) values (target_class, coalesce(now_open, false))
  on conflict (class_id) do update set open = excluded.open, updated_at = now();
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. The student (or a teacher trying it as one)
-- ---------------------------------------------------------------------------

-- What there is to do. A student: their classes' weeks. A teacher: the one week they are trying, as a green, blue or red student.
create function public.my_spelling(try_week bigint default null, try_colour text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  return jsonb_build_object(
    'weeks', coalesce((
      select jsonb_agg(jsonb_build_object('id', w.id, 'title', w.title, 'rule', w.rule, 'stage', w.stage, 'firstTry', w.first_try,
          'first', f.id, 'firstDone', f.finished_at is not null, 'test', t.id, 'testDone', t.finished_at is not null, 'testAgain', coalesce(t.again, false),
          'score', case when t.finished_at is not null then (select count(*) from public.spelling_answers a where a.go = t.id and coalesce(a.teacher_right, a.is_right)) end,
          'outOf', case when t.finished_at is not null then jsonb_array_length(t.words) end,
          -- The words to practise: the ones missed in the first try, or the whole list when there isn't one. Never during the test.
          'practice', case when w.stage <> 'practice' or (w.first_try and f.finished_at is null) then '[]'::jsonb
            else coalesce((
              select jsonb_agg(jsonb_build_object('word', i.item ->> 'word', 'parts', i.item -> 'parts', 'sentence', i.item ->> 'sentence',
                                                  'clip', i.item ->> 'clip', 'say', i.item ->> 'say',
                                                  'times', coalesce((select p.times from public.spelling_practised p where p.week = w.id and p.student = me and p.word = i.item ->> 'word'), 0)) order by i.n)
              from jsonb_array_elements(w.items) with ordinality as i(item, n)
              where i.item -> 'colours' ? c.colour
                and (not w.first_try or exists (
                  select 1 from jsonb_array_elements(f.words) with ordinality as x(item, n) join public.spelling_answers a on a.go = f.id and a.pos = x.n - 1
                  where x.item ->> 'word' = i.item ->> 'word' and not coalesce(a.teacher_right, a.is_right)))), '[]'::jsonb) end)
        order by w.created_at desc)
      from (
        select x.* from public.spelling_weeks x
        where not x.away and (
          (try_week is not null and x.id = try_week and public.is_teacher())
          or (try_week is null and x.class_id in (select m.class_id from public.class_members m join public.spelling_classes o on o.class_id = m.class_id and o.open where m.student_id = me)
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

-- Is there any spelling for me? Part of the home page's one answer (section 6), so it is one small look-up.
create function public.my_spelling_waiting()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.class_members m join public.spelling_classes o on o.class_id = m.class_id and o.open
    join public.spelling_weeks w on w.class_id = m.class_id and not w.away
    where m.student_id = auth.uid())
$$;

-- Start a first try or a test, or carry on with the one already going. A finished one comes back with its marks.
create function public.spelling_start(target bigint, new_kind text, try_colour text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  w public.spelling_weeks;
  g public.spelling_goes;
  who text;
  my_colour text;
  mine jsonb;
begin
  select * into w from public.spelling_weeks x where x.id = target;
  who := public.spelling_role(w);
  if who is null then raise exception 'That spelling isn''t open to you.' using errcode = '42501'; end if;
  if new_kind is null or new_kind not in ('first', 'test') then raise exception 'Pick the first try or the test.' using errcode = '22023'; end if;
  my_colour := case when who = 'teacher' and try_colour in ('green', 'blue', 'red') then try_colour
    else coalesce((select k.colour from public.spelling_colours k where k.class_id = w.class_id and k.student = me), 'blue') end;
  select * into g from public.spelling_goes x
  where x.week = w.id and x.student = me and x.kind = new_kind order by (x.finished_at is null) desc, x.started_at desc, x.id desc limit 1;
  -- A teacher trying it out can start again, or as another colour, as often as they like.
  if g.id is not null and who = 'teacher' and (g.finished_at is not null or g.colour <> my_colour) then
    update public.spelling_goes x set finished_at = now() where x.id = g.id and x.finished_at is null;
    g := null;
  end if;
  if g.id is not null then
    if g.finished_at is null and who = 'student' and not g.again and w.stage <> (case new_kind when 'test' then 'test' else 'practice' end) then
      raise exception 'Your teacher has closed this one.' using errcode = '55000';
    end if;
    return public.spelling_go_json(g);
  end if;
  if who = 'student' and w.stage <> (case new_kind when 'test' then 'test' else 'practice' end) then
    raise exception 'Your teacher hasn''t opened this yet.' using errcode = '55000';
  end if;

  select jsonb_agg(i - 'colours' order by random()) into mine from jsonb_array_elements(w.items) i where i -> 'colours' ? my_colour;
  if mine is null then raise exception 'There are no words in this list yet.' using errcode = '55000'; end if;
  if new_kind = 'test' then
    -- Up to three missed words come back at the end, the longest-waiting kind first.
    mine := mine || coalesce((
      select jsonb_agg(b.item || '{"back": true}'::jsonb) from (
        select c.item from public.spelling_comebacks(me) c
        where c.due and not exists (select 1 from jsonb_array_elements(mine) x where x ->> 'word' = c.word)
        order by c.rights desc, c.word limit 3) b), '[]'::jsonb);
  end if;
  insert into public.spelling_goes (week, student, kind, colour, words) values (w.id, me, new_kind, my_colour, mine)
  on conflict (week, student, kind) where finished_at is null do nothing returning * into g;
  if g.id is null then -- the same tap from two devices: carry on with the one that got in first
    select * into g from public.spelling_goes x where x.week = w.id and x.student = me and x.kind = new_kind and x.finished_at is null;
  end if;
  return public.spelling_go_json(g);
end;
$$;

-- Save one word. 'ok', or why not: 'closed', 'done', 'not-yours'. It never says if the word was right.
create function public.spelling_save(target bigint, at_pos integer, new_typed text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.spelling_goes;
  w public.spelling_weeks;
  who text;
  tidy text := left(btrim(coalesce(new_typed, '')), 40);
begin
  select * into g from public.spelling_goes x where x.id = target and x.student = auth.uid();
  if g.id is null then return 'not-yours'; end if;
  if g.finished_at is not null then return 'done'; end if;
  select * into w from public.spelling_weeks x where x.id = g.week;
  who := public.spelling_role(w);
  if who is null or (who = 'student' and not g.again and w.stage <> (case g.kind when 'test' then 'test' else 'practice' end)) then return 'closed'; end if;
  if at_pos is null or at_pos < 0 or at_pos >= jsonb_array_length(g.words) then raise exception 'That word isn''t in this one.' using errcode = '22023'; end if;
  insert into public.spelling_answers as a (go, pos, typed, is_right)
  values (g.id, at_pos, tidy, public.spelling_is_right(g.words -> at_pos ->> 'word', tidy))
  on conflict (go, pos) do update set typed = excluded.typed, is_right = excluded.is_right, saved_at = now();
  return 'ok';
end;
$$;

-- Finished: marks it and sends it back with the words. A word never reached counts as left blank. Sent twice, it is the same.
create function public.spelling_finish(target bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.spelling_goes;
  w public.spelling_weeks;
  who text;
begin
  select * into g from public.spelling_goes x where x.id = target and x.student = auth.uid() for update;
  if g.id is null then raise exception 'That spelling isn''t yours.' using errcode = '42501'; end if;
  if g.finished_at is null then
    select * into w from public.spelling_weeks x where x.id = g.week;
    who := public.spelling_role(w);
    if who is null or (who = 'student' and not g.again and w.stage <> (case g.kind when 'test' then 'test' else 'practice' end)) then
      raise exception 'Your teacher has closed this one.' using errcode = '55000';
    end if;
    insert into public.spelling_answers (go, pos, typed, is_right)
    select g.id, n, '', false from generate_series(0, jsonb_array_length(g.words) - 1) n on conflict (go, pos) do nothing;
    update public.spelling_goes x set finished_at = now() where x.id = g.id returning * into g;
  end if;
  return public.spelling_go_json(g);
end;
$$;

-- A word was spelled from memory in practice.
create function public.spelling_practise(target bigint, new_word text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.spelling_weeks;
begin
  select * into w from public.spelling_weeks x where x.id = target;
  if public.spelling_role(w) is null then raise exception 'That spelling isn''t open to you.' using errcode = '42501'; end if;
  if not exists (select 1 from jsonb_array_elements(w.items) i where i ->> 'word' = new_word) then
    raise exception 'That word isn''t in this week.' using errcode = '22023';
  end if;
  insert into public.spelling_practised as p (week, student, word) values (w.id, auth.uid(), new_word)
  on conflict (week, student, word) do update set times = least(p.times + 1, 1000), last_at = now();
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Who can call what
-- ---------------------------------------------------------------------------
revoke all on function public.spelling_is_right(text, text), public.spelling_my_class(uuid), public.spelling_my_week(bigint),
  public.spelling_clean_items(jsonb), public.spelling_comebacks(uuid), public.spelling_role(public.spelling_weeks),
  public.spelling_go_json(public.spelling_goes) from public, anon, authenticated;
revoke all on function public.spelling_class(uuid), public.spelling_week_save(uuid, bigint, jsonb), public.spelling_week_stage(bigint, text),
  public.spelling_set_colour(uuid, uuid[], text), public.spelling_results(bigint), public.spelling_change_mark(bigint, integer, boolean),
  public.spelling_let_again(bigint, uuid), public.spelling_ask(text, text), public.spelling_unask(text), public.spelling_open_class(uuid, boolean),
  public.my_spelling(bigint, text), public.my_spelling_waiting(), public.spelling_start(bigint, text, text), public.spelling_save(bigint, integer, text),
  public.spelling_finish(bigint), public.spelling_practise(bigint, text) from public, anon;
grant execute on function public.spelling_class(uuid), public.spelling_week_save(uuid, bigint, jsonb), public.spelling_week_stage(bigint, text),
  public.spelling_set_colour(uuid, uuid[], text), public.spelling_results(bigint), public.spelling_change_mark(bigint, integer, boolean),
  public.spelling_let_again(bigint, uuid), public.spelling_ask(text, text), public.spelling_unask(text), public.spelling_open_class(uuid, boolean),
  public.my_spelling(bigint, text), public.my_spelling_waiting(), public.spelling_start(bigint, text, text), public.spelling_save(bigint, integer, text),
  public.spelling_finish(bigint), public.spelling_practise(bigint, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. The home page's one answer says whether there is spelling (edited in place, as 20261224091543_lesson_videos.sql did)
-- ---------------------------------------------------------------------------
do $edit$
declare
  def text := pg_get_functiondef('public.my_home_page()'::regprocedure);
  before constant text := $q$'seasonNote', public.my_season_note(),$q$;
begin
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'my_home_page() has changed; nothing was changed';
  end if;
  execute replace(def, before, $q$'spelling', public.my_spelling_waiting(), $q$ || before);
end;
$edit$;

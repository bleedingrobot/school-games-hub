-- Teacher-run basic facts checks (James, 1 Dec 2026). The check used to pop up by itself in Training every 4 weeks, and
-- some pupils mashed keys through it. Now the teacher runs it: they prepare the class, start a check for the class, and
-- pupils type its 4-digit code in the Lobby's code box. The code stays open for a week so pupils who were away can do it
-- later; each pupil does it once per code. Teachers are reminded in week 5 and week 10 of each term, from the term dates a
-- school admin types in on the admin page (new). A teacher can also start one any time.
--
-- 1. school_terms: a school's term dates. admin_school_terms() / admin_set_school_terms() for school admins,
--    school_terms() for any teacher of the school (the Today reminder works out week 5 and week 10 from them).
-- 2. facts_check_sittings + facts_check_takers: one row per check a teacher started for a class, and who joined / finished.
-- 3. facts_checks.sitting: which teacher-run check a pupil's check belongs to. Older checks have none.
-- 4. Teacher: facts_check_open(), facts_check_class_sittings(), facts_check_teacher_view(), facts_check_end().
-- 5. Pupil: facts_check_join() (the Lobby's code box), facts_check_pupil_state() (Training, opened with ?check=).
-- 6. record_facts_check() takes the sitting, saves at most one check per pupil per sitting, and ticks the pupil off.
--
-- Every table is closed: everything goes through these functions, which check who is asking. No pupil ever sees another
-- pupil's check, and the teacher screen (made for the projector) shows ticks only, never scores.

-- ---------------------------------------------------------------------------
-- 1. Term dates
-- ---------------------------------------------------------------------------

create table public.school_terms (
  id bigint generated always as identity primary key,
  school_id integer not null,
  starts date not null,
  ends date not null,
  check (ends >= starts and ends <= starts + 140),
  unique (school_id, starts)
);
alter table public.school_terms enable row level security;
revoke all on public.school_terms from anon, authenticated;

-- [{ starts, ends }] for my school, from last year on, in date order. Any school user may read them (only teachers need to).
create function public.school_terms()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('starts', t.starts, 'ends', t.ends) order by t.starts), '[]'::jsonb)
  from public.school_terms t
  where public.is_school_user() and t.school_id = public.my_school()
    and t.starts >= make_date(extract(year from now())::int - 1, 1, 1)
$$;

create function public.admin_school_terms()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_admin();
  return public.school_terms();
end;
$$;

-- Sets one year's terms: every term of my school that starts in `term_year` is replaced by `terms` ([{ starts, ends }],
-- at most 4, each starting in that year, in order and not overlapping). An empty list clears that year.
create function public.admin_set_school_terms(term_year integer, terms jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer := public.my_school();
  t jsonb;
  s date;
  e date;
  last_end date;
begin
  perform public.require_school_admin();
  if term_year is null or term_year not between 2020 and 2100 then
    raise exception 'That year couldn''t be read.' using errcode = '22023';
  end if;
  if terms is null or jsonb_typeof(terms) <> 'array' or jsonb_array_length(terms) > 4 then
    raise exception 'Up to 4 terms a year.' using errcode = '22023';
  end if;
  delete from public.school_terms x
  where x.school_id = school and x.starts >= make_date(term_year, 1, 1) and x.starts < make_date(term_year + 1, 1, 1);
  for t in select value from jsonb_array_elements(terms) loop
    begin
      s := (t ->> 'starts')::date;
      e := (t ->> 'ends')::date;
    exception when others then
      raise exception 'A term''s dates couldn''t be read.' using errcode = '22023';
    end;
    if s is null or e is null or extract(year from s) <> term_year then
      raise exception 'Each term must start in %.', term_year using errcode = '22023';
    end if;
    if e < s then
      raise exception 'A term ends before it starts.' using errcode = '22023';
    end if;
    if e > s + 140 then
      raise exception 'A term can be at most 20 weeks long.' using errcode = '22023';
    end if;
    if last_end is not null and s <= last_end then
      raise exception 'Terms must be in order and not overlap.' using errcode = '22023';
    end if;
    last_end := e;
    insert into public.school_terms (school_id, starts, ends) values (school, s, e);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Teacher-run checks
-- ---------------------------------------------------------------------------

create table public.facts_check_sittings (
  id bigint generated always as identity primary key,
  teacher uuid not null references public.profiles (id) on delete cascade,
  class_id uuid not null references public.classes (id) on delete cascade,
  school_id integer not null,
  code text not null check (code ~ '^[0-9]{4}$'),
  opened_at timestamptz not null default now(),
  ended_at timestamptz
);
create index facts_check_sittings_by_code on public.facts_check_sittings (school_id, code) where ended_at is null;
create index facts_check_sittings_by_class on public.facts_check_sittings (class_id, opened_at desc);

create table public.facts_check_takers (
  sitting bigint not null references public.facts_check_sittings (id) on delete cascade,
  pupil uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  done_at timestamptz,
  primary key (sitting, pupil)
);

alter table public.facts_check_sittings enable row level security;
alter table public.facts_check_takers enable row level security;
revoke all on public.facts_check_sittings, public.facts_check_takers from anon, authenticated;

alter table public.facts_checks add column sitting bigint references public.facts_check_sittings (id) on delete set null;
create unique index facts_checks_one_per_sitting on public.facts_checks (sitting, player) where sitting is not null;

-- Open for a week (James, 1 Dec 2026: pupils who were away can do it later that week), until the teacher ends it.
create function public.facts_check_is_open(s public.facts_check_sittings)
returns boolean
language sql
stable
set search_path = ''
as $$ select s.ended_at is null and s.opened_at > now() - interval '7 days' $$;

-- Start a check for a class of mine, or get back the one the class already has open. Returns { id, code }.
create function public.facts_check_open(target_class uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer := public.my_school();
  s public.facts_check_sittings;
  new_code text;
begin
  if not public.is_teacher() or target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select * into s from public.facts_check_sittings x
  where x.class_id = target_class and public.facts_check_is_open(x)
  order by x.opened_at desc limit 1;
  if s.id is not null then
    return jsonb_build_object('id', s.id, 'code', s.code);
  end if;
  -- A code nothing else open in the school is using: other checks, assessments, Class Live games (the Lobby's box takes all).
  for i in 1..40 loop
    new_code := (1000 + floor(random() * 9000))::int::text;
    exit when not exists (
      select 1 from public.facts_check_sittings x where x.school_id = school and x.code = new_code and public.facts_check_is_open(x)
    ) and not exists (
      select 1 from public.assessment_sittings x where x.school_id = school and x.code = new_code and public.assessment_is_open(x)
    ) and not exists (
      select 1 from public.classlive_rooms r left join public.classlive_state st on st.room = r.id
      where r.school_id = school and r.state <> 'over' and r.opened_at > now() - interval '3 hours'
        and (r.code = new_code or st.session ->> 'joinCode' = new_code)
    );
    new_code := null;
  end loop;
  if new_code is null then raise exception 'No free code right now. Try again.' using errcode = '55000'; end if;
  insert into public.facts_check_sittings (teacher, class_id, school_id, code)
  values (auth.uid(), target_class, school, new_code)
  returning * into s;
  return jsonb_build_object('id', s.id, 'code', s.code);
end;
$$;

-- The class's checks from the last 200 days, newest first: [{ id, code, open, openedAt, endedAt, joined, done }].
create function public.facts_check_class_sittings(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() or target_class is null or not public.teaches_class(target_class, true) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'id', s.id, 'code', s.code, 'open', public.facts_check_is_open(s), 'openedAt', s.opened_at, 'endedAt', s.ended_at,
        'joined', (select count(*) from public.facts_check_takers t where t.sitting = s.id),
        'done', (select count(*) from public.facts_check_takers t where t.sitting = s.id and t.done_at is not null))
        order by s.opened_at desc)
    from public.facts_check_sittings s
    where s.class_id = target_class and s.opened_at > now() - interval '200 days'), '[]'::jsonb);
end;
$$;

-- May I run this check's screen? Its teacher, or a teacher of its class.
create function public.facts_check_mine_to_run(target bigint)
returns public.facts_check_sittings
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.facts_check_sittings;
begin
  select * into s from public.facts_check_sittings x where x.id = target;
  if not public.is_teacher() or s.id is null or s.school_id is distinct from public.my_school()
     or not (s.teacher = auth.uid() or public.teaches_class(s.class_id, true)) then
    raise exception 'That isn''t your check.' using errcode = '42501';
  end if;
  return s;
end;
$$;

-- The projector screen: the code and every pupil of the class with joined / finished times. No scores (it is on the big
-- screen); those are on the Progress tab.
create function public.facts_check_teacher_view(target bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.facts_check_sittings := public.facts_check_mine_to_run(target);
begin
  return jsonb_build_object(
    'id', s.id, 'code', s.code, 'open', public.facts_check_is_open(s), 'openedAt', s.opened_at, 'endedAt', s.ended_at,
    'classId', s.class_id, 'className', (select c.name from public.classes c where c.id = s.class_id),
    'pupils', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', p.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
          'joinedAt', t.joined_at, 'doneAt', t.done_at)
        order by split_part(u.email, '@', 1), p.display_name)
      from public.class_members m
      join public.profiles p on p.id = m.student_id and p.role = 'student'
      left join auth.users u on u.id = m.student_id
      left join public.facts_check_takers t on t.sitting = s.id and t.pupil = m.student_id
      where m.class_id = s.class_id), '[]'::jsonb));
end;
$$;

create function public.facts_check_end(target bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.facts_check_sittings := public.facts_check_mine_to_run(target);
begin
  update public.facts_check_sittings x set ended_at = coalesce(x.ended_at, now()) where x.id = s.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. The pupil
-- ---------------------------------------------------------------------------

-- My state in a check of my class: { id, open, done }, or null when it isn't one of my class's.
create function public.facts_check_pupil_state(target bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', s.id, 'open', public.facts_check_is_open(s),
                            'done', exists (select 1 from public.facts_check_takers t
                                            where t.sitting = s.id and t.pupil = auth.uid() and t.done_at is not null))
  from public.facts_check_sittings s
  where s.id = target and s.school_id = public.my_school()
    and exists (select 1 from public.class_members m where m.class_id = s.class_id and m.student_id = auth.uid())
$$;

-- The Lobby's code box: an open check of my class with this code (joining it), as facts_check_pupil_state, or null.
create function public.facts_check_join(join_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.facts_check_sittings;
begin
  if join_code is null or join_code !~ '^[0-9]{4}$' then return null; end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student' and public.is_school_user()) then
    return null;
  end if;
  select * into s from public.facts_check_sittings x
  where x.school_id = public.my_school() and x.code = join_code and public.facts_check_is_open(x)
    and exists (select 1 from public.class_members m where m.class_id = x.class_id and m.student_id = auth.uid())
  order by x.opened_at desc limit 1;
  if s.id is null then return null; end if;
  insert into public.facts_check_takers (sitting, pupil) values (s.id, auth.uid())
  on conflict on constraint facts_check_takers_pkey do nothing;
  return public.facts_check_pupil_state(s.id);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Saving takes the sitting
-- ---------------------------------------------------------------------------

drop function public.record_facts_check(uuid, uuid, integer, bigint, integer, integer, integer, integer[], jsonb);

-- As before, plus `sitting`: a check done from a teacher's code. It must be a check of the pupil's class that was open
-- within the last day of when they finished; one check per pupil per sitting (a second is not saved). A sitting that
-- doesn't fit is left off and the check is still saved, so no pupil's answers are lost.
create function public.record_facts_check(
  player uuid,
  check_id uuid,
  version integer,
  at bigint,
  right_count integer,
  quick_count integer,
  middle_ms integer,
  marks integer[],
  answers jsonb,
  sitting bigint default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  finished timestamptz;
  new_id bigint;
  s public.facts_check_sittings;
begin
  perform public.gem_keep_check_player(player);
  if check_id is null or version is null or at is null or marks is null or answers is null
     or jsonb_typeof(answers) <> 'array' or jsonb_array_length(answers) <> coalesce(array_length(marks, 1), 0)
     or right_count < quick_count then
    raise exception 'That check could not be read.' using errcode = '22023';
  end if;
  finished := least(to_timestamp(at / 1000.0), now());
  if to_timestamp(at / 1000.0) > now() + interval '10 minutes' or finished < now() - interval '7 days' then
    raise exception 'That check could not be saved.' using errcode = '22023';
  end if;
  if sitting is not null then
    select * into s from public.facts_check_sittings x
    where x.id = record_facts_check.sitting
      and exists (select 1 from public.class_members m where m.class_id = x.class_id and m.student_id = record_facts_check.player)
      and x.opened_at < finished + interval '10 minutes'
      and coalesce(x.ended_at, x.opened_at + interval '7 days') > finished - interval '1 day';
    if s.id is not null and exists (
      select 1 from public.facts_checks c where c.sitting = s.id and c.player = record_facts_check.player
    ) then
      return false;
    end if;
  end if;
  insert into public.facts_checks (check_id, player, version, done_at, right_count, quick_count, middle_ms, marks, answers, year_level, sitting)
  values (check_id, player, version, finished, right_count, quick_count, middle_ms, marks, answers, public.year_level_of(player), s.id)
  on conflict do nothing
  returning id into new_id;
  if new_id is null then
    return false;
  end if;
  if s.id is not null then
    insert into public.facts_check_takers (sitting, pupil, joined_at, done_at) values (s.id, player, finished, finished)
    on conflict on constraint facts_check_takers_pkey do update set done_at = coalesce(public.facts_check_takers.done_at, excluded.done_at);
  end if;
  if finished > now() - interval '12 hours' then
    insert into public.training_sessions (player, kind, seed, answers, finished_at)
    values (player, 'facts', -new_id::integer, jsonb_array_length(answers), finished)
    on conflict on constraint training_sessions_pkey do nothing;
  end if;
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.school_terms(), public.admin_school_terms(), public.admin_set_school_terms(integer, jsonb),
  public.facts_check_is_open(public.facts_check_sittings), public.facts_check_open(uuid), public.facts_check_class_sittings(uuid),
  public.facts_check_mine_to_run(bigint), public.facts_check_teacher_view(bigint), public.facts_check_end(bigint),
  public.facts_check_pupil_state(bigint), public.facts_check_join(text),
  public.record_facts_check(uuid, uuid, integer, bigint, integer, integer, integer, integer[], jsonb, bigint)
from public, anon, authenticated;
grant execute on function
  public.school_terms(), public.admin_school_terms(), public.admin_set_school_terms(integer, jsonb),
  public.facts_check_open(uuid), public.facts_check_class_sittings(uuid), public.facts_check_teacher_view(bigint),
  public.facts_check_end(bigint), public.facts_check_pupil_state(bigint), public.facts_check_join(text)
to authenticated;
grant execute on function public.record_facts_check(uuid, uuid, integer, bigint, integer, integer, integer, integer[], jsonb, bigint)
to service_role;

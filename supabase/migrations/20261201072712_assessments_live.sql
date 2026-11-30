-- Maths Assessments stage 2 (docs/ASSESSMENTS-PLAN.md): saved selections and the live sitting.
--
-- A teacher picks the parts of the Year 5 or Year 6 assessment (and how each is answered) and can save that pick to use
-- again. Starting a sitting gives a 4-digit code; pupils type it in the hub Lobby's code box, the same box as the Class
-- Live lobby games (code only, no pop-up). Answers save as the pupil types, so a refresh or a dropped connection loses
-- nothing, and typing the code again carries on. One sitting only: it closes when the teacher ends it, and by itself 12
-- hours after it opened, so nobody carries on another day. Nothing here is marked yet (stage 3) and pupils never see
-- results. Every table is closed: everything goes through the functions below, which check who is asking.

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

-- A teacher's saved pick: the parts used and any part switched to another of its modes (Selection in shared/assessments).
create table public.assessment_selections (
  id bigint generated always as identity primary key,
  teacher uuid not null references public.profiles (id) on delete cascade,
  assessment text not null check (assessment in ('y5', 'y6')),
  name text not null check (char_length(name) between 1 and 60),
  chosen text[] not null check (cardinality(chosen) <= 200),
  modes jsonb not null default '{}'::jsonb check (jsonb_typeof(modes) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index assessment_selections_by_teacher on public.assessment_selections (teacher, updated_at desc);

-- One sitting: the pick it was started with (a copy, so changing a saved pick later doesn't change it) and its code.
create table public.assessment_sittings (
  id bigint generated always as identity primary key,
  teacher uuid not null references public.profiles (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  school_id integer not null,
  assessment text not null check (assessment in ('y5', 'y6')),
  chosen text[] not null check (cardinality(chosen) between 1 and 200),
  modes jsonb not null default '{}'::jsonb check (jsonb_typeof(modes) = 'object'),
  code text not null check (code ~ '^[0-9]{4}$'),
  opened_at timestamptz not null default now(),
  ended_at timestamptz
);
create index assessment_sittings_by_code on public.assessment_sittings (school_id, code) where ended_at is null;
create index assessment_sittings_by_class on public.assessment_sittings (class_id, opened_at desc);

-- Who typed the code, how far they are, and when they handed in.
create table public.assessment_takers (
  sitting bigint not null references public.assessment_sittings (id) on delete cascade,
  pupil uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  at_part text check (at_part is null or at_part ~ '^Y[56]\.Q[0-9]{1,2}[a-z]?$'),
  handed_in_at timestamptz,
  primary key (sitting, pupil)
);

-- One row per part a pupil has answered (or marked "done on paper"): {"boxes": {boxId: text}, "paper": true}.
create table public.assessment_answers (
  sitting bigint not null,
  pupil uuid not null,
  part text not null check (part ~ '^Y[56]\.Q[0-9]{1,2}[a-z]?$'),
  answer jsonb not null check (jsonb_typeof(answer) = 'object' and pg_column_size(answer) <= 4000),
  saved_at timestamptz not null default now(),
  primary key (sitting, pupil, part),
  foreign key (sitting, pupil) references public.assessment_takers (sitting, pupil) on delete cascade
);

alter table public.assessment_selections enable row level security;
alter table public.assessment_sittings enable row level security;
alter table public.assessment_takers enable row level security;
alter table public.assessment_answers enable row level security;
revoke all on public.assessment_selections, public.assessment_sittings, public.assessment_takers, public.assessment_answers from anon, authenticated;

-- A sitting pupils can still join and answer: not ended, and opened in the last 12 hours (one sitting, never another day).
create function public.assessment_is_open(s public.assessment_sittings)
returns boolean
language sql
stable
set search_path = ''
as $$ select s.ended_at is null and s.opened_at > now() - interval '12 hours' $$;

-- Part ids and modes as the content writes them; anything else is refused.
create function public.assessment_clean_pick(assessment text, chosen text[], modes jsonb)
returns void
language plpgsql
immutable
set search_path = ''
as $$
begin
  if assessment is null or assessment not in ('y5', 'y6') then
    raise exception 'Pick the Year 5 or Year 6 assessment.' using errcode = '22023';
  end if;
  if chosen is null or cardinality(chosen) > 200 or exists (
    select 1 from unnest(chosen) c(id) where c.id is null or c.id !~ ('^' || upper(assessment) || '\.Q[0-9]{1,2}[a-z]?$')
  ) then
    raise exception 'Those parts couldn''t be read.' using errcode = '22023';
  end if;
  if modes is null or jsonb_typeof(modes) <> 'object' or exists (
    select 1 from jsonb_each(modes) m
    where m.key !~ ('^' || upper(assessment) || '\.Q[0-9]{1,2}[a-z]?$')
       or jsonb_typeof(m.value) <> 'string' or m.value #>> '{}' not in ('auto', 'choice', 'teacher', 'paper')
  ) then
    raise exception 'Those modes couldn''t be read.' using errcode = '22023';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Saved selections (teacher)
-- ---------------------------------------------------------------------------

create function public.assessment_selections_mine()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', s.id, 'assessment', s.assessment, 'name', s.name, 'chosen', to_jsonb(s.chosen),
                                        'modes', s.modes, 'updatedAt', s.updated_at) order by s.updated_at desc)
    from public.assessment_selections s where s.teacher = auth.uid()), '[]'::jsonb);
end;
$$;

-- A new saved pick (sel null) or a change to one of mine. Returns its id.
create function public.assessment_selection_save(sel bigint, assessment text, sel_name text, chosen text[], modes jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id bigint;
  tidy text := left(btrim(coalesce(sel_name, '')), 60);
begin
  perform public.require_teacher();
  perform public.assessment_clean_pick(assessment, chosen, modes);
  if tidy = '' then raise exception 'Give it a name.' using errcode = '22023'; end if;
  if sel is null then
    if (select count(*) from public.assessment_selections s where s.teacher = auth.uid()) >= 50 then
      raise exception 'You have 50 saved choices. Delete one first.' using errcode = '22023';
    end if;
    insert into public.assessment_selections (teacher, assessment, name, chosen, modes)
    values (auth.uid(), assessment, tidy, chosen, modes) returning id into new_id;
    return new_id;
  end if;
  update public.assessment_selections s
  set assessment = assessment_selection_save.assessment, name = tidy, chosen = assessment_selection_save.chosen,
      modes = assessment_selection_save.modes, updated_at = now()
  where s.id = sel and s.teacher = auth.uid()
  returning s.id into new_id;
  if new_id is null then raise exception 'That saved choice isn''t yours.' using errcode = '42501'; end if;
  return new_id;
end;
$$;

create function public.assessment_selection_delete(sel bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  delete from public.assessment_selections s where s.id = sel and s.teacher = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. The sitting (teacher)
-- ---------------------------------------------------------------------------

-- Start a sitting for a class of mine. Ends any other sitting I still have open. Returns {id, code}.
create function public.assessment_open(target_class uuid, assessment text, chosen text[], modes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer := public.my_school();
  new_code text;
  new_id bigint;
begin
  if not public.is_teacher() or target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  perform public.assessment_clean_pick(assessment, chosen, modes);
  if cardinality(chosen) = 0 then raise exception 'Pick at least one part.' using errcode = '22023'; end if;

  update public.assessment_sittings s set ended_at = now() where s.teacher = auth.uid() and s.ended_at is null;

  -- A code no open sitting or Class Live game of the school is using (the Lobby's code box takes both).
  for i in 1..30 loop
    new_code := (1000 + floor(random() * 9000))::int::text;
    exit when not exists (
      select 1 from public.assessment_sittings s
      where s.school_id = school and s.code = new_code and public.assessment_is_open(s)
    ) and not exists (
      select 1 from public.classlive_rooms r left join public.classlive_state st on st.room = r.id
      where r.school_id = school and r.state <> 'over' and r.opened_at > now() - interval '3 hours'
        and (r.code = new_code or st.session ->> 'joinCode' = new_code)
    );
    new_code := null;
  end loop;
  if new_code is null then raise exception 'No free code right now. Try again.' using errcode = '55000'; end if;

  insert into public.assessment_sittings (teacher, class_id, school_id, assessment, chosen, modes, code)
  values (auth.uid(), target_class, school, assessment, chosen, modes, new_code)
  returning id into new_id;
  return jsonb_build_object('id', new_id, 'code', new_code);
end;
$$;

-- The class's sittings from the last 2 days, newest first (to get back to one that is running).
create function public.assessment_class_sittings(target_class uuid)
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
        'id', s.id, 'assessment', s.assessment, 'code', s.code, 'open', public.assessment_is_open(s),
        'openedAt', s.opened_at, 'parts', cardinality(s.chosen), 'mine', s.teacher = auth.uid(),
        'pupils', (select count(*) from public.assessment_takers t where t.sitting = s.id)) order by s.opened_at desc)
    from public.assessment_sittings s
    where s.class_id = target_class and s.opened_at > now() - interval '2 days'), '[]'::jsonb);
end;
$$;

-- May I run this sitting's teacher screen? Its teacher, or a teacher of its class.
create function public.assessment_mine_to_run(target bigint)
returns public.assessment_sittings
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings;
begin
  select * into s from public.assessment_sittings x where x.id = target;
  if not public.is_teacher() or s.id is null or s.school_id is distinct from public.my_school()
     or not (s.teacher = auth.uid() or (s.class_id is not null and public.teaches_class(s.class_id, true))) then
    raise exception 'That isn''t your assessment.' using errcode = '42501';
  end if;
  return s;
end;
$$;

-- The teacher screen: the sitting and every pupil who joined, with how far they are. No answers (marking is stage 3).
create function public.assessment_teacher_view(target bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings := public.assessment_mine_to_run(target);
begin
  return jsonb_build_object(
    'id', s.id, 'assessment', s.assessment, 'code', s.code, 'open', public.assessment_is_open(s), 'openedAt', s.opened_at,
    'endedAt', s.ended_at, 'classId', s.class_id, 'chosen', to_jsonb(s.chosen), 'modes', s.modes,
    'pupils', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', t.pupil, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
          'answered', (select count(*) from public.assessment_answers a where a.sitting = s.id and a.pupil = t.pupil),
          'atPart', t.at_part, 'seenAt', t.seen_at, 'handedInAt', t.handed_in_at)
        order by split_part(u.email, '@', 1), p.display_name)
      from public.assessment_takers t
      join public.profiles p on p.id = t.pupil
      left join auth.users u on u.id = t.pupil
      where t.sitting = s.id), '[]'::jsonb));
end;
$$;

-- End it for everyone. Answers stay for marking.
create function public.assessment_end(target bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings := public.assessment_mine_to_run(target);
begin
  update public.assessment_sittings x set ended_at = coalesce(x.ended_at, now()) where x.id = s.id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. The pupil
-- ---------------------------------------------------------------------------

-- What a pupil's screen needs: the pick, whether it is still open, whether they handed in, and their own answers.
create function public.assessment_pupil_state(target bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', s.id, 'assessment', s.assessment, 'chosen', to_jsonb(s.chosen), 'modes', s.modes,
    'open', public.assessment_is_open(s), 'handedIn', t.handed_in_at is not null, 'atPart', t.at_part,
    'answers', coalesce((select jsonb_object_agg(a.part, a.answer) from public.assessment_answers a
                         where a.sitting = s.id and a.pupil = t.pupil), '{}'::jsonb))
  from public.assessment_sittings s
  join public.assessment_takers t on t.sitting = s.id and t.pupil = auth.uid()
  where s.id = target
$$;

-- A pupil typed a code in the Lobby: an open sitting of their school with that code. Joins it (or carries on) and
-- returns its state; null when no sitting has that code, so the Lobby tries Class Live next.
create function public.assessment_join(join_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings;
begin
  if join_code is null or join_code !~ '^[0-9]{4}$' then return null; end if;
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student' and public.is_school_user()) then
    return null;
  end if;
  select * into s from public.assessment_sittings x
  where x.school_id = public.my_school() and x.code = join_code and public.assessment_is_open(x)
  order by x.opened_at desc limit 1;
  if s.id is null then return null; end if;
  if (select count(*) from public.assessment_takers t where t.sitting = s.id) >= 60
     and not exists (select 1 from public.assessment_takers t where t.sitting = s.id and t.pupil = auth.uid()) then
    raise exception 'This assessment is full.' using errcode = '55000';
  end if;
  insert into public.assessment_takers (sitting, pupil) values (s.id, auth.uid())
  on conflict on constraint assessment_takers_pkey do update set seen_at = now();
  return public.assessment_pupil_state(s.id);
end;
$$;

-- Carry on after a refresh: my state in a sitting I joined, or null.
create function public.assessment_mine(target bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.assessment_takers t set seen_at = now() where t.sitting = target and t.pupil = auth.uid();
  return public.assessment_pupil_state(target);
end;
$$;

-- Save one part's answer (null clears it) and where I am. 'ok', or why not: 'closed', 'handed-in', 'not-joined'.
create function public.assessment_save(target bigint, part text, answer jsonb, at_part text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings;
  t public.assessment_takers;
begin
  select * into t from public.assessment_takers x where x.sitting = target and x.pupil = auth.uid();
  if t.sitting is null then return 'not-joined'; end if;
  select * into s from public.assessment_sittings x where x.id = target;
  if not public.assessment_is_open(s) then return 'closed'; end if;
  if t.handed_in_at is not null then return 'handed-in'; end if;
  if at_part is not null and not (at_part = any (s.chosen)) then at_part := null; end if;
  update public.assessment_takers x set seen_at = now(), at_part = coalesce(assessment_save.at_part, x.at_part)
  where x.sitting = target and x.pupil = auth.uid();
  if part is null then return 'ok'; end if;
  if not (part = any (s.chosen)) then raise exception 'That part isn''t in this assessment.' using errcode = '22023'; end if;
  if answer is null then
    delete from public.assessment_answers a where a.sitting = target and a.pupil = auth.uid() and a.part = assessment_save.part;
  else
    if jsonb_typeof(answer) <> 'object' or pg_column_size(answer) > 4000 then
      raise exception 'That answer is too long.' using errcode = '22023';
    end if;
    insert into public.assessment_answers (sitting, pupil, part, answer) values (target, auth.uid(), assessment_save.part, answer)
    on conflict on constraint assessment_answers_pkey do update set answer = excluded.answer, saved_at = now();
  end if;
  return 'ok';
end;
$$;

-- Hand in: no more changes. 'ok' (also when already handed in), 'closed' or 'not-joined'.
create function public.assessment_hand_in(target bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings;
begin
  if not exists (select 1 from public.assessment_takers x where x.sitting = target and x.pupil = auth.uid()) then return 'not-joined'; end if;
  select * into s from public.assessment_sittings x where x.id = target;
  if not public.assessment_is_open(s) then return 'closed'; end if;
  update public.assessment_takers x set handed_in_at = coalesce(x.handed_in_at, now()), seen_at = now()
  where x.sitting = target and x.pupil = auth.uid();
  return 'ok';
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Who can call what
-- ---------------------------------------------------------------------------
revoke all on function public.assessment_is_open(public.assessment_sittings), public.assessment_clean_pick(text, text[], jsonb),
  public.assessment_mine_to_run(bigint), public.assessment_pupil_state(bigint) from public, anon, authenticated;
revoke all on function public.assessment_selections_mine(), public.assessment_selection_save(bigint, text, text, text[], jsonb),
  public.assessment_selection_delete(bigint), public.assessment_open(uuid, text, text[], jsonb), public.assessment_class_sittings(uuid),
  public.assessment_teacher_view(bigint), public.assessment_end(bigint), public.assessment_join(text), public.assessment_mine(bigint),
  public.assessment_save(bigint, text, jsonb, text), public.assessment_hand_in(bigint) from public, anon;
grant execute on function public.assessment_selections_mine(), public.assessment_selection_save(bigint, text, text, text[], jsonb),
  public.assessment_selection_delete(bigint), public.assessment_open(uuid, text, text[], jsonb), public.assessment_class_sittings(uuid),
  public.assessment_teacher_view(bigint), public.assessment_end(bigint), public.assessment_join(text), public.assessment_mine(bigint),
  public.assessment_save(bigint, text, jsonb, text), public.assessment_hand_in(bigint) to authenticated;

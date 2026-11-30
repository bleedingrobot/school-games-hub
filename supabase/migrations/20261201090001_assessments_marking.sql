-- Maths Assessments stage 3 (docs/ASSESSMENTS-PLAN.md): marking.
--
-- The lenient auto-marker is fixed rules in shared/assessments/marking.ts. The teacher's review screen runs it on the
-- pupils' saved answers and keeps its result here (the app's mark, and the misconceptions a wrong choice or a known wrong
-- answer shows), so the reports (stage 4) can read them. The teacher's own mark sits beside it: an override of the app's
-- mark, or the mark for a teacher-marked or paper part. The mark that counts is the teacher's when there is one.
-- Scale (James, 1 Dec 2026): Correct / Partly / Not yet / Not answered; 'waiting' = waiting for teacher marking.
-- Pupils never see any of this. Only the sitting's teacher or a teacher of its class can read or mark it.

create table public.assessment_marks (
  sitting bigint not null,
  pupil uuid not null,
  part text not null check (part ~ '^Y[56]\.Q[0-9]{1,2}[a-z]?$'),
  -- The app's mark, as last worked out by the review screen.
  auto text check (auto is null or auto in ('correct', 'partly', 'not-yet', 'not-answered', 'waiting')),
  -- [{box, answer, why}]: the misconceptions the answer shows.
  flags jsonb not null default '[]'::jsonb check (jsonb_typeof(flags) = 'array' and pg_column_size(flags) <= 4000),
  auto_at timestamptz,
  -- The teacher's mark: an override, or the mark for a teacher or paper part. Null: the app's mark stands.
  mark text check (mark is null or mark in ('correct', 'partly', 'not-yet', 'not-answered')),
  marked_by uuid references public.profiles (id) on delete set null,
  marked_at timestamptz,
  primary key (sitting, pupil, part),
  foreign key (sitting, pupil) references public.assessment_takers (sitting, pupil) on delete cascade
);
alter table public.assessment_marks enable row level security;
revoke all on public.assessment_marks from anon, authenticated;

-- ---------------------------------------------------------------------------
-- The class's sittings to mark (the last 120 days), newest first
-- ---------------------------------------------------------------------------
create function public.assessment_class_marking(target_class uuid)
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
        'id', s.id, 'assessment', s.assessment, 'open', public.assessment_is_open(s), 'openedAt', s.opened_at,
        'parts', cardinality(s.chosen),
        'pupils', (select count(*) from public.assessment_takers t where t.sitting = s.id),
        'teacherMarks', (select count(*) from public.assessment_marks m where m.sitting = s.id and m.mark is not null),
        'waiting', (select count(*) from public.assessment_marks m where m.sitting = s.id and m.mark is null and m.auto = 'waiting'))
      order by s.opened_at desc)
    from public.assessment_sittings s
    where s.class_id = target_class and s.opened_at > now() - interval '120 days'), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------------------
-- Everything the review screen needs: the pick, the pupils, their answers and the marks so far
-- ---------------------------------------------------------------------------
create function public.assessment_review(target bigint)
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
    'chosen', to_jsonb(s.chosen), 'modes', s.modes,
    'pupils', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', t.pupil, 'name', p.display_name, 'realName', split_part(u.email, '@', 1), 'handedInAt', t.handed_in_at)
        order by split_part(u.email, '@', 1), p.display_name)
      from public.assessment_takers t
      join public.profiles p on p.id = t.pupil
      left join auth.users u on u.id = t.pupil
      where t.sitting = s.id), '[]'::jsonb),
    'answers', coalesce((
      select jsonb_object_agg(x.pupil, x.answers) from (
        select a.pupil, jsonb_object_agg(a.part, a.answer) as answers
        from public.assessment_answers a where a.sitting = s.id group by a.pupil) x), '{}'::jsonb),
    'marks', coalesce((
      select jsonb_object_agg(x.pupil, x.marks) from (
        select m.pupil, jsonb_object_agg(m.part, jsonb_build_object('auto', m.auto, 'flags', m.flags, 'mark', m.mark)) as marks
        from public.assessment_marks m where m.sitting = s.id group by m.pupil) x), '{}'::jsonb));
end;
$$;

-- ---------------------------------------------------------------------------
-- Keep the app's marks: [{pupil, part, auto, flags}]. Leaves the teacher's marks as they are. Returns how many changed.
-- ---------------------------------------------------------------------------
create function public.assessment_record_auto(target bigint, auto_rows jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings := public.assessment_mine_to_run(target);
  changed integer;
begin
  if auto_rows is null or jsonb_typeof(auto_rows) <> 'array' or jsonb_array_length(auto_rows) > 8000 then
    raise exception 'Those marks couldn''t be read.' using errcode = '22023';
  end if;
  with incoming as (
    select (r ->> 'pupil')::uuid as who, r ->> 'part' as part_id, r ->> 'auto' as auto_mark,
           coalesce(r -> 'flags', '[]'::jsonb) as auto_flags
    from jsonb_array_elements(auto_rows) r
    where jsonb_typeof(r) = 'object' and (r ->> 'pupil') ~* '^[0-9a-f-]{36}$'
  ), ok as (
    select i.* from incoming i
    where i.part_id = any (s.chosen)
      and i.auto_mark in ('correct', 'partly', 'not-yet', 'not-answered', 'waiting')
      and jsonb_typeof(i.auto_flags) = 'array' and pg_column_size(i.auto_flags) <= 4000
      and exists (select 1 from public.assessment_takers t where t.sitting = s.id and t.pupil = i.who)
  ), written as (
    insert into public.assessment_marks as m (sitting, pupil, part, auto, flags, auto_at)
    select s.id, ok.who, ok.part_id, ok.auto_mark, ok.auto_flags, now() from ok
    on conflict on constraint assessment_marks_pkey do update
      set auto = excluded.auto, flags = excluded.flags, auto_at = excluded.auto_at
      where m.auto is distinct from excluded.auto or m.flags is distinct from excluded.flags
    returning 1
  )
  select count(*) into changed from written;
  return changed;
end;
$$;

-- ---------------------------------------------------------------------------
-- The teacher's mark for one part of one pupil (null clears it, so the app's mark counts again)
-- ---------------------------------------------------------------------------
create function public.assessment_set_mark(target bigint, who uuid, part_id text, new_mark text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings := public.assessment_mine_to_run(target);
begin
  if part_id is null or not (part_id = any (s.chosen)) then
    raise exception 'That part isn''t in this assessment.' using errcode = '22023';
  end if;
  if new_mark is not null and new_mark not in ('correct', 'partly', 'not-yet', 'not-answered') then
    raise exception 'Pick Correct, Partly, Not yet or Not answered.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.assessment_takers t where t.sitting = s.id and t.pupil = who) then
    raise exception 'That pupil didn''t sit this assessment.' using errcode = '22023';
  end if;
  insert into public.assessment_marks as m (sitting, pupil, part, mark, marked_by, marked_at)
  values (s.id, who, part_id, new_mark, auth.uid(), now())
  on conflict on constraint assessment_marks_pkey do update
    set mark = excluded.mark, marked_by = excluded.marked_by, marked_at = excluded.marked_at;
end;
$$;

revoke all on function public.assessment_class_marking(uuid), public.assessment_review(bigint), public.assessment_record_auto(bigint, jsonb),
  public.assessment_set_mark(bigint, uuid, text, text) from public, anon;
grant execute on function public.assessment_class_marking(uuid), public.assessment_review(bigint), public.assessment_record_auto(bigint, jsonb),
  public.assessment_set_mark(bigint, uuid, text, text) to authenticated;

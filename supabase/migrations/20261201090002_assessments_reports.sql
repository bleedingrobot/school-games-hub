-- Maths Assessments stage 4 (docs/ASSESSMENTS-PLAN.md): reports. Nothing new is stored: the reports are worked out by
-- fixed rules (shared/assessments/report.ts) from the answers and the teacher's marks already kept.
-- Viewing rules match the progress marker report (James, 29 Nov 2026): every teacher at the school can read them, a view
-- of a pupil the teacher doesn't teach is noted in the school's log ('report'), and pupils and parents never see them.

-- ---------------------------------------------------------------------------
-- One sitting's report: the pick, every pupil who sat it (with classes), their answers and the teacher's marks
-- ---------------------------------------------------------------------------
create function public.assessment_report(target bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.assessment_sittings;
begin
  perform public.require_teacher();
  select * into s from public.assessment_sittings x where x.id = target;
  if s.id is null or public.my_school() is null or s.school_id is distinct from public.my_school() then
    raise exception 'That assessment isn''t at your school.' using errcode = '42501';
  end if;

  insert into public.admin_log (school_id, actor, action, detail)
  select s.school_id, auth.uid(), 'report', jsonb_build_object('student', t.pupil, 'assessment', s.id)
  from public.assessment_takers t
  where t.sitting = s.id and not public.can_manage_student(t.pupil);

  return jsonb_build_object(
    'id', s.id, 'assessment', s.assessment, 'openedAt', s.opened_at, 'open', public.assessment_is_open(s),
    'chosen', to_jsonb(s.chosen), 'modes', s.modes,
    'className', (select c.name from public.classes c where c.id = s.class_id),
    'pupils', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', t.pupil, 'name', p.display_name, 'realName', split_part(u.email, '@', 1), 'handedInAt', t.handed_in_at,
          'classes', (select coalesce(jsonb_agg(c.name order by c.name), '[]')
                      from public.class_members m join public.classes c on c.id = m.class_id
                      where m.student_id = t.pupil and not c.archived))
        order by split_part(u.email, '@', 1), p.display_name)
      from public.assessment_takers t
      join public.profiles p on p.id = t.pupil
      left join auth.users u on u.id = t.pupil
      where t.sitting = s.id), '[]'::jsonb),
    'answers', coalesce((
      select jsonb_object_agg(x.pupil, x.answers) from (
        select a.pupil, jsonb_object_agg(a.part, a.answer) as answers
        from public.assessment_answers a where a.sitting = s.id group by a.pupil) x), '{}'::jsonb),
    'teacher', coalesce((
      select jsonb_object_agg(x.pupil, x.marks) from (
        select m.pupil, jsonb_object_agg(m.part, m.mark) as marks
        from public.assessment_marks m where m.sitting = s.id and m.mark is not null group by m.pupil) x), '{}'::jsonb));
end;
$$;

-- ---------------------------------------------------------------------------
-- The sittings of the school, newest first (the last 365 days), so any teacher can open a report
-- ---------------------------------------------------------------------------
create function public.assessment_school_sittings()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'id', s.id, 'assessment', s.assessment, 'openedAt', s.opened_at, 'open', public.assessment_is_open(s),
        'className', c.name, 'classId', s.class_id, 'mine', s.class_id is not null and public.teaches_class(s.class_id, true),
        'pupils', (select count(*) from public.assessment_takers t where t.sitting = s.id))
      order by s.opened_at desc)
    from public.assessment_sittings s
    left join public.classes c on c.id = s.class_id
    where s.school_id = public.my_school() and s.opened_at > now() - interval '365 days'
      and exists (select 1 from public.assessment_takers t where t.sitting = s.id)), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------------------------
-- A pupil's assessments, for their own column in the progress marker report: each sitting they joined, with only their
-- own answers and marks. Same rules as teacher_marker_report (school only, a view of a pupil I don't teach is logged).
-- ---------------------------------------------------------------------------
create function public.teacher_assessment_results(student uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if student is null or public.my_school() is null or not exists (
    select 1 from public.profiles p where p.id = student and p.role = 'student' and p.school_id = public.my_school()
  ) then
    raise exception 'That pupil isn''t at your school.' using errcode = '42501';
  end if;
  if not public.can_manage_student(student) then
    insert into public.admin_log (school_id, actor, action, detail)
    values (public.my_school(), auth.uid(), 'report', jsonb_build_object('student', student, 'assessments', true));
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'id', s.id, 'assessment', s.assessment, 'openedAt', s.opened_at, 'chosen', to_jsonb(s.chosen), 'modes', s.modes,
        'handedInAt', t.handed_in_at,
        'answers', coalesce((select jsonb_object_agg(a.part, a.answer) from public.assessment_answers a
                             where a.sitting = s.id and a.pupil = student), '{}'::jsonb),
        'teacher', coalesce((select jsonb_object_agg(m.part, m.mark) from public.assessment_marks m
                             where m.sitting = s.id and m.pupil = student and m.mark is not null), '{}'::jsonb))
      order by s.opened_at desc)
    from public.assessment_takers t
    join public.assessment_sittings s on s.id = t.sitting
    where t.pupil = student and s.school_id = public.my_school()), '[]'::jsonb);
end;
$$;

revoke all on function public.assessment_report(bigint), public.assessment_school_sittings(), public.teacher_assessment_results(uuid) from public, anon;
grant execute on function public.assessment_report(bigint), public.assessment_school_sittings(), public.teacher_assessment_results(uuid) to authenticated;

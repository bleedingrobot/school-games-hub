-- Progress marker report (shared/report/, src/markers/): a teacher sees, for a pupil, what the maths ladder
-- answers say about each NZC progress marker. James's choices (29 Nov 2026): every teacher at the pupil's school can
-- read it, a view by a teacher who doesn't teach the pupil is logged, and no pupil or parent can see it. Nothing new is
-- stored about a pupil: the report is worked out from the maths records the games and Training already keep.

-- ---------------------------------------------------------------------------
-- 1. The admin log may say 'report'
-- ---------------------------------------------------------------------------
alter table public.admin_log drop constraint admin_log_action_check;
alter table public.admin_log add constraint admin_log_action_check
  check (action in ('classes', 'archive', 'leavers', 'points', 'fame', 'dragon', 'school_defaults', 'report'));

-- ---------------------------------------------------------------------------
-- 2. The pupils a teacher may pick: everyone at their own school
-- ---------------------------------------------------------------------------
create function public.teacher_school_pupils()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if public.my_school() is null then return '[]'::jsonb; end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
        'year', public.year_level_of(p.id),
        'classes', (select coalesce(jsonb_agg(c.name order by c.name), '[]')
                    from public.class_members m join public.classes c on c.id = m.class_id
                    where m.student_id = p.id and not c.archived))
      order by split_part(u.email, '@', 1), p.display_name), '[]')
    from public.profiles p
    left join auth.users u on u.id = p.id
    where p.role = 'student' and p.school_id = public.my_school()
  );
end;
$$;
revoke all on function public.teacher_school_pupils() from public, anon;
grant execute on function public.teacher_school_pupils() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. The report's numbers: each pupil's maths records, one row per fact
-- ---------------------------------------------------------------------------
-- Each fact is [key, times answered, times right, box, last day (NZ)]. Game records (gem_keep_facts) and Training answers
-- (times tables and division only) are added together. A Training fact counts as box 2 when its two newest answers were
-- both right, which is what two right answers in a row give a fact in the games.
create function public.teacher_marker_report(students uuid[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if students is null or cardinality(students) = 0 then return '[]'::jsonb; end if;
  if cardinality(students) > 40 then
    raise exception 'Ask for 40 pupils or fewer at a time.' using errcode = '22023';
  end if;
  if public.my_school() is null or exists (
    select 1 from unnest(students) s(id)
    left join public.profiles p on p.id = s.id
    where p.id is null or p.role <> 'student' or p.school_id is distinct from public.my_school()
  ) then
    raise exception 'That pupil isn''t at your school.' using errcode = '42501';
  end if;

  -- The school can see who looked at a pupil they don't teach.
  insert into public.admin_log (school_id, actor, action, detail)
  select public.my_school(), auth.uid(), 'report', jsonb_build_object('student', s.id)
  from (select distinct id from unnest(students) x(id)) s
  where not public.can_manage_student(s.id);

  return (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
        'year', public.year_level_of(p.id),
        'yearBy', (select y.set_by from public.pupil_years y where y.student_id = p.id),
        'classes', (select coalesce(jsonb_agg(c.name order by c.name), '[]')
                    from public.class_members m join public.classes c on c.id = m.class_id
                    where m.student_id = p.id and not c.archived),
        'facts', (
          select coalesce(jsonb_agg(jsonb_build_array(f.key, f.attempts, f.correct, f.box, f.last) order by f.key), '[]')
          from (
            select a.key, sum(a.attempts)::int as attempts, sum(a.correct)::int as correct, max(a.box)::int as box,
                   (max(a.last) at time zone 'Pacific/Auckland')::date as last
            from (
              select g.fact_key as key, g.attempts, g.correct, g.box, g.last_seen as last
              from public.gem_keep_facts g
              where g.player = p.id and g.attempts > 0
              union all
              select t.fact_key, count(*)::int, (count(*) filter (where t.correct))::int,
                     case when count(*) filter (where t.recent <= 2) = 2 and bool_and(t.correct) filter (where t.recent <= 2) then 2 else 0 end,
                     max(t.answered_at)
              from (
                select ta.fact_key, ta.correct, ta.answered_at,
                       row_number() over (partition by ta.fact_key order by ta.answered_at desc, ta.id desc) as recent
                from public.training_answers ta
                where ta.player = p.id and (ta.fact_key like 'mul:%' or ta.fact_key like 'div:%')
              ) t
              group by t.fact_key
            ) a
            group by a.key
          ) f))
      order by split_part(u.email, '@', 1), p.display_name), '[]')
    from public.profiles p
    left join auth.users u on u.id = p.id
    where p.id = any (students)
  );
end;
$$;
revoke all on function public.teacher_marker_report(uuid[]) from public, anon;
grant execute on function public.teacher_marker_report(uuid[]) to authenticated;

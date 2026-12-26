-- Progress marker report: reading and writing too (docs/plans/literacy-markers/PLAN.md; James, 27 Dec 2026: "Build it with spelling
-- tests"). teacher_marker_report() also gives each pupil's literacy ladder records and a count of their weekly spelling tests, under the
-- same rules and with the same single line in the school's log. The maths part is copied unchanged from
-- 20261223130329_marker_report_once.sql. Nothing stored is changed.

create or replace function public.teacher_marker_report(students uuid[])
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
            select a.key, (array_agg(a.attempts order by a.attempts desc, a.correct desc))[1] as attempts,
                   (array_agg(a.correct order by a.attempts desc, a.correct desc))[1] as correct, max(a.box)::int as box,
                   (max(a.last) at time zone 'Pacific/Auckland')::date as last
            from (
              select g.fact_key as key, sum(g.attempts)::int as attempts, sum(g.correct)::int as correct, max(g.box)::int as box,
                     max(g.last_seen) as last
              from public.gem_keep_facts g
              where g.player = p.id and g.attempts > 0
              group by g.fact_key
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
          ) f),
        'literacy', (
          select coalesce(jsonb_agg(jsonb_build_array(l.fact_key, l.attempts, l.correct, l.box, (l.last_seen at time zone 'Pacific/Auckland')::date)
                                    order by l.fact_key), '[]')
          from public.literacy_facts l where l.player = p.id and l.attempts > 0),
        -- Finished weekly tests (never a first try or a second go), with a teacher's change of mark.
        'spelling', (
          select case when count(*) > 0 then jsonb_build_object(
              'tests', count(*), 'words', sum(jsonb_array_length(g.words)),
              'right', sum((select count(*) from public.spelling_answers a where a.go = g.id and coalesce(a.teacher_right, a.is_right))),
              'last', (max(g.finished_at) at time zone 'Pacific/Auckland')::date) end
          from public.spelling_goes g where g.student = p.id and g.kind = 'test' and not g.again and g.finished_at is not null))
      order by split_part(u.email, '@', 1), p.display_name), '[]')
    from public.profiles p
    left join auth.users u on u.id = p.id
    where p.id = any (students)
  );
end;
$$;
revoke all on function public.teacher_marker_report(uuid[]) from public, anon;
grant execute on function public.teacher_marker_report(uuid[]) to authenticated;

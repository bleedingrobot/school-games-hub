-- Century Club on the teacher's Progress tab: for each pupil of a class, this school week (Monday to Friday, New Zealand dates)
-- the answers counted each day and whether the 100 was reached. { pupil id: { days: [answered x5], done: [bool x5] } }.
-- A pupil with no Century Club row this week gets zeros and false.
create function public.teacher_century_week(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  monday date := public.century_today() - (extract(isodow from public.century_today())::int - 1);
begin
  if not public.is_teacher() or target_class is null or not public.teaches_class(target_class, true) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(m.student_id::text, jsonb_build_object(
      'days', (select jsonb_agg(coalesce(x.answered, 0) order by g.n)
               from generate_series(0, 4) g(n)
               left join public.century_days x on x.player = m.student_id and x.day = monday + g.n),
      'done', (select jsonb_agg(coalesce(x.done_at is not null, false) order by g.n)
               from generate_series(0, 4) g(n)
               left join public.century_days x on x.player = m.student_id and x.day = monday + g.n)))
    from public.class_members m
    where m.class_id = target_class), '{}'::jsonb);
end;
$$;

revoke execute on function public.teacher_century_week(uuid) from public, anon, authenticated;
grant execute on function public.teacher_century_week(uuid) to authenticated;

-- Reports that told teachers the wrong thing (second review, 23 Dec 2026). Nothing is deleted or dropped.
--
-- 1. teacher_students(): "last played" only read the game tables from October (and the hub games' own hooks), so a pupil
--    who only did Training, or only answered maths questions, or played a newer game, showed "Not yet" or a date days old.
--    Admin > Students listed 58 pupils as "Not played for 30 days" who had played. It now also takes the newest scored game,
--    Training answer and logged maths question. Same signature, checks and rows; only the greatest(...) has three more lines.
--    teacher_students(uuid), teacher_class_overview and admin_students read it, so Students, Today and Admin are right together.
--    ("+ interval '0'" keeps the planner on the per-player index: a plain max() walked scored_games by date, 440 ms for the
--    school against 11 ms.)
-- 2. admin_overview(): "Students active this week" counted only pupils who answered a maths question in a game. It now counts
--    any pupil with a scored game, a Training answer or a maths question in the 7 days. Everything else is as it was.
-- 3. teacher_training_answered(class, days): how many Training answers each pupil gave, for the parent report's
--    "I answered N questions" (it left Training out: 9,219 answers in one class).
-- 4. teacher_class_hardest(class): the page's own rule on the whole class's shared maths record, every kind of question,
--    last 4 weeks: 3 or more pupils and under 75% right, the most wrong answers first.

create or replace function public.teacher_students()
returns TABLE(id uuid, display_name text, real_name text, avatar jsonb, role text, hidden boolean, bot_games integer, friend_games integer, points integer, last_played timestamp with time zone, joined timestamp with time zone)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  return query
  select p.id, p.display_name, split_part(u.email, '@', 1)::text, p.avatar, p.role, p.hidden,
         (select count(*)::integer from public.bot_games b where b.player = p.id)
         + (select count(*)::integer from public.gem_keep_runs r where r.player = p.id)
         + (select count(*)::integer from public.bond_match_games bg where bg.player = p.id),
         (select count(*)::integer from public.mp_games m
          where m.status = 'finished' and p.id in (m.first_player, m.second_player))
         + (select count(*)::integer from public.space_games s
          where s.status = 'finished' and p.id in (s.seat1, s.seat2, s.seat3, s.seat4))
         + (select count(*)::integer from public.card_games c
          where c.status = 'finished' and p.id in (c.seat1, c.seat2, c.seat3, c.seat4))
         + (select count(*)::integer from public.power_games pg
          where pg.status = 'finished' and p.id in (pg.seat1, pg.seat2)),
         public.points_total(p.id),
         greatest(
           (select max(b.finished_at) from public.bot_games b where b.player = p.id),
           (select max(m.finished_at) from public.mp_games m
            where m.status = 'finished' and p.id in (m.first_player, m.second_player)),
           (select max(s.finished_at) from public.space_games s
            where s.status = 'finished' and p.id in (s.seat1, s.seat2, s.seat3, s.seat4)),
           (select max(c.finished_at) from public.card_games c
            where c.status = 'finished' and p.id in (c.seat1, c.seat2, c.seat3, c.seat4)),
           (select max(pg.finished_at) from public.power_games pg
            where pg.status = 'finished' and p.id in (pg.seat1, pg.seat2)),
           (select max(r.finished_at) from public.gem_keep_runs r where r.player = p.id),
           (select max(bg.finished_at) from public.bond_match_games bg where bg.player = p.id),
           (select m.saved_at from public.monster_saves m where m.player = p.id),
           (select l.saved_at from public.lord_heroes l where l.player = p.id),
           (select c.updated_at from public.clans c where c.player = p.id),
           public.hub_games_last_played(p.id),
           (select max(sg.finished_at + interval '0') from public.scored_games sg where sg.player = p.id),
           (select max(ta.created_at) from public.training_answers ta where ta.player = p.id),
           (select max(ql.at) from public.question_log ql where ql.player = p.id)),
         p.created_at
  from public.profiles p
  left join auth.users u on u.id = p.id
  where p.id in (select public.my_students())
     or (p.role = 'teacher' and p.school_id = public.my_school())
  order by p.role desc, split_part(u.email, '@', 1), p.display_name;
end;
$$;


create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
begin
  perform public.require_school_admin();
  school := public.my_school();
  return (
    with week as (
      select count(distinct q.player)::integer as active, count(*)::integer as shown,
             (count(*) filter (where q.skipped))::integer as skipped
      from public.question_log q
      join public.profiles p on p.id = q.player
      where p.school_id = school and p.role = 'student' and q.at > now() - interval '7 days'
    )
    select jsonb_build_object(
      'counts', jsonb_build_object(
        'classes', (select count(*)::integer from public.classes c where c.school_id = school and not c.archived),
        'students', (select count(*)::integer from public.profiles p where p.school_id = school and p.role = 'student'),
        'teachers', (select count(*)::integer from public.profiles p where p.school_id = school and p.role = 'teacher'),
        'admins', (select count(*)::integer from public.profiles p
                   where p.school_id = school and p.role = 'teacher' and p.school_admin),
        'activeWeek', (select count(*)::integer from public.profiles p
                       where p.school_id = school and p.role = 'student'
                         and (exists (select 1 from public.question_log q where q.player = p.id and q.at > now() - interval '7 days')
                           or exists (select 1 from public.training_answers ta where ta.player = p.id and ta.created_at > now() - interval '7 days')
                           or exists (select 1 from public.scored_games sg where sg.player = p.id and sg.finished_at > now() - interval '7 days'))),
        'shownWeek', w.shown,
        'skippedWeek', w.skipped),
      'noClass', (select count(*)::integer from public.profiles p
                  where p.school_id = school and p.role = 'student'
                    and not exists (select 1 from public.class_members m join public.classes c on c.id = m.class_id
                                    where m.student_id = p.id and not c.archived)),
      'classesNoTeacher', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name), '[]')
                           from public.classes c
                           where c.school_id = school and not c.archived
                             and not exists (select 1 from public.class_teachers t where t.class_id = c.id)),
      'oldWarp', (select count(*)::integer from public.warp_requests r join public.classes c on c.id = r.class_id
                  where c.school_id = school and r.status = 'pending' and r.created_at < now() - interval '1 day'))
    from week w
  );
end;
$$;


-- 3. Training answers by pupil, for the parent report.
create function public.teacher_training_answered(target_class uuid, days integer default 28)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null then
    raise exception 'Choose a class first.' using errcode = '22023';
  end if;
  if days is null or days < 1 or days > 60 then
    raise exception 'Choose between 1 and 60 days.' using errcode = '22023';
  end if;
  if not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object('id', t.player, 'answered', t.answered)), '[]')
    from (
      select a.player, count(*)::integer as answered
      from public.training_answers a
      where a.player in (select m.student_id from public.class_members m where m.class_id = target_class)
        and a.created_at > now() - make_interval(days => days)
      group by a.player) t
  );
end;
$$;

-- 4. The class's hardest questions, from the one maths record every ladder question in any game goes into.
create function public.teacher_class_hardest(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null then
    raise exception 'Choose a class first.' using errcode = '22023';
  end if;
  if not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_agg(jsonb_build_object('pack', h.pack, 'key', h.fact_key, 'students', h.students,
        'attempts', h.attempts, 'correct', h.correct) order by h.attempts - h.correct desc, h.pack, h.fact_key), '[]')
    from (
      select f.pack, f.fact_key, count(*)::integer as students, sum(f.attempts)::integer as attempts, sum(f.correct)::integer as correct
      from public.gem_keep_facts f
      where f.player in (select m.student_id from public.class_members m where m.class_id = target_class)
        and f.last_seen > now() - interval '28 days'
        and f.attempts > 0
      group by f.pack, f.fact_key
      having count(*) >= 3 and sum(f.correct) * 4 < sum(f.attempts) * 3
      order by sum(f.attempts) - sum(f.correct) desc, f.pack, f.fact_key
      limit 40) h
  );
end;
$$;

revoke execute on function public.teacher_training_answered(uuid, integer), public.teacher_class_hardest(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_training_answered(uuid, integer), public.teacher_class_hardest(uuid)
to authenticated;

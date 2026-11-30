-- "Excused from Training" (James, 30 Nov 2026: "I need a group of kids who don't have to do training ... add a way for teachers
-- to exclude kids from having to train"). A teacher ticks it for one pupil on the Students tab. For that pupil the class's
-- "Training before games" lock never applies: my_training_lock() says 'on' false, so the games open straight away. The pupil
-- can still open Training themselves. Nothing else changes (Training's answers, the facts check and the ladder are as before).

create table public.training_excused (
  student_id uuid primary key references public.profiles (id) on delete cascade,
  set_by_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.training_excused enable row level security;
revoke all on public.training_excused from anon, authenticated;

-- As before, plus: an excused pupil is never locked.
create or replace function public.my_training_lock()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'on', coalesce((select s.training_first from public.settings_of(auth.uid()) s), false) and not public.is_teacher()
          and not exists (select 1 from public.training_excused x where x.student_id = auth.uid()),
    'lastFinishedAt', (select (extract(epoch from max(t.finished_at)) * 1000)::bigint
                       from public.training_sessions t where t.player = auth.uid()))
  where public.is_school_user()
$$;

-- The pupils of a class who are excused, for the Students tab: a list of ids.
create function public.teacher_training_excused(target_class uuid)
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
    select jsonb_agg(m.student_id)
    from public.class_members m join public.training_excused x on x.student_id = m.student_id
    where m.class_id = target_class), '[]'::jsonb);
end;
$$;

create function public.teacher_set_training_excused(student uuid, excused boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.is_teacher() or student is null or not public.can_manage_student(student)
     or not exists (select 1 from public.profiles p where p.id = student and p.role = 'student') then
    raise exception 'That isn''t one of your students.' using errcode = '42501';
  end if;
  if excused then
    insert into public.training_excused (student_id, set_by_id) values (student, auth.uid())
    on conflict (student_id) do nothing;
  else
    delete from public.training_excused where student_id = student;
  end if;
end;
$$;

revoke execute on function public.teacher_training_excused(uuid), public.teacher_set_training_excused(uuid, boolean) from public, anon, authenticated;
grant execute on function public.teacher_training_excused(uuid), public.teacher_set_training_excused(uuid, boolean) to authenticated;
-- my_training_lock keeps the grants it had: create or replace doesn't change them.

-- Students choosing their own literacy focus, as they do for maths, and four weeks of literacy answers for the parents' report
-- (docs/plans/literacy-in-hub/PLAN.md "The last gaps"). Nothing is dropped or deleted, and maths reads the same as before.
--   1. student_literacy_focus: a student's own pick, kept underneath a teacher's focus (student_maths_focus is the maths one).
--      The class's switch "Students can choose their own focus" is for both subjects.
--   2. literacy_focus_of() falls back to that pick, so the games, the teacher's screens and the home page all follow it.
--   3. teacher_class_literacy() also says how many literacy questions each student answered in the last 28 days ("month").

-- 1.
create table public.student_literacy_focus (
  student_id uuid primary key references public.profiles (id) on delete cascade,
  skills text[] not null check (
    cardinality(skills) between 1 and 12 and array_to_string(skills, ',') ~ '^lit-[a-z0-9-]{1,36}(,lit-[a-z0-9-]{1,36}){0,11}$'),
  only_these boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.student_literacy_focus enable row level security;
-- No policy and no grant: only the functions below touch it.
revoke all on public.student_literacy_focus from public, anon, authenticated;

-- 2.
create function public.may_choose_focus(player uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select coalesce((select s.students_choose_focus from public.settings_of(may_choose_focus.player) s), true) $$;

create or replace function public.literacy_focus_of(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select jsonb_build_object('source', 'teacher-' || f.scope, 'skills', to_jsonb(f.skills), 'onlyThese', f.only_these,
                               'endsAt', least(f.ends_at, coalesce(f.ended_at, f.ends_at)))
     from public.running_focus(literacy_focus_of.player, true) f where f.id is not null),
    (select jsonb_build_object('source', 'student', 'skills', to_jsonb(o.skills), 'onlyThese', o.only_these, 'endsAt', null)
     from public.student_literacy_focus o
     where o.student_id = literacy_focus_of.player and public.may_choose_focus(literacy_focus_of.player)))
$$;

-- "own" is the student's pick, also while a teacher's focus is running over it.
create or replace function public.my_literacy_ladder()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.literacy_open_to(auth.uid())
    then jsonb_build_object(
      'facts', public.literacy_facts_of(auth.uid()),
      'focus', public.literacy_focus_of(auth.uid()),
      'canChoose', public.may_choose_focus(auth.uid()),
      'own', (select jsonb_build_object('skills', to_jsonb(o.skills), 'onlyThese', o.only_these)
              from public.student_literacy_focus o where o.student_id = auth.uid())) end
$$;

-- Saves my pick (kept underneath a teacher's focus), or with no skills goes back to auto.
create function public.set_my_literacy_focus(skills text[], only_these boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  clean text[];
begin
  if not public.literacy_open_to(auth.uid()) then
    raise exception 'Literacy isn''t open to your class yet.' using errcode = '42501';
  end if;
  if coalesce(cardinality(skills), 0) = 0 then
    delete from public.student_literacy_focus where student_id = auth.uid();
    return public.my_literacy_ladder();
  end if;
  if not public.may_choose_focus(auth.uid()) then
    raise exception 'Your teacher has turned off choosing your own focus.' using errcode = '42501';
  end if;
  clean := public.clean_focus_skills(skills);
  insert into public.student_literacy_focus as o (student_id, skills, only_these)
  values (auth.uid(), clean, coalesce(only_these, false))
  on conflict (student_id) do update set skills = excluded.skills, only_these = excluded.only_these, updated_at = now();
  return public.my_literacy_ladder();
end;
$$;

revoke execute on function public.may_choose_focus(uuid), public.set_my_literacy_focus(text[], boolean) from public, anon, authenticated;
grant execute on function public.set_my_literacy_focus(text[], boolean) to authenticated;

-- 3. maths_days keeps 28 days.
do $edit$
declare
  def text := pg_get_functiondef('public.teacher_class_literacy(uuid)'::regprocedure);
  before text := $q$'week', (select coalesce($q$;
begin
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'teacher_class_literacy() has changed; nothing was changed';
  end if;
  execute replace(def, before, $q$'month', (select coalesce(sum(d.answers), 0)::integer from public.maths_days d
                    where d.player = p.id and d.day > first_day - 22 and d.fact_key like 'lit:%'),
          $q$ || before);
end;
$edit$;

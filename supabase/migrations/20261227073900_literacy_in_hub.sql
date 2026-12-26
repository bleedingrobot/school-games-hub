-- Literacy inside the pages maths already has (docs/plans/literacy-in-hub/PLAN.md; James, 27 Dec 2026: "fully integrated as much as
-- possible"). Nothing is dropped or deleted. Each student's literacy records stay apart from their maths ones, and what maths
-- reads is the same as before.
--   1. literacy_classes: may this class's students use literacy? Off for every class until a school admin turns it on.
--      literacy_open_to() now says yes to teachers and to students of a class that is on.
--   2. Counting, from today on (earlier answers can't be counted): literacy answers join the school's running total
--      (answer_totals, source 'literacy') and maths_days (keys "lit:..."), and literacy_secured keeps when a question type became secure.
--   3. A teacher's focus can name literacy skills: ids "lit-<skill>" in the same maths_focuses, set, extended, ended and counted by
--      the same functions. A focus is all maths or all literacy, and each subject only follows its own.
--   4. teacher_class_literacy(): a class's literacy records, this week's answers, and the switch.
--   5. my_home_page() says whether literacy is open to me.

-- ---------------------------------------------------------------------------
-- 1. Which classes have literacy
-- ---------------------------------------------------------------------------
create table public.literacy_classes (
  class_id uuid primary key references public.classes (id) on delete cascade,
  open boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.literacy_classes enable row level security;
-- No policy and no grant: only the functions below touch it.
revoke all on public.literacy_classes from public, anon, authenticated;

create or replace function public.literacy_open_to(player uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = literacy_open_to.player and p.role = 'teacher')
      or exists (select 1 from public.literacy_classes c where c.class_id = public.current_class_of(literacy_open_to.player) and c.open)
$$;

create function public.my_literacy_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$ select public.literacy_open_to(auth.uid()) $$;

create function public.literacy_open_class(target_class uuid, now_open boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null or not public.is_school_admin() or not public.teaches_class(target_class, true) then
    raise exception 'Only a school admin can open literacy to a class.' using errcode = '42501';
  end if;
  insert into public.literacy_classes as c (class_id, open) values (target_class, coalesce(now_open, false))
  on conflict (class_id) do update set open = excluded.open, updated_at = now();
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Counting
-- ---------------------------------------------------------------------------
create table public.literacy_secured (
  player uuid not null references public.profiles (id) on delete cascade,
  fact_key text not null,
  at timestamptz not null default now(),
  primary key (player, fact_key)
);
alter table public.literacy_secured enable row level security;
revoke all on public.literacy_secured from public, anon, authenticated;

create function public.literacy_facts_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := new.attempts;
  r integer := new.correct;
  was integer := 0;
begin
  if tg_op = 'UPDATE' then
    n := n - old.attempts;
    r := r - old.correct;
    was := old.box;
  end if;
  if new.box >= 2 and was < 2 then
    insert into public.literacy_secured (player, fact_key) values (new.player, new.fact_key)
    on conflict (player, fact_key) do update set at = now();
  end if;
  if n <= 0 then
    return null;
  end if;
  r := least(greatest(r, 0), n);
  perform public.answer_totals_add(new.player, 'literacy', n, r);
  insert into public.maths_days as d (player, day, fact_key, answers, correct, ms)
  values (new.player, (coalesce(new.last_seen, now()) at time zone 'Pacific/Auckland')::date, new.fact_key, n, r, 0)
  on conflict (player, day, fact_key) do update set answers = d.answers + excluded.answers, correct = d.correct + excluded.correct;
  return null;
end;
$$;
revoke execute on function public.literacy_facts_count() from public, anon, authenticated;
create trigger literacy_facts_count after insert or update of attempts, box on public.literacy_facts
for each row execute function public.literacy_facts_count();

-- ---------------------------------------------------------------------------
-- 3. A focus on literacy skills
-- ---------------------------------------------------------------------------
-- All maths or all literacy.
alter table public.maths_focuses add constraint maths_focuses_one_subject check (
  array_to_string(skills, ',') !~ '(^|,)lit-' or array_to_string(skills, ',') ~ '^lit-[a-z0-9-]+(,lit-[a-z0-9-]+)*$');
-- A student's own maths pick is only ever maths.
alter table public.student_maths_focus add constraint student_maths_focus_maths check (array_to_string(skills, ',') !~ '(^|,)lit-');

do $edit$
declare
  def text;
  before text;
begin
  -- What maths follows: never a literacy focus.
  def := pg_get_functiondef('public.maths_focus_of(uuid)'::regprocedure);
  before := $q$where f.class_id = cls$q$;
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'maths_focus_of() has changed; nothing was changed';
  end if;
  execute replace(def, before, before || $q$ and f.skills[1] not like 'lit-%'$q$);

  -- "Who needs maths help" and This week in maths: maths answers only.
  def := pg_get_functiondef('public.teacher_maths_week(uuid)'::regprocedure);
  before := $q$and d.day >= first_day$q$;
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'teacher_maths_week() has changed; nothing was changed';
  end if;
  execute replace(def, before, before || $q$ and d.fact_key not like 'lit:%'$q$);

  def := pg_get_functiondef('public.my_home_page()'::regprocedure);
  before := $q$'seasonNote', public.my_season_note(),$q$;
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'my_home_page() has changed; nothing was changed';
  end if;
  execute replace(def, before, $q$'literacy', public.my_literacy_open(), $q$ || before);
end;
$edit$;

-- The teacher's literacy focus running for a player, or null: the same rules as maths_focus_of().
create function public.literacy_focus_of(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('source', 'teacher-' || f.scope, 'skills', to_jsonb(f.skills), 'onlyThese', f.only_these,
                            'endsAt', least(f.ends_at, coalesce(f.ended_at, f.ends_at)))
  from public.maths_focuses f
  where f.class_id = public.current_class_of(literacy_focus_of.player) and f.skills[1] like 'lit-%'
    and f.starts_at <= now() and least(f.ends_at, coalesce(f.ended_at, 'infinity')) > now()
    and (f.scope = 'class'
         or (f.scope = 'student' and f.student_id = literacy_focus_of.player)
         or (f.scope = 'group' and exists (
               select 1 from public.class_group_members gm where gm.group_id = f.group_id and gm.student_id = literacy_focus_of.player)))
  order by case f.scope when 'student' then 1 when 'group' then 2 else 3 end, f.starts_at desc, f.id
  limit 1
$$;

create or replace function public.subject_context(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.literacy_on(player)
    then jsonb_build_object('subject', 'literacy', 'facts', public.literacy_facts_of(player), 'focus', public.literacy_focus_of(player))
    else public.space_maths_context(player) end
$$;

-- My literacy ladder and any focus on it, for the home page and the ladder pop-ups.
create function public.my_literacy_ladder()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.literacy_open_to(auth.uid())
    then jsonb_build_object('facts', public.literacy_facts_of(auth.uid()), 'focus', public.literacy_focus_of(auth.uid())) end
$$;

-- ---------------------------------------------------------------------------
-- 4. A teacher's class
-- ---------------------------------------------------------------------------
create function public.teacher_class_literacy(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  first_day date := (now() at time zone 'Pacific/Auckland')::date - 6;
begin
  perform public.require_teacher();
  -- The same rule as the maths Skill map.
  if target_class is null or not public.teaches_class(target_class, public.is_school_admin()) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'open', coalesce((select c.open from public.literacy_classes c where c.class_id = target_class), false),
    'mayOpen', public.is_school_admin(),
    'students', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', p.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
          'facts', public.literacy_facts_of(p.id),
          -- The question types that became secure in the last 7 days.
          'secured', (select coalesce(jsonb_agg(s.fact_key order by s.fact_key), '[]') from public.literacy_secured s
                      where s.player = p.id and s.at > now() - interval '7 days'),
          'week', (select coalesce(jsonb_agg(jsonb_build_array(x.fact_key, x.n, x.r) order by x.fact_key), '[]') from (
                     select d.fact_key, sum(d.answers)::integer as n, sum(d.correct)::integer as r
                     from public.maths_days d where d.player = p.id and d.day >= first_day and d.fact_key like 'lit:%'
                     group by d.fact_key) x))
        order by p.display_name), '[]')
      from public.class_members m
      join public.profiles p on p.id = m.student_id
      left join auth.users u on u.id = p.id
      where m.class_id = target_class));
end;
$$;

revoke execute on function public.my_literacy_open(), public.literacy_open_class(uuid, boolean), public.literacy_focus_of(uuid), public.my_literacy_ladder(),
  public.teacher_class_literacy(uuid) from public, anon, authenticated;
grant execute on function public.my_literacy_open(), public.literacy_open_class(uuid, boolean), public.my_literacy_ladder(), public.teacher_class_literacy(uuid) to authenticated;

-- Lesson videos (James, 24 Dec 2026 NZ: "Plan and complete a full integration" of Khan Academy videos;
-- docs/plans/khan-lessons/PLAN.md). The videos themselves are a list in the site (shared/maths/lessons.ts), one or two for
-- each ladder skill that has a good one. The database only keeps which video skill a teacher set for which pupil, and
-- whether the pupil has opened and watched it. Videos a pupil opens by themselves are not saved.
-- New table and functions only; nothing existing is changed.

create table public.lesson_videos (
  student uuid not null references public.profiles (id) on delete cascade,
  skill text not null check (skill ~ '^[a-z0-9-]{1,40}$'),
  class_id uuid not null references public.classes (id) on delete cascade,
  set_by uuid references public.profiles (id) on delete set null,
  set_at timestamptz not null default now(),
  opened_at timestamptz,
  watched_at timestamptz,
  primary key (student, skill)
);
create index lesson_videos_class on public.lesson_videos (class_id, set_at desc);
create index lesson_videos_set_by on public.lesson_videos (set_by);
alter table public.lesson_videos enable row level security;
revoke all on public.lesson_videos from anon, authenticated;

-- A teacher sets a skill's video for a class, a group or some students. Setting it again starts it afresh.
create function public.teacher_set_lesson_video(target_class uuid, scope text, targets uuid[], skill text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted uuid[];
  who uuid[];
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  if scope is null or scope not in ('class', 'group', 'student') then
    raise exception 'Pick the whole class, a group or some students.' using errcode = '22023';
  end if;
  if skill is null or skill !~ '^[a-z0-9-]{1,40}$' then
    raise exception 'Pick a skill with a video.' using errcode = '22023';
  end if;
  select coalesce(array_agg(distinct x), '{}') into wanted from unnest(coalesce(targets, '{}')) x where x is not null;
  if scope <> 'class' and cardinality(wanted) = 0 then
    raise exception 'Pick at least one student.' using errcode = '22023';
  end if;

  -- Only pupils in this class are ever counted, whatever ids were sent.
  select coalesce(array_agg(m.student_id), '{}') into who
  from public.class_members m
  where m.class_id = target_class
    and case scope
      when 'class' then true
      when 'student' then m.student_id = any (wanted)
      else exists (select 1 from public.class_group_members gm
                   where gm.class_id = target_class and gm.student_id = m.student_id and gm.group_id = any (wanted))
    end;
  if cardinality(who) = 0 then
    raise exception 'There is nobody there to set it for.' using errcode = '22023';
  end if;

  insert into public.lesson_videos as v (student, skill, class_id, set_by)
  select s, teacher_set_lesson_video.skill, target_class, auth.uid() from unnest(who) s
  on conflict on constraint lesson_videos_pkey do update
    set class_id = excluded.class_id, set_by = excluded.set_by, set_at = now(), opened_at = null, watched_at = null;
  return cardinality(who);
end;
$$;

-- The videos set for this class in the last 28 days, one row a pupil.
create function public.teacher_lesson_videos(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('student', v.student, 'name', p.display_name, 'skill', v.skill,
      'setAt', v.set_at, 'openedAt', v.opened_at, 'watchedAt', v.watched_at) order by v.set_at desc, p.display_name)
    from public.class_members m
    join public.lesson_videos v on v.student = m.student_id and v.class_id = m.class_id
    join public.profiles p on p.id = v.student
    where m.class_id = target_class and v.set_at > now() - interval '28 days'
  ), '[]'::jsonb);
end;
$$;

-- Take a set video back from everyone in the class it was set for.
create function public.teacher_take_back_lesson_video(target_class uuid, skill text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  gone integer;
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  delete from public.lesson_videos v
  where v.class_id = target_class and v.skill = teacher_take_back_lesson_video.skill;
  get diagnostics gone = row_count;
  return gone;
end;
$$;

-- My videos from my teacher that I haven't watched yet, newest first. After two weeks one stops showing.
create function public.my_lesson_videos()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(v.skill order by v.set_at desc), '[]'::jsonb)
  from public.lesson_videos v
  where v.student = auth.uid() and v.watched_at is null and v.set_at > now() - interval '14 days'
$$;

-- I opened (or finished) a video. Only marks one a teacher set for me; anything else is not saved.
create function public.lesson_video_seen(skill text, finished boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  update public.lesson_videos v
  set opened_at = coalesce(v.opened_at, now()),
      watched_at = case when finished then coalesce(v.watched_at, now()) else v.watched_at end
  where v.student = auth.uid() and v.skill = lesson_video_seen.skill
    and (v.opened_at is null or (finished and v.watched_at is null));
end;
$$;

revoke execute on function public.teacher_set_lesson_video(uuid, text, uuid[], text) from public, anon;
revoke execute on function public.teacher_lesson_videos(uuid) from public, anon;
revoke execute on function public.teacher_take_back_lesson_video(uuid, text) from public, anon;
revoke execute on function public.my_lesson_videos() from public, anon;
revoke execute on function public.lesson_video_seen(text, boolean) from public, anon;
grant execute on function public.teacher_set_lesson_video(uuid, text, uuid[], text) to authenticated;
grant execute on function public.teacher_lesson_videos(uuid) to authenticated;
grant execute on function public.teacher_take_back_lesson_video(uuid, text) to authenticated;
grant execute on function public.my_lesson_videos() to authenticated;
grant execute on function public.lesson_video_seen(text, boolean) to authenticated;

-- The pupil's set videos come with the home page's one answer (docs/SERVER-LOAD-PLAN.md): one more part, by exact edit of the
-- newest body (if the text is not found exactly once, nothing changes).
create or replace function pg_temp.edit_function(sig text, edits text[][])
returns void
language plpgsql
as $$
declare
  def text := pg_get_functiondef(sig::regprocedure);
  i integer;
begin
  for i in 1 .. array_length(edits, 1) loop
    if (length(def) - length(replace(def, edits[i][1], ''))) / length(edits[i][1]) <> 1 then
      raise exception '% edit % did not match exactly once; nothing was changed', sig, i;
    end if;
    def := replace(def, edits[i][1], edits[i][2]);
  end loop;
  execute def;
end;
$$;
select pg_temp.edit_function('public.my_home_page()', array[array[
  E'''seasonNote'', public.my_season_note(),',
  E'''lessonVideos'', public.my_lesson_videos(), ''seasonNote'', public.my_season_note(),'
]]);

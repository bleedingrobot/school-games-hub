-- Literacy groups beside maths groups (docs/plans/literacy-in-hub/PLAN.md "Groups"; James, 27 Dec 2026: "a way for teachers to create
-- literacy groups as well as maths groups"). The same tables, functions and codes: a group now says which subject it is for, and a
-- student is in at most one group of each subject. Every group made before today is a maths group, with its students, code and
-- focuses as they were. No rows are deleted.

alter table public.class_groups add column subject text not null default 'maths' check (subject in ('maths', 'literacy'));
alter table public.class_groups drop constraint class_groups_class_id_name_key;
alter table public.class_groups add constraint class_groups_name_once unique (class_id, subject, name);

-- The subject is repeated here (as class_id is) so the database itself keeps "one group a subject".
alter table public.class_group_members add column subject text not null default 'maths' check (subject in ('maths', 'literacy'));
alter table public.class_group_members drop constraint class_group_members_class_id_student_id_key;
alter table public.class_group_members add constraint class_group_members_one_a_subject unique (class_id, student_id, subject);

-- A group member must be in the group's class; the subject is always the group's own.
create or replace function public.check_group_member()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.class_groups g
    join public.class_members m on m.class_id = g.class_id
    where g.id = new.group_id and g.class_id = new.class_id and m.student_id = new.student_id
  ) then
    raise exception 'A group only holds students from its own class.' using errcode = '42501';
  end if;
  new.subject := (select g.subject from public.class_groups g where g.id = new.group_id);
  return new;
end;
$$;

-- Puts a student in a group, leaving the group of the same subject they were in. Internal: callers check who may.
create function public.put_in_group(student uuid, target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.class_groups;
begin
  select * into g from public.class_groups x where x.id = target;
  delete from public.class_group_members gm where gm.class_id = g.class_id and gm.student_id = student and gm.subject = g.subject;
  insert into public.class_group_members (group_id, class_id, student_id) values (g.id, g.class_id, student);
end;
$$;
revoke execute on function public.put_in_group(uuid, uuid) from public, anon, authenticated;

-- One function with a subject, not two with the same name (a page that is still open sends no subject: maths).
drop function public.teacher_create_group(uuid, text);
create function public.teacher_create_group(target uuid, group_name text, group_subject text default 'maths')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  made uuid;
begin
  perform public.require_teacher();
  if not public.teaches_class(target) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  if group_subject is null or group_subject not in ('maths', 'literacy') then
    raise exception 'A group is for maths or literacy.' using errcode = '22023';
  end if;
  if group_name is null or group_name !~ '^[A-Za-zĀāĒēĪīŌōŪū0-9][A-Za-zĀāĒēĪīŌōŪū0-9 .''-]{0,29}$' then
    raise exception 'Group names can use letters, numbers and spaces, up to 30 characters.' using errcode = '22023';
  end if;
  if exists (select 1 from public.class_groups g where g.class_id = target and g.subject = group_subject and g.name = group_name) then
    raise exception 'This class already has a % group with that name.', group_subject using errcode = '22023';
  end if;
  insert into public.class_groups (class_id, name, warp_code, subject) values (target, group_name, public.new_warp_code(), group_subject)
  returning id into made;
  return made;
end;
$$;
revoke execute on function public.teacher_create_group(uuid, text, text) from public, anon;
grant execute on function public.teacher_create_group(uuid, text, text) to authenticated;

create or replace function public.teacher_rename_group(target uuid, group_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  was public.class_groups;
begin
  perform public.require_teacher();
  select * into was from public.class_groups g where g.id = target;
  if was.id is null or not public.teaches_class(was.class_id) then
    raise exception 'That isn''t one of your groups.' using errcode = '42501';
  end if;
  if group_name is null or group_name !~ '^[A-Za-zĀāĒēĪīŌōŪū0-9][A-Za-zĀāĒēĪīŌōŪū0-9 .''-]{0,29}$' then
    raise exception 'Group names can use letters, numbers and spaces, up to 30 characters.' using errcode = '22023';
  end if;
  if exists (select 1 from public.class_groups g
             where g.class_id = was.class_id and g.subject = was.subject and g.name = group_name and g.id <> target) then
    raise exception 'This class already has a % group with that name.', was.subject using errcode = '22023';
  end if;
  update public.class_groups set name = group_name where id = target;
end;
$$;

create or replace function public.teacher_set_group_member(target uuid, student uuid, member boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  group_class uuid := (select g.class_id from public.class_groups g where g.id = target);
begin
  perform public.require_teacher_of(student);
  if group_class is null or not public.teaches_class(group_class) then
    raise exception 'That isn''t one of your groups.' using errcode = '42501';
  end if;
  if member then
    perform public.put_in_group(student, target);
  else
    delete from public.class_group_members gm where gm.group_id = target and gm.student_id = student;
  end if;
end;
$$;

-- A group's code swaps only the group of its own subject.
create or replace function public.warp_join_now(student uuid, target_class uuid, target_group uuid, how_joined text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- A student who has just joined somewhere is no longer waiting to join anywhere else.
  update public.warp_requests set status = 'cancelled' where student_id = student and status = 'pending';
  perform public.put_in_class(student, target_class, how_joined);
  if target_group is not null then
    perform public.put_in_group(student, target_group);
    perform public.log_class_event(target_class, student, 'joined-group', target_group);
  end if;
end;
$$;

-- A student sees their literacy group only once literacy is open to them.
create or replace function public.my_class()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'className', (select c.name from public.classes c where c.id = public.current_class_of(auth.uid())),
    'groupName', (select g.name from public.class_group_members gm join public.class_groups g on g.id = gm.group_id
                  where gm.student_id = auth.uid() and gm.class_id = public.current_class_of(auth.uid()) and gm.subject = 'maths'),
    'literacyGroupName', (select g.name from public.class_group_members gm join public.class_groups g on g.id = gm.group_id
                  where gm.student_id = auth.uid() and gm.class_id = public.current_class_of(auth.uid()) and gm.subject = 'literacy'
                    and public.literacy_open_to(auth.uid())),
    'waitingFor', (select coalesce(g.name, c.name) from public.warp_requests r
                   join public.classes c on c.id = r.class_id
                   left join public.class_groups g on g.id = r.group_id
                   where r.student_id = auth.uid() and r.status = 'pending' and r.created_at > now() - interval '7 days'
                     and not c.archived))
  where public.is_school_user()
$$;

-- "group" and "groupId" stay the maths group; the literacy one comes beside them, and each group says its subject.
create or replace function public.teacher_class_detail(target uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  perform public.require_teacher();
  if not public.teaches_class(target, public.is_school_admin()) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'id', c.id, 'name', c.name, 'schoolYear', c.school_year, 'yearLevel', c.year_level,
    'archived', c.archived, 'warpCode', c.warp_code, 'warpMode', c.warp_mode,
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1), 'avatar', p.avatar,
        'hidden', p.hidden, 'joinedAt', m.joined_at,
        'group', mg.name, 'groupId', mg.id, 'literacyGroup', lg.name, 'literacyGroupId', lg.id)
        order by p.display_name), '[]')
      from public.class_members m
      join public.profiles p on p.id = m.student_id
      left join auth.users u on u.id = p.id
      left join public.class_group_members mm on mm.student_id = p.id and mm.class_id = c.id and mm.subject = 'maths'
      left join public.class_groups mg on mg.id = mm.group_id
      left join public.class_group_members lm on lm.student_id = p.id and lm.class_id = c.id and lm.subject = 'literacy'
      left join public.class_groups lg on lg.id = lm.group_id
      where m.class_id = c.id),
    'groups', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'subject', g.subject, 'warpCode', g.warp_code, 'warpMode', g.warp_mode,
        'members', (select count(*) from public.class_group_members gm where gm.group_id = g.id)) order by g.name), '[]')
      from public.class_groups g where g.class_id = c.id),
    'teachers', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', t.teacher_id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1)) order by u.email), '[]')
      from public.class_teachers t
      join public.profiles p on p.id = t.teacher_id
      left join auth.users u on u.id = p.id
      where t.class_id = c.id)
  ) into result
  from public.classes c where c.id = target;
  return result;
end;
$$;

-- A new focus for a group is on that group's subject. Focuses already running are left alone.
do $edit$
declare
  def text := pg_get_functiondef('public.teacher_set_maths_focus(uuid, text, uuid[], text[], boolean, text, timestamptz)'::regprocedure);
  before text := $q$if not exists (select 1 from public.class_groups g where g.id = t and g.class_id = target_class) then$q$;
begin
  if (length(def) - length(replace(def, before, ''))) / length(before) <> 1 then
    raise exception 'teacher_set_maths_focus() has changed; nothing was changed';
  end if;
  execute replace(def, before, $q$if exists (select 1 from public.class_groups g where g.id = t and g.class_id = target_class
                 and (g.subject = 'literacy') <> (clean[1] like 'lit-%')) then
        raise exception 'Pick a maths group for a maths focus, or a literacy group for a literacy focus.' using errcode = '22023';
      end if;
      $q$ || before);
end;
$edit$;

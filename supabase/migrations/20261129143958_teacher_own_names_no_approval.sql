-- Teachers make up their own name straight away (James, 29 Nov 2026 NZ: "teachers should not need approval").
-- A teacher's typed name needs no Name Scroll and no Yes: ask_for_my_name() swaps it in now. Pupils are unchanged.
-- Teacher names already waiting for a Yes are put in now (or marked taken if someone has that name).
-- Teachers' names never run out (own_name_ends_track only times pupils).

create or replace function public.ask_for_my_name(typed text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  scroll uuid;
  tidy text;
begin
  perform public.require_school_user();
  if public.is_teacher() then
    tidy := public.own_name_check(typed, me);
    if exists (select 1 from public.profiles p where lower(p.display_name) = lower(tidy) and p.id <> me) then
      raise exception 'Someone already has that name. Try another.' using errcode = '23505';
    end if;
    if exists (select 1 from public.profiles p where p.id = me and p.display_name = tidy) then
      raise exception 'That''s your name already!' using errcode = '22023';
    end if;
    begin
      update public.profiles set display_name = tidy where id = me;
    exception when unique_violation then
      raise exception 'Someone already has that name. Try another.' using errcode = '23505';
    end;
    update public.name_requests set status = 'cancelled', answered_at = now() where player = me and status = 'pending';
    return tidy;
  end if;
  if exists (select 1 from public.name_requests r where r.player = me and r.status = 'pending') then
    raise exception 'Your teacher hasn''t answered your last name yet.' using errcode = '22023';
  end if;
  scroll := public.free_name_scroll(me);
  if scroll is null then
    raise exception 'You need a Name Scroll to make up your own name.' using errcode = '42501';
  end if;
  tidy := public.own_name_check(typed, me);
  -- Only names already in use count: a classmate's waiting name is never shown or hinted at.
  if exists (select 1 from public.profiles p where lower(p.display_name) = lower(tidy) and p.id <> me) then
    raise exception 'Someone already has that name. Try another.' using errcode = '23505';
  end if;
  if exists (select 1 from public.profiles p where p.id = me and p.display_name = tidy) then
    raise exception 'That''s your name already!' using errcode = '22023';
  end if;
  insert into public.name_requests (player, class_id, scroll_id, wanted)
  values (me, public.current_class_of(me), scroll, tidy);
  return tidy;
end;
$$;

-- Adds `teacher`: true for a teacher, whose typed names go in straight away.
create or replace function public.my_name_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  perform public.require_school_user();
  return jsonb_build_object(
    'scrolls', (select count(*)::integer from public.name_scrolls s where s.player = me and s.used_at is null
                and not exists (select 1 from public.name_requests r where r.scroll_id = s.id and r.status = 'pending')),
    'waiting', (select jsonb_build_object('name', r.wanted, 'askedAt', r.created_at) from public.name_requests r
                where r.player = me and r.status = 'pending'),
    'last', (select jsonb_build_object('name', r.wanted, 'status', r.status, 'at', r.answered_at) from public.name_requests r
             where r.player = me and r.status in ('approved', 'declined', 'taken') and r.answered_at > now() - interval '7 days'
             order by r.answered_at desc limit 1),
    'canPickToday', not public.picked_name_today(me) or exists (select 1 from public.profiles p where p.id = me and p.role = 'teacher'),
    'typed', exists (select 1 from public.profiles p where p.id = me and not public.is_made_up_name(p.display_name)),
    'typedUntil', (select e.ends_at from public.own_name_ends e where e.player = me),
    'teacher', exists (select 1 from public.profiles p where p.id = me and p.role = 'teacher'));
end;
$$;

-- Teacher names waiting now: put them in.
do $$
declare
  r record;
begin
  for r in
    select q.id, q.player, q.wanted, q.scroll_id from public.name_requests q
    join public.profiles p on p.id = q.player
    where q.status = 'pending' and p.role = 'teacher'
  loop
    if exists (select 1 from public.profiles p where lower(p.display_name) = lower(r.wanted) and p.id <> r.player) then
      update public.name_requests set status = 'taken', answered_at = now() where id = r.id;
    else
      update public.profiles set display_name = r.wanted where id = r.player;
      update public.name_scrolls set used_at = now() where id = r.scroll_id;
      update public.name_requests set status = 'approved', answered_by = r.player, answered_at = now() where id = r.id;
    end if;
  end loop;
end;
$$;

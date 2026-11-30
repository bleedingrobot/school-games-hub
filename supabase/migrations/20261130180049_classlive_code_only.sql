-- Class Live: a game a teacher opens "in the lobby" asks nobody to join (James, 30 Nov 2026 NZ). No "Join now?" pop-up
-- goes out, to other classes or to the teacher's own: every pupil goes to the hub's Lobby and types the code on the big
-- screen. The pop-up still goes to the class for a class game, and to the school for a game opened at a set time (those
-- have no big screen to show a code).
--
-- classlive_open_for() feeds only the pop-up (classlive_waiting, classlive_here); joining with the code goes through
-- classlive_code_room, which is unchanged.

create or replace function public.classlive_open_for(me uuid)
returns setof public.classlive_rooms
language sql
stable
security definer
set search_path = ''
as $$
  select r.* from public.classlive_rooms r
  where r.state in ('lobby', 'live') and r.opened_at > now() - interval '3 hours'
    and not (r.auto and r.state = 'lobby' and r.starts_at < now() - interval '30 seconds')
    and (
      (r.code is null and exists (select 1 from public.class_members m where m.class_id = r.class_id and m.student_id = me))
      or (r.auto and r.code is not null and exists (select 1 from public.profiles p where p.id = me and p.school_id = r.school_id))
    )
    and not exists (select 1 from public.classlive_players p where p.room = r.id and p.player = me)
$$;
revoke execute on function public.classlive_open_for(uuid) from public, anon, authenticated;

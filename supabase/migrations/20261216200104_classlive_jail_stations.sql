-- Real-life Four Corners, "Start with my class" (James, 16 Dec 2026 NZ; docs/JAIL-PLAN.md): the jail station iPads type
-- a code on the big screen instead of a pupil signing in, so the class gets no "Join now?" pop-up for such a game.
-- The room's view says so (view.game.stations = true, from jailPublic in shared/classlive/jailServer.ts).
-- Same as 20261130180049_classlive_code_only.sql with the one line marked "stations" added.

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
    and coalesce(r.view -> 'game' ->> 'stations', '') <> 'true' -- stations
    and (
      (r.code is null and exists (select 1 from public.class_members m where m.class_id = r.class_id and m.student_id = me))
      or (r.auto and r.code is not null and exists (select 1 from public.profiles p where p.id = me and p.school_id = r.school_id))
    )
    and not exists (select 1 from public.classlive_players p where p.room = r.id and p.player = me)
$$;
revoke execute on function public.classlive_open_for(uuid) from public, anon, authenticated;

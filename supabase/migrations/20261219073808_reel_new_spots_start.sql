-- Reel Bay: reel_start still only took the first five spots, so a trip to the River Mouth, the Shipwreck
-- or the Rock Pools failed with "The server is busy" (James, 19 Dec 2026 NZ). Same function, all eight spots.

-- Keeps a new trip and closes any other open one. False if the pupil has used this seed before.
create or replace function public.reel_start(
  player uuid, seed text, spot text, trip_time text, gentle boolean, maths boolean, first_trip boolean, stats jsonb, bites jsonb, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_typeof(bites) is distinct from 'array'
     or jsonb_typeof(stats) is distinct from 'object' or gentle is null or maths is null or first_trip is null
     or seed is null or length(seed) not between 4 and 64
     or spot is null or spot not in ('wharf', 'beach', 'rocks', 'harbour', 'deep', 'river', 'wreck', 'pools')
     or trip_time is null or trip_time not in ('morning', 'day', 'evening', 'night') then
    raise exception 'That trip is not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.reel_trips r where r.player = reel_start.player and r.seed = reel_start.seed) then
    return false;
  end if;
  update public.reel_trips r set open = false where r.player = reel_start.player and r.open;
  delete from public.reel_trips r
  where r.player = reel_start.player and not r.open and r.started_at < now() - interval '60 days';
  insert into public.reel_trips (player, seed, spot, time, gentle, maths, first_trip, stats, bites, questions)
  values (player, seed, spot, trip_time, gentle, maths, first_trip, stats, bites, questions);
  return true;
end;
$$;

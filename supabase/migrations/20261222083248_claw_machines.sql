-- Claw Machine: a month of prizes (docs/CLAW-PLAN.md, stage 3). James, 22 Dec 2026: "build way more things ... about a
-- month of play, rare ones that have a limited time then disappear ... ultra rare and legendary ones".
--
-- 1. Four machines (levels) of eight toys, plus eight weekly visitors: 40 prizes. The list, the stars and when each
--    can be won live in shared/claw/config.ts; the server function checks a catch (machine open, visitor still here)
--    and passes its stars, so claw_catch now takes them.
-- 2. New achievement measures read from the album (key lists below match shared/claw/config.ts: a test checks).
-- 3. Eight new achievements, the old album ones reworded, and a Legend Hunter trophy for all four legendaries.

drop function public.claw_catch(uuid, text);

create function public.claw_catch(player uuid, toy text, star_count integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.claw_saves;
begin
  perform public.gem_keep_check_player(player);
  if toy is null or toy !~ '^[a-z]{2,12}$' or star_count is null or star_count not between 1 and 12 then
    raise exception 'That toy is not in the machine.' using errcode = '22023';
  end if;
  update public.claw_saves s
  set pending = false, catches = s.catches + 1, stars = s.stars + star_count,
      album = s.album || jsonb_build_object(toy, coalesce((s.album ->> toy)::integer, 0) + 1),
      last_stars = star_count, doubled = false, updated_at = now()
  where s.player = claw_catch.player and s.pending
  returning s.* into r;
  if not found then
    return null;
  end if;
  return public.claw_tallies_json(r);
end;
$$;

-- How many different toys from a list are in an album.
create function public.claw_kinds_of(album jsonb, keys text[])
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer from unnest(keys) k where coalesce((album ->> k)::integer, 0) > 0
$$;

-- The everyday toys (commons, rares and ultras), the ultras, the rares, the legendaries and the visitors.
create function public.claw_keys(kind text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case kind
    when 'everyday' then array['kiwi', 'sheep', 'tui', 'penguin', 'pukeko', 'kea', 'tuatara',
                               'fish', 'crab', 'seal', 'octopus', 'turtle', 'dolphin', 'orca',
                               'egg', 'stego', 'tricera', 'ptero', 'longneck', 'raptor', 'trex',
                               'star', 'planet', 'alien', 'rocket', 'robot', 'bunny', 'ufo']
    when 'rare' then array['penguin', 'pukeko', 'kea', 'octopus', 'turtle', 'dolphin', 'ptero', 'longneck', 'raptor',
                           'rocket', 'robot', 'bunny']
    when 'ultra' then array['tuatara', 'orca', 'trex', 'ufo']
    when 'legendary' then array['kakapo', 'whale', 'dragon', 'unicorn']
    when 'visitor' then array['santa', 'partycat', 'icecream', 'surfdog', 'bear', 'frog', 'pig', 'snail']
  end
$$;

-- Catches of the toys in a list (every catch, not different ones).
create function public.claw_catches_of(album jsonb, keys text[])
returns integer
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(coalesce((album ->> k)::integer, 0)), 0)::integer from unnest(keys) k
$$;

create or replace function public.claw_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'claw_catches', t.catches,
    'claw_kinds', (select count(*) from jsonb_each(t.album) a where a.value::text::integer > 0),
    'claw_rare', public.claw_catches_of(t.album, public.claw_keys('rare') || public.claw_keys('ultra') || public.claw_keys('legendary')),
    'claw_golden', coalesce((t.album ->> 'kakapo')::integer, 0),
    'claw_ultra', public.claw_catches_of(t.album, public.claw_keys('ultra')),
    'claw_legend', public.claw_kinds_of(t.album, public.claw_keys('legendary')),
    'claw_visitors', public.claw_kinds_of(t.album, public.claw_keys('visitor')),
    'claw_machines', 1 + (case when public.claw_kinds_of(t.album, public.claw_keys('everyday')) >= 5 then 1 else 0 end)
                       + (case when public.claw_kinds_of(t.album, public.claw_keys('everyday')) >= 11 then 1 else 0 end)
                       + (case when public.claw_kinds_of(t.album, public.claw_keys('everyday')) >= 17 then 1 else 0 end),
    'claw_coins_maths_right', t.coins_right, 'claw_grip_maths_right', t.grip, 'claw_double_maths_right', t.dbl,
    'claw_visits', t.visits, 'claw_days', t.days)
    from public.claw_saves t where t.player = who),
    jsonb_build_object('claw_catches', 0, 'claw_kinds', 0, 'claw_rare', 0, 'claw_golden', 0, 'claw_ultra', 0,
                       'claw_legend', 0, 'claw_visitors', 0, 'claw_machines', 1, 'claw_coins_maths_right', 0,
                       'claw_grip_maths_right', 0, 'claw_double_maths_right', 0, 'claw_visits', 0, 'claw_days', 0))
$$;

insert into public.achievement_measures (measure)
values ('claw_ultra'), ('claw_legend'), ('claw_visitors'), ('claw_machines');

update public.achievement_types set how = 'Win a rare toy (or rarer) from any machine.' where id = 'claw-rare';
update public.achievement_types set name = 'Album Starter', how = 'Win 6 different toys.' where id = 'claw-album';

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('claw-ocean', 'claw', 'Into the Ocean', '🌊', 'claw_machines', 2, 11, 'Open the second claw machine, Ocean Friends.', 1),
  ('claw-ultra', 'claw', 'Ultra Rare!', '💖', 'claw_ultra', 1, 12, 'Win an ultra rare toy.', 2),
  ('claw-visitor', 'claw', 'Special Visitor', '🎟️', 'claw_visitors', 1, 13, 'Win a visitor before it leaves.', 1),
  ('claw-legend', 'claw', 'Legend!', '👑', 'claw_legend', 1, 14, 'Win a legendary toy.', 3),
  ('claw-machines', 'claw', 'Arcade Explorer', '🗺️', 'claw_machines', 4, 15, 'Open all four claw machines.', 3),
  ('claw-kinds20', 'claw', 'Big Album', '📚', 'claw_kinds', 20, 16, 'Win 20 different toys.', 3),
  ('claw-visitor4', 'claw', 'Visitor Collector', '🎪', 'claw_visitors', 4, 17, 'Win 4 different visitors.', 3),
  ('claw-catch200', 'claw', 'Claw Master', '🎖️', 'claw_catches', 200, 18, 'Win 200 toys.', 3);

-- ---------------------------------------------------------------------------
-- The Legend Hunter trophy: all four legendaries (gold kākāpō, moonlight whale, rainbow dragon, galaxy unicorn).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('claw-legend-hunter', 'claw', 'Legend Hunter', 'Win all four legendary toys in the Claw Machine.', 'trophy', 'once', null, 614);

create function public.claw_album_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.claw_kinds_of(new.album, public.claw_keys('legendary')) >= 4
     and (tg_op = 'INSERT' or public.claw_kinds_of(old.album, public.claw_keys('legendary')) < 4) then
    perform public.award_trophy(new.player, 'claw-legend-hunter', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Claw Machine album trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger album_trophies_when_saved
after insert or update of album on public.claw_saves
for each row
execute function public.claw_album_trophies();

revoke execute on function
  public.claw_catch(uuid, text, integer), public.claw_kinds_of(jsonb, text[]), public.claw_keys(text),
  public.claw_catches_of(jsonb, text[]), public.claw_counts(uuid), public.claw_album_trophies()
from public, anon, authenticated;
grant execute on function public.claw_catch(uuid, text, integer) to service_role;

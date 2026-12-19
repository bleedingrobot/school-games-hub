-- Snack Hole: hub achievements for the game's own Singularity and tiers (James, 20 Dec 2026: "is there no achievement
-- for hitting the singularity?"). The game keeps both numbers in its own save (hole.text, stats.prestiges and tier); the
-- save function copies them into two columns, and a change runs the hub's achievement check. These two numbers come
-- from the browser's save (like every Snack Hole progress number other than the maths tallies), so they are capped.

alter table public.snack_saves
  add column singularities integer not null default 0,
  add column tier integer not null default 0;

-- A whole number at `path` in the save's own JSON text, 0 if it is missing or not readable, at most 1000.
create function public.snack_hole_number(hole jsonb, path text[])
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v jsonb;
begin
  v := ((hole ->> 'text')::jsonb) #> path;
  if jsonb_typeof(v) is distinct from 'number' then
    return 0;
  end if;
  return greatest(0, least(1000, floor((v #>> '{}')::numeric)::integer));
exception when others then
  return 0;
end;
$$;

create or replace function public.snack_save(player uuid, version integer, hole jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  sing integer;
  tr integer;
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(hole) is distinct from 'object' or version is null or version < 0 or length(hole::text) > 100000 or jsonb_typeof(hole -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  sing := public.snack_hole_number(hole, array['stats', 'prestiges']);
  tr := public.snack_hole_number(hole, array['tier']);
  if version = 0 then
    insert into public.snack_saves (player, hole, singularities, tier) values (player, hole, sing, tr)
    on conflict on constraint snack_saves_pkey do nothing;
  else
    update public.snack_saves t
    set hole = snack_save.hole, version = t.version + 1, updated_at = now(), singularities = sing, tier = tr
    where t.player = snack_save.player and t.version = snack_save.version;
  end if;
  return found;
end;
$$;

-- The hub's counts gain the two numbers.
create or replace function public.snack_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'snack_overtime_maths_right', t.overtime, 'snack_bonus_maths_right', t.bonus, 'snack_shop_maths_right', t.shop,
    'snack_visits', t.visits, 'snack_days', t.days, 'snack_singularities', t.singularities, 'snack_tier', t.tier)
    from public.snack_saves t where t.player = who),
    jsonb_build_object('snack_overtime_maths_right', 0, 'snack_bonus_maths_right', 0, 'snack_shop_maths_right', 0,
                       'snack_visits', 0, 'snack_days', 0, 'snack_singularities', 0, 'snack_tier', 0))
$$;

-- The Goals list reads them with the other tallies.
create or replace function public.snack_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('hole', t.hole, 'version', t.version,
                                    'tallies', jsonb_build_object('overtime', t.overtime, 'bonus', t.bonus, 'shop', t.shop,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'singularities', t.singularities, 'tier', t.tier))
          from public.snack_saves t where t.player = snack_load.player);
end;
$$;

insert into public.achievement_measures (measure) values ('snack_singularities'), ('snack_tier');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('snack-singularity', 'snack', 'Singularity!', '🌌', 'snack_singularities', 1, 9, 'Collapse your run into a Singularity for Dark Matter.', 2),
  ('snack-tier5', 'snack', 'Star Eater', '☀️', 'snack_tier', 5, 10, 'Reach Singularity tier 5.', 3),
  ('snack-tier10', 'snack', 'End of Everything', '🕳️', 'snack_tier', 10, 11, 'Reach Singularity tier 10.', 3);

-- When either number goes up, the hub checks the achievements.
create function public.snack_save_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.singularities > coalesce(old.singularities, 0) or new.tier > coalesce(old.tier, 0) then
    perform public.game_progress_changed(new.player, 'snack');
  end if;
  return null;
exception when others then
  raise warning 'Snack Hole achievements failed (%)', sqlstate;
  return null;
end;
$$;

create trigger progress_when_saved
after update of singularities, tier on public.snack_saves
for each row
execute function public.snack_save_progress();

-- Saves already made: fill the columns (the trigger then gives the achievements already earned).
update public.snack_saves t
set singularities = public.snack_hole_number(t.hole, array['stats', 'prestiges']),
    tier = public.snack_hole_number(t.hole, array['tier']);

revoke execute on function public.snack_hole_number(jsonb, text[]), public.snack_save_progress() from public, anon, authenticated;

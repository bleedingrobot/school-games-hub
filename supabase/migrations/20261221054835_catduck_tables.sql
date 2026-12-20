-- CatDuck Pinball's six tables (James, 21 Dec 2026 NZ): five new tables beside the pond, ten score levels on each, up to
-- two levels a day on each table, and Endless mode once all ten are cleared (every lost ball asks a maths question).
--
-- 1. catduck_levels: one row a pupil and table: levels cleared (0-10), how many of them on last_day (NZ). Only the
--    `catduck` server function writes it, after checking the score reaches the level's target (shared/catduck/config.ts).
-- 2. catduck_saves.endless: Endless mode's maths checks answered right; catduck_claim takes the new 'endless' moment.
-- 3. Achievements: two a table (level 5, all 10) and two for Endless; a trophy for each new table's tenth level.
--
-- Pupils can't read or change any of it directly; the server function does everything.

create table public.catduck_levels (
  player uuid not null references public.profiles (id) on delete cascade,
  table_id text not null check (table_id in ('pond', 'candy', 'snow', 'jungle', 'space', 'pirate')),
  cleared integer not null default 0 check (cleared between 0 and 10),
  today integer not null default 0 check (today between 0 and 2),
  last_day date,
  updated_at timestamptz not null default now(),
  primary key (player, table_id)
);
alter table public.catduck_levels enable row level security;
revoke all on public.catduck_levels from anon, authenticated;

alter table public.catduck_saves add column endless integer not null default 0 check (endless >= 0);

-- Every table's levels: { pond: { cleared, today }, ... } (today counts only if the last level was cleared today, NZ).
create function public.catduck_levels(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  nz_today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  return coalesce((select jsonb_object_agg(l.table_id, jsonb_build_object('cleared', l.cleared,
                                           'today', case when l.last_day = nz_today then l.today else 0 end))
                   from public.catduck_levels l where l.player = catduck_levels.player), '{}'::jsonb);
end;
$$;

-- Keeps `level` cleared on a table if it is the next one and fewer than 2 were cleared there today (NZ).
-- { cleared, today } or null if refused.
create function public.catduck_clear_level(player uuid, table_id text, level integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  nz_today date := (now() at time zone 'Pacific/Auckland')::date;
  r record;
begin
  perform public.gem_keep_check_player(player);
  if table_id is null or table_id not in ('pond', 'candy', 'snow', 'jungle', 'space', 'pirate') or level is null or level not between 1 and 10 then
    raise exception 'That level is not right.' using errcode = '22023';
  end if;
  insert into public.catduck_levels as l (player, table_id) values (catduck_clear_level.player, catduck_clear_level.table_id)
  on conflict on constraint catduck_levels_pkey do nothing;
  update public.catduck_levels l
  set cleared = level,
      today = case when l.last_day = nz_today then l.today + 1 else 1 end,
      last_day = nz_today,
      updated_at = now()
  where l.player = catduck_clear_level.player and l.table_id = catduck_clear_level.table_id
    and l.cleared = level - 1
    and (l.last_day is distinct from nz_today or l.today < 2)
  returning l.cleared, l.today into r;
  if not found then
    return null;
  end if;
  return jsonb_build_object('cleared', r.cleared, 'today', r.today);
end;
$$;

-- The stash load, with the Endless tally.
create or replace function public.catduck_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('rescue', t.rescue, 'bonus', t.bonus, 'lucky', t.lucky, 'wear', t.wear,
                                                                  'endless', t.endless, 'visits', t.visits, 'days', t.days))
          from public.catduck_saves t where t.player = catduck_load.player);
end;
$$;

-- Marking, as before, with the 'endless' moment.
create or replace function public.catduck_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  nz_today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('rescue', 'bonus', 'lucky', 'wear', 'endless') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.catduck_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = catduck_claim.player and t.seed = catduck_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.catduck_saves as s (player) values (catduck_claim.player) on conflict on constraint catduck_saves_pkey do nothing;
  update public.catduck_saves s
  set rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      lucky = s.lucky + case when right_answer and activity = 'lucky' then 1 else 0 end,
      wear = s.wear + case when right_answer and activity = 'wear' then 1 else 0 end,
      endless = s.endless + case when right_answer and activity = 'endless' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from nz_today then 1 else 0 end,
      last_day = case when done then nz_today else s.last_day end,
      updated_at = now()
  where s.player = catduck_claim.player;

  if done then
    update public.catduck_visits t set open = false, finished_at = now(), finished_day = nz_today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

-- The hub's counts, with Endless and each table's levels.
create or replace function public.catduck_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'catduck_rescue_maths_right', t.rescue, 'catduck_bonus_maths_right', t.bonus, 'catduck_lucky_maths_right', t.lucky,
    'catduck_wear_maths_right', t.wear, 'catduck_endless_maths_right', t.endless,
    'catduck_visits', t.visits, 'catduck_days', t.days)
    from public.catduck_saves t where t.player = who),
    jsonb_build_object('catduck_rescue_maths_right', 0, 'catduck_bonus_maths_right', 0, 'catduck_lucky_maths_right', 0,
                       'catduck_wear_maths_right', 0, 'catduck_endless_maths_right', 0,
                       'catduck_visits', 0, 'catduck_days', 0))
  || (select jsonb_object_agg('catduck_' || x.t || '_levels', coalesce(l.cleared, 0))
      from unnest(array['pond', 'candy', 'snow', 'jungle', 'space', 'pirate']) as x(t)
      left join public.catduck_levels l on l.player = who and l.table_id = x.t)
$$;

insert into public.achievement_measures (measure)
values ('catduck_endless_maths_right'), ('catduck_pond_levels'), ('catduck_candy_levels'), ('catduck_snow_levels'),
       ('catduck_jungle_levels'), ('catduck_space_levels'), ('catduck_pirate_levels');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('catduck-pond5', 'catduck', 'Lily Hopper', '🪷', 'catduck_pond_levels', 5, 9, 'Clear level 5 of Lily Pond.', 1),
  ('catduck-pond10', 'catduck', 'Lily Pond Master', '🪷', 'catduck_pond_levels', 10, 10, 'Clear all 10 levels of Lily Pond.', 3),
  ('catduck-candy5', 'catduck', 'Sugar Rush', '🍭', 'catduck_candy_levels', 5, 11, 'Clear level 5 of Candy Castle.', 1),
  ('catduck-candy10', 'catduck', 'Candy King', '🍭', 'catduck_candy_levels', 10, 12, 'Clear all 10 levels of Candy Castle.', 3),
  ('catduck-snow5', 'catduck', 'Snowball Roller', '❄️', 'catduck_snow_levels', 5, 13, 'Clear level 5 of Snowy Peak.', 1),
  ('catduck-snow10', 'catduck', 'Snowy Summit', '❄️', 'catduck_snow_levels', 10, 14, 'Clear all 10 levels of Snowy Peak.', 3),
  ('catduck-jungle5', 'catduck', 'Vine Swinger', '🍌', 'catduck_jungle_levels', 5, 15, 'Clear level 5 of Jungle Temple.', 1),
  ('catduck-jungle10', 'catduck', 'Temple Explorer', '🍌', 'catduck_jungle_levels', 10, 16, 'Clear all 10 levels of Jungle Temple.', 3),
  ('catduck-space5', 'catduck', 'Lift Off', '🚀', 'catduck_space_levels', 5, 17, 'Clear level 5 of Star Station.', 1),
  ('catduck-space10', 'catduck', 'Star Captain', '🚀', 'catduck_space_levels', 10, 18, 'Clear all 10 levels of Star Station.', 3),
  ('catduck-pirate5', 'catduck', 'Deckhand', '🏴‍☠️', 'catduck_pirate_levels', 5, 19, 'Clear level 5 of Pirate Cove.', 1),
  ('catduck-pirate10', 'catduck', 'Pirate Captain', '🏴‍☠️', 'catduck_pirate_levels', 10, 20, 'Clear all 10 levels of Pirate Cove.', 3),
  ('catduck-endless10', 'catduck', 'Keep Rolling', '♾️', 'catduck_endless_maths_right', 10, 21, 'Keep an Endless game going with 10 right answers.', 2),
  ('catduck-endless50', 'catduck', 'Never Stop', '🌈', 'catduck_endless_maths_right', 50, 22, 'Keep Endless games going with 50 right answers.', 3);

-- ---------------------------------------------------------------------------
-- Trophies: one for clearing all ten levels of each new table (the pond keeps its Golden Lily Pad Trophy).
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('catduck-candy-trophy', 'catduck', 'Candy Crown Trophy', 'Clear all 10 levels of Candy Castle in CatDuck Pinball.', 'trophy', 'once', null, 531),
  ('catduck-snow-trophy', 'catduck', 'Snowflake Trophy', 'Clear all 10 levels of Snowy Peak in CatDuck Pinball.', 'trophy', 'once', null, 532),
  ('catduck-jungle-trophy', 'catduck', 'Golden Banana Trophy', 'Clear all 10 levels of Jungle Temple in CatDuck Pinball.', 'trophy', 'once', null, 533),
  ('catduck-space-trophy', 'catduck', 'Rocket Trophy', 'Clear all 10 levels of Star Station in CatDuck Pinball.', 'trophy', 'once', null, 534),
  ('catduck-pirate-trophy', 'catduck', 'Treasure Chest Trophy', 'Clear all 10 levels of Pirate Cove in CatDuck Pinball.', 'trophy', 'once', null, 535);

create function public.catduck_level_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.table_id <> 'pond' and new.cleared >= 10 and (tg_op = 'INSERT' or old.cleared < 10) then
    perform public.award_trophy(new.player, 'catduck-' || new.table_id || '-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a CatDuck Pinball table trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_cleared
after insert or update of cleared on public.catduck_levels
for each row
execute function public.catduck_level_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.catduck_levels(uuid), public.catduck_clear_level(uuid, text, integer), public.catduck_level_trophies(),
  public.catduck_load(uuid), public.catduck_claim(uuid, text, integer, boolean, text), public.catduck_counts(uuid)
from public, anon, authenticated;
grant execute on function
  public.catduck_levels(uuid), public.catduck_clear_level(uuid, text, integer), public.catduck_load(uuid),
  public.catduck_claim(uuid, text, integer, boolean, text)
to service_role;

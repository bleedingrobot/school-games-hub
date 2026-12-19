-- Snack Hole: 10 rounds a day (James, 20 Dec 2026: "lets go 10 a day"; ROUNDS_A_DAY in shared/snack/config.ts). The game
-- asks the snack function before each round; the count lives on the save row. Snack Hole joins the teacher's
-- "Unlimited turns today" switch and Century Chest Bonus Turns Days, and "Reset my turns" gives today's rounds back.
-- Nothing is dropped or deleted.

alter table public.snack_saves
  add column rounds_day date,
  add column rounds_today integer not null default 0 check (rounds_today >= 0);

-- Counts one round on `day` if fewer than `allowance` were started (null: no limit). Returns rounds started that day,
-- 0 when the player has no save yet (the very first round, not counted), or null when the day's rounds are used up.
create function public.snack_round(player uuid, day date, allowance integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  perform public.gem_keep_check_player(player);
  update public.snack_saves t
  set rounds_today = case when t.rounds_day = day then t.rounds_today + 1 else 1 end, rounds_day = day
  where t.player = snack_round.player
    and (allowance is null or t.rounds_day is distinct from day or t.rounds_today < allowance)
  returning t.rounds_today into n;
  if found then
    return n;
  end if;
  if not exists (select 1 from public.snack_saves t where t.player = snack_round.player) then
    return 0;
  end if;
  return null;
end;
$$;

-- The load gives today's count too.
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
                                                                  'singularities', t.singularities, 'tier', t.tier),
                                    'rounds', jsonb_build_object('day', t.rounds_day, 'count', t.rounds_today))
          from public.snack_saves t where t.player = snack_load.player);
end;
$$;

-- "Reset my turns": today's rounds back to 0.
create function public.snack_reset_turns(who uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.snack_saves t set rounds_today = 0 where t.player = who and t.rounds_today > 0;
  return case when found then 'Snack Hole' end;
end;
$$;

update public.hub_games set turns_reset_fn = 'public.snack_reset_turns(uuid)'::regprocedure where id = 'snack';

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

-- Unlimited today: the newest list has 'tinytown', 'cinderwatch' once (20261218114226_cinderwatch_unlimited.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''tinytown'', ''cinderwatch''',
  E'''tinytown'', ''cinderwatch'', ''snack'''
]]);

-- Century Chest Bonus Turns games (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks): the newest body
-- (20261218114226_cinderwatch_unlimited.sql) plus Snack Hole, made whole.
create or replace function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron',
    'falcon',
    'boostball',
    'brawl',
    'deepglow',
    'tinytown',
    'cinderwatch',
    'snack'
  ]::text[]
$$;

revoke execute on function public.century_turns_games(), public.snack_round(uuid, date, integer), public.snack_reset_turns(uuid)
from public, anon, authenticated;
grant execute on function public.snack_round(uuid, date, integer) to service_role;

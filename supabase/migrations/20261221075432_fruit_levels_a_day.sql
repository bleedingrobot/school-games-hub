-- Fruit Slice Party: 3 new levels a NZ day (James, 21 Dec 2026, "lets do three levels a day on fruit slice"). The count of
-- new levels won today lives in the game's own save; the server tells the game today's allowance (3, 6 on a Double
-- Turns Day, none on an Unlimited today day) from settings_of, so the teacher's Unlimited today switch and Century Chest
-- Bonus Turns Days work here too. Replays of levels already won are free.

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

-- Unlimited today: the newest list ends 'spout', 'thrill' (20261220164739_thrill.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''spout'', ''thrill''',
  E'''spout'', ''thrill'', ''fruit'''
]]);

-- Century Chests can give a Bonus Turns Day in Fruit Slice Party too (mirrors UNLIMITED_GAMES): the newest body
-- (20261220164739_thrill.sql) plus fruit, made whole.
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
    'snack',
    'spout',
    'thrill',
    'fruit'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

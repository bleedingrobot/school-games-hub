-- Doodle Drive: 3 new courses a NZ day (James, 21 Dec 2026, picked on a card: same as Fruit Slice Party's). The count of
-- new courses finished today lives in the game's own save; the server tells the game today's allowance (3, 6 on a Double
-- Turns Day, none on an Unlimited today day) from settings_of, so the teacher's Unlimited today switch and Century Chest
-- Bonus Turns Days work here too. Replays of courses already finished are free.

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

-- Unlimited today: the newest list ends 'thrill', 'fruit' (20261221075432_fruit_levels_a_day.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''thrill'', ''fruit''',
  E'''thrill'', ''fruit'', ''doodle'''
]]);

-- Century Chests can give a Bonus Turns Day in Doodle Drive too (mirrors UNLIMITED_GAMES): the newest body
-- (20261221075432_fruit_levels_a_day.sql) plus doodle, made whole.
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
    'fruit',
    'doodle'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

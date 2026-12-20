-- Crayon Contraptions: 3 new levels a NZ day (James, 21 Dec 2026, "let go three levels a day with crayon contraptions as
-- well"). A new level is one solved for the first time or opened with a skip ticket; replays are free. The count lives in
-- the game's own save; the server tells the game today's allowance (3, 6 on a Double Turns Day, none on an Unlimited
-- today day) from settings_of, so the teacher's Unlimited today switch and Century Chest Bonus Turns Days work here too.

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

-- Unlimited today: the newest list ends 'match', 'doodle' (20261221101849_doodle_courses_a_day.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''match'', ''doodle''',
  E'''match'', ''doodle'', ''crayon'''
]]);

-- Century Chests can give a Bonus Turns Day in Crayon Contraptions too (mirrors UNLIMITED_GAMES): the newest body
-- (20261221101849_doodle_courses_a_day.sql) plus crayon, made whole.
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
    'match',
    'doodle',
    'crayon'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

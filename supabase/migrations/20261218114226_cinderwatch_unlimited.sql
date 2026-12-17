-- Cinderwatch joins the teacher's "Unlimited turns today" switch (James, 18 Dec 2026 NZ): on that day the one-new-land-a-day
-- limit is lifted and the next land opens straight away. Century Chests can give a Bonus Turns Day in Cinderwatch too.
-- Nothing is dropped or deleted.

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

-- Unlimited today: the newest list has 'tinytown' once (20261218042235_tinytown.sql).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''tinytown''',
  E'''tinytown'', ''cinderwatch'''
]]);

-- Century Chest Bonus Turns games (mirrors UNLIMITED_GAMES; shared/century/choices.test.ts checks): the newest body
-- (20261218042235_tinytown.sql) plus Cinderwatch, made whole.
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
    'cinderwatch'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

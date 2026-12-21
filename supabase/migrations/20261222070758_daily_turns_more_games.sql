-- Daily turn limits for 24 more live games (James, 22 Dec 2026 NZ: "games that are currently on" should get a daily
-- limit where it suits, so each game lasts a few weeks). Each game keeps today's count in its own save, like Fruit Slice
-- Party (20261221075432); the server tells the game today's allowance from settings_of (doubled on a Double Turns Day,
-- none on an Unlimited today day). This adds the games to the teacher's Unlimited today list and to the Century Chest
-- Bonus Turns Day list (mirrors UNLIMITED_GAMES in shared/unlimited.ts). Reset my turns needs nothing: these games read
-- their limit through settings_of.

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

-- Unlimited today: the newest list ends 'marble', 'circuit', 'bonkers' (20261221081840_match_more.sql and after).
select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'''circuit'', ''bonkers'')',
  E'''circuit'', ''bonkers'', ''tanks'', ''parkour'', ''hockey'', ''moon'', ''wand'', ''whisker'', ''cranky'', ''attic'', ''safari'', ''discdogs'', ''citty'', ''golf'', ''blocky'', ''halfpipe'', ''hotair'', ''kaiju'', ''menagerie'', ''pulsegrid'', ''quimble'', ''roadster'', ''rugby'', ''wobble'', ''salvage'', ''hearthlight'')'
]]);

-- Century Chests can give a Bonus Turns Day in these games too: the newest body (20261221081840_match_more.sql) plus
-- the 24 games, made whole.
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
    'crayon',
    'tanks',
    'parkour',
    'hockey',
    'moon',
    'wand',
    'whisker',
    'cranky',
    'attic',
    'safari',
    'discdogs',
    'citty',
    'golf',
    'blocky',
    'halfpipe',
    'hotair',
    'kaiju',
    'menagerie',
    'pulsegrid',
    'quimble',
    'roadster',
    'rugby',
    'wobble',
    'salvage',
    'hearthlight'
  ]::text[]
$$;
revoke execute on function public.century_turns_games() from public, anon, authenticated;

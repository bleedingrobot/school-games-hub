-- <Name> is deleted from the database (James, <date>, on a card: "<his words>"; live had <n saves, n achievements, n trophies>).
-- Undoes <number>_<id>.sql (and any later <id> migrations): its rows in shared tables, its blocks in shared functions,
-- its functions, tables and the app_settings switch. Guide: docs/game-guide/10-removing-a-game.md.
-- live-ok: destructive

-- 1. Rows in shared tables that point at the game (children first). Drop the lines for things the game never had.
delete from public.quest_days where kind in ('<id>-daily', '<id>-total');
delete from public.quest_wins where kind in ('<id>-daily', '<id>-total');
delete from public.quest_rewards where kind in ('<id>-daily', '<id>-total');
delete from public.class_quests where kind in ('<id>-daily', '<id>-total');
delete from public.quest_kinds where id in ('<id>-daily', '<id>-total');
delete from public.trophies where trophy in (select id from public.trophy_types where game = '<id>');
delete from public.trophy_types where game = '<id>';
delete from public.achievement_types where game = '<id>';  -- earned achievements go by cascade
delete from public.achievement_measures where measure in ('<id>_visits', '<id>_days');  -- every measure its migrations inserted
delete from public.game_points where game = '<id>';
delete from public.scored_games where game = '<id>';
delete from public.hub_games where id = '<id>';

-- 2. Take the game's block out of each shared function it was added to, editing the LIVE body (exact match, once).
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

-- Copy the block exactly as the game's migration added it (E'' strings keep the newlines and spaces).
select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'      union all\n'
  || E'      select pb.player, ''<id>'', ...\n',
  ''
]]);

-- 3. The game's functions (every one its migrations created, with argument types), then its tables, then trigger
--    functions, then the switch column.
drop function public.<id>_load(uuid);
drop function public.teacher_set_<id>(boolean, uuid);
drop table public.<id>_visits;
drop table public.<id>_saves;
drop function public.<id>_quest_tally();
alter table public.app_settings drop column <id>_enabled;

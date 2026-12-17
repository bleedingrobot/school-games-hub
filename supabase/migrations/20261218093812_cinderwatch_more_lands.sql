-- Cinderwatch: 15 more lands (James, 18 Dec 2026 NZ: "can you make 15 more levels please?"). Lands 6 to 20 open in order
-- after Duskmesa (shared/cinderwatch/config.ts LANDS; engine looks in src/games/cinderwatch/engine/src/29z-lands.js).
-- Battles may now be on lands 1 to 20; 5 more achievements for lands won; a new trophy, Beacon of Twenty, for winning
-- all twenty. Beacon Keeper and Golden Beacon stay as they were (the first five lands). The Progress tab now shows all
-- lands won, not only the first five.

alter table public.cinderwatch_battles drop constraint cinderwatch_battles_land_check;
alter table public.cinderwatch_battles add constraint cinderwatch_battles_land_check check (land between 1 and 20);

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

select pg_temp.edit_function('public.cinderwatch_start(uuid,text,integer,jsonb)', array[array[
  'land not between 1 and 5 then', 'land not between 1 and 20 then'
]]);

-- Lands won, all twenty (lands are numbered "1" to "20" in the save).
create function public.cinderwatch_lands_won(progress jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer from jsonb_each(case when jsonb_typeof(progress -> 'lands') = 'object' then progress -> 'lands' else '{}'::jsonb end) l(id, v)
  where l.id ~ '^([1-9]|1[0-9]|20)$' and coalesce((l.v ->> 'wins')::int, 0) > 0
$$;
revoke all on function public.cinderwatch_lands_won(jsonb) from public, anon, authenticated;

select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'select c.player, ''cinderwatch'', public.cinderwatch_lands_where(c.progress, ''won''),',
  E'select c.player, ''cinderwatch'', public.cinderwatch_lands_won(c.progress),'
]]);

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('cinderwatch-lands-8', 'cinderwatch', 'Crystal Climber', '💎', 'cinderwatch_lands', 8, 11, 'Win 8 lands in Cinderwatch (up to Crystal Peaks).', 2),
  ('cinderwatch-lands-10', 'cinderwatch', 'Canyon Keeper', '🏜️', 'cinderwatch_lands', 10, 12, 'Win 10 lands in Cinderwatch (up to Redrock Canyon).', 2),
  ('cinderwatch-lands-12', 'cinderwatch', 'Rift Rider', '🌌', 'cinderwatch_lands', 12, 13, 'Win 12 lands in Cinderwatch (up to Obsidian Rift).', 3),
  ('cinderwatch-lands-16', 'cinderwatch', 'Blossom Guard', '🌸', 'cinderwatch_lands', 16, 14, 'Win 16 lands in Cinderwatch (up to Blossom Vale).', 3),
  ('cinderwatch-lands-20', 'cinderwatch', 'Ember Crowned', '👑', 'cinderwatch_lands', 20, 15, 'Win all 20 lands in Cinderwatch and beat the Ember King.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cinderwatch-twenty', 'cinderwatch', 'Beacon of Twenty', 'Win all twenty lands of Cinderwatch.', 'trophy', 'once', null, 392);

select pg_temp.edit_function('public.cinderwatch_save_trophies()', array[array[
  E'  return null;\nexception',
  E'  if public.cinderwatch_lands_won(new.progress) >= 20\n'
  || E'     and (tg_op = ''INSERT'' or public.cinderwatch_lands_won(old.progress) < 20) then\n'
  || E'    perform public.award_trophy(new.player, ''cinderwatch-twenty'', ''{}''::jsonb);\n'
  || E'  end if;\n'
  || E'  return null;\nexception'
]]);

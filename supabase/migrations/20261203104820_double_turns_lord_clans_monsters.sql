-- Double Turns Day (Century Chests, see 20261203104810_century_double_turns.sql) for Dragon Maths, Clan Quest and Maths Monsters.
--
-- On a Double Turns Day the pupil's daily allowance in the game is twice normal (an unlimited day beats it):
--   * Dragon Maths: lord_server_settings() gains 'doubleToday'. The lord server adds one more day's forest and arena fights
--     to the hero once (hero.doubledDay), taken last and earning no hub points (shared/lord/engine.ts topUpDouble).
--   * Clan Quest: clans_settings() gains 'doubleToday'. The clan server adds one more day's mine fights once (clan.doubleDay),
--     taken last and earning no hub points (shared/clans/actions.ts). save_clan() keeps clan.doubleDay in clans.extras.
--   * Maths Monsters: the points limit stays the normal battlesPerDay (battles past it earn no points, as on an unlimited day);
--     only the battles a day the pupil is shown and allowed (my_monsters(), my_moves_left()) is doubled with turns_today().
--   * my_moves_left() (the home page chips) shows the doubled numbers.
-- Exact edits of the current function bodies (as 20261105000200_unlimited_turns.sql): if the text is not found exactly
-- once, nothing changes and the migration stops.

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

-- Dragon Maths
select pg_temp.edit_function('public.lord_server_settings(uuid)', array[array[
  E'public.unlimited_today(player, ''dragon-maths'')',
  E'public.unlimited_today(player, ''dragon-maths''), ''doubleToday'', public.double_today(player, ''dragon-maths'')'
]]);

-- Clan Quest
select pg_temp.edit_function('public.clans_settings(uuid)', array[array[
  E'    ''unlimitedToday'', public.unlimited_today(coalesce(clans_settings.player, auth.uid()), ''clan-quest''),',
  E'    ''unlimitedToday'', public.unlimited_today(coalesce(clans_settings.player, auth.uid()), ''clan-quest''),\n'
  || E'    ''doubleToday'', public.double_today(coalesce(clans_settings.player, auth.uid()), ''clan-quest''),'
]]);

-- save_clan keeps clan.doubleDay with the other season keys (load_clan already hands all of clans.extras back to the clan).
select pg_temp.edit_function('public.save_clan(uuid, integer, uuid, text, jsonb, jsonb)', array[array[
  E'''repick'', clan -> ''repick''))',
  E'''repick'', clan -> ''repick'', ''doubleDay'', clan -> ''doubleDay''))'
]]);

-- Maths Monsters: the battles a day the browser shows and allows.
select pg_temp.edit_function('public.my_monsters()', array[array[
  E'''perDay'', (public.monster_battle_rules() ->> ''battlesPerDay'')::integer',
  E'''perDay'', public.turns_today(me.id, ''monsters'', (public.monster_battle_rules() ->> ''battlesPerDay'')::integer)'
]]);

-- The home page chips.
select pg_temp.edit_function('public.my_moves_left()', array[
  array[
    E'''level'', h.hero -> ''level'', ''exp'', h.hero -> ''exp'')',
    E'''level'', h.hero -> ''level'', ''exp'', h.hero -> ''exp'',\n'
    || E'               ''doubleToday'', public.double_today(me.id, ''dragon-maths''), ''doubledDay'', h.hero -> ''doubledDay'')'
  ],
  array[
    E'''fightsLeft'', c.fights_left, ''perDay'', public.clan_fights_per_day(c.player))',
    E'''fightsLeft'', c.fights_left,\n'
    || E'                                         ''perDay'', public.turns_today(c.player, ''clan-quest'', public.clan_fights_per_day(c.player)),\n'
    || E'                                         ''doubleToday'', public.double_today(c.player, ''clan-quest''), ''doubleDay'', c.extras -> ''doubleDay'')'
  ],
  array[
    E'''perDay'', (public.monster_battle_rules() ->> ''battlesPerDay'')::integer',
    E'''perDay'', public.turns_today(s.player, ''monsters'', (public.monster_battle_rules() ->> ''battlesPerDay'')::integer)'
  ]
]);

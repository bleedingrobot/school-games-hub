-- Deepglow stage 4, the Deeper floors (docs/DEEPGLOW-PLAN.md section 2 and Stages): after floor 12, a deeper version of every
-- floor opens one a day. They are saved in the same progress.floors map as floors 1 to 12, under ids '13' to '24' (deeper
-- floor k is '12 + k'; shared/deepglow/floors.ts DEEPER), so deepglow_runs.floor's check ('^[0-9]{1,2}$') and the server
-- functions need nothing new. 4 achievements, the Deep Delver trophy (bronze, silver, gold), and the counts for them.
--
-- What stays the same: First Glow ("clear floor 1", deepglow_floors goal 1) now counts deeper clears too, which changes no
-- one's achievement; the bosses (deepglow_bosses: '4', '8', '12'), Golden Lantern (golds on '1' to '12'), the Deepglow Trophy
-- ('12') and the Progress tab's "floors cleared" (now out of 24, src/games/deepglow/teacher.ts) already name their floors.
-- Nothing is dropped or deleted.
--
-- New counts (deepglow_counts gets two keys by exact edit of its body; the old keys keep their names):
--   deepglow_deeper        deeper floors cleared ('13' to '24')
--   deepglow_deeper_golds  gold medals on the deeper floors
-- Trophy (the watcher from 20261218013440_deepglow.sql gets one more block by exact edit; same mechanism: only when the feat
-- comes true in that save):
--   deep-delver  Deep Delver: 4 deeper floors cleared (step 1, bronze), 8 (step 2, silver), all 12 (step 3, gold)
-- No backfill: the deeper floors are new, so nobody has these feats yet.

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

-- ---------------------------------------------------------------------------
-- Counts: two more keys at the end (the body of 20261218013440_deepglow.sql ends with deepglow_upgrades)
-- ---------------------------------------------------------------------------

select pg_temp.edit_function('public.deepglow_counts(uuid)', array[array[
  E'    ''deepglow_upgrades'', coalesce((select (t.progress ->> ''upgrades'')::int from public.deepglow_saves t where t.player = who), 0))',
  E'    ''deepglow_upgrades'', coalesce((select (t.progress ->> ''upgrades'')::int from public.deepglow_saves t where t.player = who), 0),\n'
  || E'    -- The deeper floors (20261218061336_deepglow_deeper.sql): ids ''13'' to ''24''.\n'
  || E'    ''deepglow_deeper'', coalesce((select count(*) from public.deepglow_saves t,\n'
  || E'                                 jsonb_each(case when jsonb_typeof(t.progress -> ''floors'') = ''object'' then t.progress -> ''floors'' else ''{}''::jsonb end) w(id, v)\n'
  || E'                                 where t.player = who and w.id ~ ''^(1[3-9]|2[0-4])$'' and coalesce((w.v ->> ''clears'')::int, 0) > 0), 0),\n'
  || E'    ''deepglow_deeper_golds'', coalesce((select count(*) from public.deepglow_saves t,\n'
  || E'                                       jsonb_each(case when jsonb_typeof(t.progress -> ''floors'') = ''object'' then t.progress -> ''floors'' else ''{}''::jsonb end) w(id, v)\n'
  || E'                                       where t.player = who and w.id ~ ''^(1[3-9]|2[0-4])$'' and w.v ->> ''medal'' = ''gold''), 0))'
]]);

-- ---------------------------------------------------------------------------
-- Achievements (sort after the twelve already there)
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure)
values ('deepglow_deeper'), ('deepglow_deeper_golds');

-- how: one plain sentence a pupil can follow. tier: 1 easy, 2 medium, 3 hard.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('deepglow-deeper', 'deepglow', 'Deeper Down', '🕳️', 'deepglow_deeper', 1, 13, 'Clear a deeper floor (they open after floor 12).', 2),
  ('deepglow-deeper-6', 'deepglow', 'Deep Diver', '🤿', 'deepglow_deeper', 6, 14, 'Clear 6 deeper floors.', 3),
  ('deepglow-deeper-12', 'deepglow', 'Bottom of the Deep', '⛏️', 'deepglow_deeper', 12, 15, 'Clear all 12 deeper floors.', 3),
  ('deepglow-deeper-gold', 'deepglow', 'Deep Gold', '🌟', 'deepglow_deeper_golds', 12, 16, 'Win a gold medal on all 12 deeper floors.', 3);

-- ---------------------------------------------------------------------------
-- Trophy: Deep Delver, in steps (award_trophy's 'steps': 1 bronze, 2 silver, 3 gold)
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('deep-delver', 'deepglow', 'Deep Delver', 'Clear 4, 8 or all 12 deeper floors of Deepglow.', 'trophy', 'steps', null, 389);

-- The watcher (20261218013440_deepglow.sql) gets two variables and one more block before its end. Same signature, same trigger.
select pg_temp.edit_function('public.deepglow_save_trophies()', array[
  array[
    E'  was_golds integer := 0;\n',
    E'  was_golds integer := 0;\n'
    || E'  now_deep integer;\n'
    || E'  was_deep integer := 0;\n'
  ],
  array[
    E'      perform public.award_trophy(new.player, ''golden-lantern'', ''{}''::jsonb);\n    end if;\n  end if;\n',
    E'      perform public.award_trophy(new.player, ''golden-lantern'', ''{}''::jsonb);\n    end if;\n  end if;\n'
    || E'  -- Deep Delver (20261218061336_deepglow_deeper.sql): 4, 8 and all 12 deeper floors (''13'' to ''24'') cleared.\n'
    || E'  select count(*) into now_deep from jsonb_each(case when jsonb_typeof(new.progress -> ''floors'') = ''object'' then new.progress -> ''floors'' else ''{}''::jsonb end) w(id, v)\n'
    || E'  where w.id ~ ''^(1[3-9]|2[0-4])$'' and coalesce((w.v ->> ''clears'')::int, 0) > 0;\n'
    || E'  if now_deep >= 4 then\n'
    || E'    select count(*) into was_deep from jsonb_each(case when jsonb_typeof(old_p -> ''floors'') = ''object'' then old_p -> ''floors'' else ''{}''::jsonb end) w(id, v)\n'
    || E'    where w.id ~ ''^(1[3-9]|2[0-4])$'' and coalesce((w.v ->> ''clears'')::int, 0) > 0;\n'
    || E'    if was_deep < 4 then\n'
    || E'      perform public.award_trophy(new.player, ''deep-delver'', jsonb_build_object(''step'', 1));\n'
    || E'    end if;\n'
    || E'    if now_deep >= 8 and was_deep < 8 then\n'
    || E'      perform public.award_trophy(new.player, ''deep-delver'', jsonb_build_object(''step'', 2));\n'
    || E'    end if;\n'
    || E'    if now_deep >= 12 and was_deep < 12 then\n'
    || E'      perform public.award_trophy(new.player, ''deep-delver'', jsonb_build_object(''step'', 3));\n'
    || E'    end if;\n'
    || E'  end if;\n'
  ]
]);

-- Deepglow (docs/DEEPGLOW-PLAN.md): Site Pulse counts every finished run (cleared or fainted) from deepglow_runs, and leaves
-- Deepglow's scored_games rows out (only the day's first point runs write one). Exact edits of the newest body, as
-- 20261217235154_cinderwatch.sql and 20261218001930_brawl.sql do, so their lines stay.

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

select pg_temp.edit_function('public.pulse_plays(integer)', array[
  array[
    E' and s.game not in (',
    E' and s.game <> ''deepglow'' and s.game not in ('
  ],
  array[
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n',
    E'    union all select ''falcon'', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null\n'
    || E'    union all select ''deepglow'', r.player, r.finished_at from public.deepglow_runs r where r.finished_at is not null\n'
  ]
]);

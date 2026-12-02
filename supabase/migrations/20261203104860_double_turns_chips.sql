-- Double Turns Day (20261203104810_century_double_turns.sql): the home page chips and Goblin Storm's run count.
--   * double_games(player): the game ids on a Double Turns Day today (not those on an unlimited day, which beats it).
--   * my_moves_left() gains 'double' (that list), next to 'unlimited'; src/data/movesLeft.ts doubles the chips with it.
--   * my_goblinstorm() gains 'double', so the game shows "N of 10 runs".
-- Exact edits of the current function bodies (as 20261105000200_unlimited_turns.sql).

create function public.double_games(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(e.key order by e.key), '[]'::jsonb)
  from public.settings_of(coalesce(double_games.player, auth.uid())) s,
       jsonb_each_text(s.double_days) e
  where e.value = to_char((now() at time zone 'Pacific/Auckland')::date, 'YYYY-MM-DD')
    and coalesce(s.unlimited_days ->> e.key, '') <> e.value
$$;
revoke execute on function public.double_games(uuid) from public, anon, authenticated;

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

select pg_temp.edit_function('public.my_moves_left()', array[array[
  E'''unlimited'', public.unlimited_games(me.id),',
  E'''unlimited'', public.unlimited_games(me.id),\n    ''double'', public.double_games(me.id),'
]]);

select pg_temp.edit_function('public.my_goblinstorm()', array[array[
  E'''unlimited'', public.unlimited_today(me.player, ''goblinstorm''),',
  E'''unlimited'', public.unlimited_today(me.player, ''goblinstorm''),\n    ''double'', public.double_today(me.player, ''goblinstorm''),'
]]);

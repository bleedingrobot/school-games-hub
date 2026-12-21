-- Little Lines is deleted from the database (James, 21 Dec 2026, on a card: "Delete it all from the database"; there was
-- 1 save, no maths sets, no achievements or trophies earned). Undoes 20261220203830_lines.sql: its rows in shared tables,
-- its block in teacher_progress_other_games, its triggers, functions, tables and the app_settings switch.
-- live-ok: destructive

-- Rows in shared tables that point at Little Lines (children first).
delete from public.quest_days where kind in ('lines-daily', 'lines-total');
delete from public.quest_wins where kind in ('lines-daily', 'lines-total');
delete from public.quest_rewards where kind in ('lines-daily', 'lines-total');
delete from public.class_quests where kind in ('lines-daily', 'lines-total');
delete from public.quest_kinds where id in ('lines-daily', 'lines-total');
delete from public.trophies where trophy = 'lines-trophy';
delete from public.trophy_types where id = 'lines-trophy';
delete from public.achievement_types where game = 'lines';
delete from public.achievement_measures
  where measure in ('lines_grant_maths_right', 'lines_bonus_maths_right', 'lines_ribbon_maths_right', 'lines_visits', 'lines_days');
delete from public.game_points where game = 'lines';
delete from public.scored_games where game = 'lines';
delete from public.hub_games where id = 'lines';

-- The Progress tab's "Other games" column: take the Little Lines block back out (exact edit; fails if not found once).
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

select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'      union all\n'
  || E'      select pb.player, ''lines'', pb.visits,\n'
  || E'             coalesce((select max(v.started_at) from public.lines_visits v where v.player = pb.player), pb.updated_at)\n'
  || E'        from public.lines_saves pb join students s on s.id = pb.player\n',
  ''
]]);

-- Functions, then the tables (their triggers and indexes go with them), then the switch.
drop function public.lines_load(uuid);
drop function public.lines_open_visit(uuid);
drop function public.lines_start(uuid, text, jsonb);
drop function public.lines_claim(uuid, text, integer, boolean, text);
drop function public.lines_save(uuid, integer, jsonb);
drop function public.teacher_set_lines(boolean, uuid);
drop function public.lines_counts(uuid);
drop function public.lines_point_rules();
drop function public.lines_players_list();
drop function public.lines_last_played(uuid);
drop function public.teacher_lines_student(uuid);
drop table public.lines_visits;
drop table public.lines_saves;
drop function public.lines_quest_tally();
drop function public.lines_save_trophies();
alter table public.app_settings drop column lines_enabled;

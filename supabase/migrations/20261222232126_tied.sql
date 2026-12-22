-- Tied Together (id tied), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column tied_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('tied', 'tied_enabled');

create function public.teacher_set_tied(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Tied Together setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set tied_enabled = teacher_set_tied.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.tied_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'tied';
revoke all on public.tied_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.tied_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'tied_finishes', coalesce(max(t.finishes), 0), 'tied_finish_days', coalesce(max(t.finish_days), 0),
    'tied_friends', coalesce(max(t.friends), 0), 'tied_maths_right', coalesce(max(t.right_count), 0),
    'tied_beads', coalesce(max((t.sums->>'beads')::integer), 0), 'tied_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'tied_clean', coalesce(max((t.sums->>'clean')::integer), 0), 'tied_rushes', coalesce(max((t.sums->>'rushes')::integer), 0))
  from public.tied_saves t where t.player = who
$$;

create function public.tied_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.tied_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.tied_saves t
$$;

create function public.tied_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.tied_saves t where t.player = tied_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('tied', 'tied_enabled', 'public.tied_counts(uuid)', 'public.tied_point_rules()',
  'public.tied_players_list()', null, 'public.tied_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('tied', 'rush', 1, 'Longest Rope Rush', '🏃', 'rooms', 1, 0, false, 'tied_saves', 'stash', array['board','rush'], 'max', 1, 40,
   'The most rooms you have got through in one Rope Rush.'),
  ('tied', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'tied_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three on each level.'),
  ('tied', 'beads', 3, 'Golden beads', '🟡', 'beads', 1, 0, false, 'tied_saves', 'stash', array['board','beads'], 'max', 1, 90,
   'The golden beads you have found, up to three on each level.'),
  ('tied', 'first', 4, 'Fastest Hello, Rope', '⏱️', 'time', 0.1, 1, true, 'tied_saves', 'stash', array['board','first'], 'min', 80, 9000,
   'Your quickest finish of level 1.');

insert into public.achievement_measures (measure)
values ('tied_finishes'), ('tied_finish_days'), ('tied_friends'), ('tied_maths_right'), ('tied_beads'), ('tied_stars'), ('tied_clean'), ('tied_rushes');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('tied-first', 'tied', 'First Knot', '🪢', 'tied_finishes', 1, 1, 'Finish your first level or rush.', 1),
  ('tied-friend1', 'tied', 'Tied Friends', '🤝', 'tied_friends', 1, 2, 'Finish a level or rush with a friend.', 1),
  ('tied-right30', 'tied', 'Balloon Bunch', '🎈', 'tied_maths_right', 30, 3, 'Get 30 balloon questions right.', 2),
  ('tied-beads15', 'tied', 'Bead Hunters', '🟡', 'tied_beads', 15, 4, 'Get 15 golden beads with a friend.', 2),
  ('tied-stars20', 'tied', 'Star Knots', '⭐', 'tied_stars', 20, 5, 'Win 20 stars with a friend.', 2),
  ('tied-rush5', 'tied', 'Rush Pair', '🏃', 'tied_rushes', 5, 6, 'Finish 5 Rope Rushes with a friend.', 2),
  ('tied-clean3', 'tied', 'Sure Feet', '👣', 'tied_clean', 3, 7, 'Finish 3 levels with a friend without one fall.', 3),
  ('tied-finish25', 'tied', 'Bean Team', '🌱', 'tied_finishes', 25, 8, 'Finish 25 levels or rushes.', 2),
  ('tied-days10', 'tied', 'Rope Days', '📅', 'tied_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('tied-finish80', 'tied', 'Rope Legends', '👑', 'tied_finishes', 80, 10, 'Finish 80 levels or rushes.', 3);

-- Class quests: the shared watcher already adds `tied_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('tied-daily', 'tied_enabled', 1060, 'days', 'tied_finishes', 2),
  ('tied-total', 'tied_enabled', 1061, 'total', 'tied_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('tied-trophy', 'tied', 'Golden Knot Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.tied_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'tied-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Tied Together trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger tied_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'tied') execute function public.tied_save_trophies();

create function public.teacher_tied_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.tied_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_tied(boolean, uuid), public.tied_counts(uuid), public.tied_point_rules(), public.tied_players_list(),
  public.tied_last_played(uuid), public.tied_save_trophies(), public.teacher_tied_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_tied(boolean, uuid), public.teacher_tied_student(uuid) to authenticated;

-- New levels each day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
-- going live the same week don't undo each other).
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

select pg_temp.edit_function('public.teacher_set_unlimited_today(text, boolean, uuid)', array[array[
  E'(''dragon-maths'', ',
  E'(''dragon-maths'', ''tied'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''tied''']]);

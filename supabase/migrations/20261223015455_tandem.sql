-- Tandem Drift (id tandem), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column tandem_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('tandem', 'tandem_enabled');

create function public.teacher_set_tandem(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Tandem Drift setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set tandem_enabled = teacher_set_tandem.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.tandem_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'tandem';
revoke all on public.tandem_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.tandem_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'tandem_finishes', coalesce(max(t.finishes), 0), 'tandem_finish_days', coalesce(max(t.finish_days), 0),
    'tandem_friends', coalesce(max(t.friends), 0), 'tandem_maths_right', coalesce(max(t.right_count), 0),
    'tandem_wheels', coalesce(max((t.sums->>'wheels')::integer), 0), 'tandem_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'tandem_swaps', coalesce(max((t.sums->>'swaps')::integer), 0), 'tandem_big', coalesce(max((t.sums->>'big')::integer), 0),
    'tandem_trips', coalesce(max((t.sums->>'trips')::integer), 0))
  from public.tandem_saves t where t.player = who
$$;

create function public.tandem_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.tandem_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.tandem_saves t
$$;

create function public.tandem_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.tandem_saves t where t.player = tandem_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('tandem', 'tandem_enabled', 'public.tandem_counts(uuid)', 'public.tandem_point_rules()',
  'public.tandem_players_list()', null, 'public.tandem_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('tandem', 'courses', 1, 'Tracks finished', '🚗', 'tracks', 1, 0, false, 'tandem_saves', 'stash', array['board','courses'], 'max', 1, 30,
   'How many of the 30 tracks you have finished.'),
  ('tandem', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'tandem_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three on each track.'),
  ('tandem', 'road', 3, 'Longest Long Road', '🛣️', 'metres', 1, 0, false, 'tandem_saves', 'stash', array['board','road'], 'max', 1, 20000,
   'The furthest you have driven on one Long Road.'),
  ('tandem', 'fast', 4, 'Fastest First Drive', '⏱️', 'seconds', 0.001, 1, true, 'tandem_saves', 'stash', array['board','fast'], 'min', 15000, 3600000,
   'Your fastest time on track 1, First Drive.');

insert into public.achievement_measures (measure)
values ('tandem_finishes'), ('tandem_finish_days'), ('tandem_friends'), ('tandem_maths_right'), ('tandem_wheels'), ('tandem_stars'), ('tandem_swaps'), ('tandem_big'), ('tandem_trips');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('tandem-first', 'tandem', 'Learner Plates', '🔑', 'tandem_finishes', 1, 1, 'Finish your first drive.', 1),
  ('tandem-friend1', 'tandem', 'Car Buddies', '🤝', 'tandem_friends', 1, 2, 'Finish a drive with a friend.', 1),
  ('tandem-right30', 'tandem', 'Turbo Brains', '💨', 'tandem_maths_right', 30, 3, 'Get 30 turbo questions right.', 2),
  ('tandem-wheels15', 'tandem', 'Wheel Hunters', '🛞', 'tandem_wheels', 15, 4, 'Get 15 golden wheels with a friend.', 2),
  ('tandem-stars20', 'tandem', 'Star Drivers', '⭐', 'tandem_stars', 20, 5, 'Win 20 stars with a friend.', 2),
  ('tandem-swaps15', 'tandem', 'Seat Swappers', '🔄', 'tandem_swaps', 15, 6, 'Swap jobs 15 times with a friend.', 2),
  ('tandem-trips5', 'tandem', 'Road Trippers', '🛣️', 'tandem_trips', 5, 7, 'Finish 5 Long Roads with a friend.', 2),
  ('tandem-big2', 'tandem', 'Rally Winners', '🚩', 'tandem_big', 2, 8, 'Finish 2 world finales with a friend.', 3),
  ('tandem-days10', 'tandem', 'Driving Days', '📅', 'tandem_finish_days', 10, 9, 'Finish a drive on 10 different days.', 3),
  ('tandem-finish80', 'tandem', 'Tandem Legend', '👑', 'tandem_finishes', 80, 10, 'Finish 80 drives.', 3);

-- Class quests: the shared watcher already adds `tandem_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('tandem-daily', 'tandem_enabled', 1000, 'days', 'tandem_finishes', 2),
  ('tandem-total', 'tandem_enabled', 1001, 'total', 'tandem_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('tandem-trophy', 'tandem', 'Golden Steering Wheel', 'Finish a drive on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.tandem_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'tandem-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Tandem Drift trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger tandem_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'tandem') execute function public.tandem_save_trophies();

create function public.teacher_tandem_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.tandem_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_tandem(boolean, uuid), public.tandem_counts(uuid), public.tandem_point_rules(), public.tandem_players_list(),
  public.tandem_last_played(uuid), public.tandem_save_trophies(), public.teacher_tandem_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_tandem(boolean, uuid), public.teacher_tandem_student(uuid) to authenticated;

-- New tracks each day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''tandem'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''tandem''']]);

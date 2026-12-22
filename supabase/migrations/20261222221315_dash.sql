-- Delivery Dash (id dash), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column dash_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('dash', 'dash_enabled');

create function public.teacher_set_dash(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Delivery Dash setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set dash_enabled = teacher_set_dash.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.dash_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'dash';
revoke all on public.dash_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.dash_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'dash_finishes', coalesce(max(t.finishes), 0), 'dash_finish_days', coalesce(max(t.finish_days), 0),
    'dash_friends', coalesce(max(t.friends), 0), 'dash_friend_wins', coalesce(max(t.friend_wins), 0),
    'dash_maths_right', coalesce(max(t.right_count), 0),
    'dash_gates', coalesce(max((t.sums->>'gates')::integer), 0), 'dash_parcels', coalesce(max((t.sums->>'parcels')::integer), 0),
    'dash_tricks', coalesce(max((t.sums->>'tricks')::integer), 0))
  from public.dash_saves t where t.player = who
$$;

create function public.dash_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.dash_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.dash_saves t
$$;

create function public.dash_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.dash_saves t where t.player = dash_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('dash', 'dash_enabled', 'public.dash_counts(uuid)', 'public.dash_point_rules()',
  'public.dash_players_list()', null, 'public.dash_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('dash', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'dash_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('dash', 'rivals', 2, 'Rivals beaten', '🚕', 'rivals', 1, 0, false, 'dash_saves', 'stash', array['board','rivals'], 'max', 1, 20,
   'How many of the 20 rivals on Bay Road you have beaten.'),
  ('dash', 'fast', 3, 'Fastest Gate Race', '🏁', 'seconds', 1, 1, true, 'dash_saves', 'stash', array['board','fast'], 'max', 10, 240,
   'Your quickest drive through all 8 gates.'),
  ('dash', 'show', 4, 'Best Stunt Show', '🤸', 'points', 1, 0, false, 'dash_saves', 'stash', array['board','show'], 'max', 1, 300000,
   'Your most points in one Stunt Show.');

insert into public.achievement_measures (measure)
values ('dash_finishes'), ('dash_finish_days'), ('dash_friends'), ('dash_friend_wins'), ('dash_maths_right'), ('dash_gates'), ('dash_parcels'), ('dash_tricks');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('dash-first', 'dash', 'Learner Driver', '🎉', 'dash_finishes', 1, 1, 'Finish your first match.', 1),
  ('dash-friend1', 'dash', 'Road Buddies', '🤝', 'dash_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('dash-right30', 'dash', 'Full Tank', '⛽', 'dash_maths_right', 30, 3, 'Get 30 fuel stop questions right.', 2),
  ('dash-gates60', 'dash', 'Gate Crasher', '🏁', 'dash_gates', 60, 4, 'Drive through 60 gates in matches with friends.', 2),
  ('dash-parcels15', 'dash', 'Special Delivery', '📦', 'dash_parcels', 15, 5, 'Deliver 15 parcels in matches with friends.', 2),
  ('dash-tricks25', 'dash', 'Stunt Star', '🤸', 'dash_tricks', 25, 6, 'Land 25 tricks in matches with friends.', 2),
  ('dash-wins5', 'dash', 'Street Champ', '🏅', 'dash_friend_wins', 5, 7, 'Win 5 matches against friends.', 2),
  ('dash-days10', 'dash', 'Daily Round', '📅', 'dash_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('dash-finish80', 'dash', 'City Legend', '👑', 'dash_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `dash_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('dash-daily', 'dash_enabled', 890, 'days', 'dash_finishes', 2),
  ('dash-total', 'dash_enabled', 891, 'total', 'dash_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('dash-trophy', 'dash', 'Golden Taxi Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.dash_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'dash-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Delivery Dash trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger dash_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'dash') execute function public.dash_save_trophies();

create function public.teacher_dash_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.dash_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_dash(boolean, uuid), public.dash_counts(uuid), public.dash_point_rules(), public.dash_players_list(),
  public.dash_last_played(uuid), public.dash_save_trophies(), public.teacher_dash_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_dash(boolean, uuid), public.teacher_dash_student(uuid) to authenticated;

-- One new rival a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''dash'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''dash''']]);

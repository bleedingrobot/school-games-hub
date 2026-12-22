-- Maze Duel (id mazeduel), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column mazeduel_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('mazeduel', 'mazeduel_enabled');

create function public.teacher_set_mazeduel(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Maze Duel setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set mazeduel_enabled = teacher_set_mazeduel.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.mazeduel_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'mazeduel';
revoke all on public.mazeduel_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what shared/mazeduel/duo.ts's over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.mazeduel_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'mazeduel_finishes', coalesce(max(t.finishes), 0), 'mazeduel_finish_days', coalesce(max(t.finish_days), 0),
    'mazeduel_friends', coalesce(max(t.friends), 0), 'mazeduel_friend_wins', coalesce(max(t.friend_wins), 0),
    'mazeduel_maths_right', coalesce(max(t.right_count), 0),
    'mazeduel_jams', coalesce(max((t.sums->>'jams')::integer), 0), 'mazeduel_gems', coalesce(max((t.sums->>'gems')::integer), 0))
  from public.mazeduel_saves t where t.player = who
$$;

create function public.mazeduel_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.mazeduel_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.mazeduel_saves t
$$;

create function public.mazeduel_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.mazeduel_saves t where t.player = mazeduel_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('mazeduel', 'mazeduel_enabled', 'public.mazeduel_counts(uuid)', 'public.mazeduel_point_rules()',
  'public.mazeduel_players_list()', null, 'public.mazeduel_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('mazeduel', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'mazeduel_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('mazeduel', 'mazes', 2, 'Mazes won', '🗝️', 'mazes', 1, 0, false, 'mazeduel_saves', 'stash', array['mazes'], 'max', 1, 100000,
   'Every maze where you were first through the gate.'),
  ('mazeduel', 'fast', 3, 'Fastest first maze', '⚡', 'seconds', 0.001, 1, true, 'mazeduel_saves', 'stash', array['fast'], 'max', 5, 90,
   'Your quickest win in the first maze on Maze Road, which is the same for everyone.'),
  ('mazeduel', 'days', 4, 'Mazes of the Day won', '📅', 'mazes', 1, 0, false, 'mazeduel_saves', 'stash', array['days'], 'max', 1, 10000,
   'How many different days you have won the Maze of the Day.');

insert into public.achievement_measures (measure)
values ('mazeduel_finishes'), ('mazeduel_finish_days'), ('mazeduel_friends'), ('mazeduel_friend_wins'), ('mazeduel_maths_right'), ('mazeduel_jams'), ('mazeduel_gems');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('mazeduel-first', 'mazeduel', 'First Dash', '🗝️', 'mazeduel_finishes', 1, 1, 'Finish your first match.', 1),
  ('mazeduel-friend1', 'mazeduel', 'Lost Together', '🤝', 'mazeduel_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('mazeduel-right30', 'mazeduel', 'Full Bag', '🎒', 'mazeduel_maths_right', 30, 3, 'Get 30 bag questions right.', 2),
  ('mazeduel-jams10', 'mazeduel', 'Jam Trap', '🍓', 'mazeduel_jams', 10, 4, 'Get friends stuck in your jam 10 times.', 2),
  ('mazeduel-gems5', 'mazeduel', 'Diamond Hunter', '💎', 'mazeduel_gems', 5, 5, 'Find 5 diamonds in races with friends.', 2),
  ('mazeduel-wins5', 'mazeduel', 'Maze Master', '🏅', 'mazeduel_friend_wins', 5, 6, 'Win 5 matches against friends.', 2),
  ('mazeduel-finish25', 'mazeduel', 'Always Running', '👟', 'mazeduel_finishes', 25, 7, 'Finish 25 matches.', 2),
  ('mazeduel-days10', 'mazeduel', 'Maze Days', '📅', 'mazeduel_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('mazeduel-finish80', 'mazeduel', 'Maze Legend', '👑', 'mazeduel_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `mazeduel_finishes` for every round. This game's rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('mazeduel-daily', 'mazeduel_enabled', 960, 'days', 'mazeduel_finishes', 2),
  ('mazeduel-total', 'mazeduel_enabled', 961, 'total', 'mazeduel_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('mazeduel-trophy', 'mazeduel', 'Golden Key Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.mazeduel_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'mazeduel-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Maze Duel trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger mazeduel_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'mazeduel') execute function public.mazeduel_save_trophies();

create function public.teacher_mazeduel_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.mazeduel_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_mazeduel(boolean, uuid), public.mazeduel_counts(uuid), public.mazeduel_point_rules(), public.mazeduel_players_list(),
  public.mazeduel_last_played(uuid), public.mazeduel_save_trophies(), public.teacher_mazeduel_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_mazeduel(boolean, uuid), public.teacher_mazeduel_student(uuid) to authenticated;

-- Two new rivals a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''mazeduel'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''mazeduel''']]);

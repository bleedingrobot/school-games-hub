-- Penalty Shootout (id penalty), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column penalty_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('penalty', 'penalty_enabled');

create function public.teacher_set_penalty(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Penalty Shootout setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set penalty_enabled = teacher_set_penalty.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.penalty_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'penalty';
revoke all on public.penalty_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.penalty_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'penalty_finishes', coalesce(max(t.finishes), 0), 'penalty_finish_days', coalesce(max(t.finish_days), 0),
    'penalty_friends', coalesce(max(t.friends), 0), 'penalty_friend_wins', coalesce(max(t.friend_wins), 0),
    'penalty_maths_right', coalesce(max(t.right_count), 0),
    'penalty_power_maths_right', coalesce(max((t.won->>'power')::integer), 0),
    'penalty_look_maths_right', coalesce(max((t.won->>'look')::integer), 0),
    'penalty_saves', coalesce(max((t.sums->>'saves')::integer), 0))
  from public.penalty_saves t where t.player = who
$$;

create function public.penalty_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.penalty_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.penalty_saves t
$$;

create function public.penalty_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.penalty_saves t where t.player = penalty_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('penalty', 'penalty_enabled', 'public.penalty_counts(uuid)', 'public.penalty_point_rules()',
  'public.penalty_players_list()', null, 'public.penalty_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('penalty', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'penalty_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('penalty', 'streak', 2, 'Longest Streak Run', '🔥', 'kicks', 1, 0, false, 'penalty_saves', 'stash', array['streak'], 'max', 1, 100000,
   'Your best score in one Streak Run.'),
  ('penalty', 'saves', 3, 'Kicks saved', '🧤', 'saves', 1, 0, false, 'penalty_saves', 'stash', array['saves'], 'max', 1, 1000000,
   'Every kick you have saved, against rivals and friends.'),
  ('penalty', 'stars', 4, 'Cup stars', '⭐', 'stars', 1, 0, false, 'penalty_saves', 'stash', array['stars'], 'max', 1, 60,
   'Stars won from the 20 Cup rivals.');

insert into public.achievement_measures (measure)
values ('penalty_finishes'), ('penalty_finish_days'), ('penalty_friends'), ('penalty_friend_wins'), ('penalty_maths_right'),
  ('penalty_power_maths_right'), ('penalty_look_maths_right'), ('penalty_saves');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('penalty-first', 'penalty', 'First Kick', '⚽', 'penalty_finishes', 1, 1, 'Finish your first match.', 1),
  ('penalty-friend1', 'penalty', 'Fair Play', '🤝', 'penalty_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('penalty-power10', 'penalty', 'Power Up', '🚀', 'penalty_power_maths_right', 10, 3, 'Win power with 10 right answers.', 1),
  ('penalty-look3', 'penalty', 'New Kit', '👕', 'penalty_look_maths_right', 3, 4, 'Win 3 things to wear.', 1),
  ('penalty-finish25', 'penalty', 'Regular Player', '🥅', 'penalty_finishes', 25, 5, 'Finish 25 matches.', 2),
  ('penalty-wins3', 'penalty', 'I Knew It!', '😎', 'penalty_friend_wins', 3, 6, 'Win 3 matches against friends.', 2),
  ('penalty-saves15', 'penalty', 'Safe Hands', '🧤', 'penalty_saves', 15, 7, 'Save 15 kicks from friends.', 2),
  ('penalty-days10', 'penalty', 'Match Fit', '📅', 'penalty_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('penalty-wins15', 'penalty', 'Mind Reader', '👑', 'penalty_friend_wins', 15, 9, 'Win 15 matches against friends.', 3),
  ('penalty-look20', 'penalty', 'Dressed to Win', '🌟', 'penalty_look_maths_right', 20, 10, 'Win 20 things to wear.', 3);

-- Class quests: the shared watcher already adds `penalty_finishes` for every match. This game's rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('penalty-daily', 'penalty_enabled', 846, 'days', 'penalty_finishes', 2),
  ('penalty-total', 'penalty_enabled', 847, 'total', 'penalty_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('penalty-trophy', 'penalty', 'Golden Gloves Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, 846);

create function public.penalty_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'penalty-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Penalty Shootout trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger penalty_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'penalty') execute function public.penalty_save_trophies();

create function public.teacher_penalty_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.penalty_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_penalty(boolean, uuid), public.penalty_counts(uuid), public.penalty_point_rules(), public.penalty_players_list(),
  public.penalty_last_played(uuid), public.penalty_save_trophies(), public.teacher_penalty_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_penalty(boolean, uuid), public.teacher_penalty_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''penalty'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''penalty''']]);

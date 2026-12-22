-- Dodgeball Duel (id dodge), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column dodge_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('dodge', 'dodge_enabled');

create function public.teacher_set_dodge(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Dodgeball Duel setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set dodge_enabled = teacher_set_dodge.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.dodge_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'dodge';
revoke all on public.dodge_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.dodge_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'dodge_finishes', coalesce(max(t.finishes), 0), 'dodge_finish_days', coalesce(max(t.finish_days), 0),
    'dodge_friends', coalesce(max(t.friends), 0), 'dodge_friend_wins', coalesce(max(t.friend_wins), 0),
    'dodge_maths_right', coalesce(max(t.right_count), 0),
    'dodge_outs', coalesce(max((t.sums->>'outs')::integer), 0), 'dodge_catches', coalesce(max((t.sums->>'catches')::integer), 0))
  from public.dodge_saves t where t.player = who
$$;

create function public.dodge_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.dodge_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.dodge_saves t
$$;

create function public.dodge_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.dodge_saves t where t.player = dodge_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('dodge', 'dodge_enabled', 'public.dodge_counts(uuid)', 'public.dodge_point_rules()',
  'public.dodge_players_list()', null, 'public.dodge_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('dodge', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'dodge_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('dodge', 'teams', 2, 'Teams beaten', '🏐', 'teams', 1, 0, false, 'dodge_saves', 'stash', array['board','teams'], 'max', 1, 20,
   'How many of the 20 teams in the League you have beaten.'),
  ('dodge', 'outs', 3, 'Most out in a match', '🎯', 'players', 1, 0, false, 'dodge_saves', 'stash', array['board','outs'], 'max', 1, 60,
   'The most players you have got out yourself in one League match.'),
  ('dodge', 'fast', 4, 'Fastest match won', '⚡', 'seconds', 1, 1, true, 'dodge_saves', 'stash', array['board','fast'], 'max', 8, 240,
   'Your quickest win against a League team, counting only the seconds of play.');

insert into public.achievement_measures (measure)
values ('dodge_finishes'), ('dodge_finish_days'), ('dodge_friends'), ('dodge_friend_wins'), ('dodge_maths_right'), ('dodge_outs'), ('dodge_catches');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('dodge-first', 'dodge', 'First Whistle', '🎉', 'dodge_finishes', 1, 1, 'Finish your first match.', 1),
  ('dodge-friend1', 'dodge', 'Team Talk', '🤝', 'dodge_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('dodge-wins3', 'dodge', 'Friendly Rival', '🏅', 'dodge_friend_wins', 3, 3, 'Win 3 matches against friends.', 2),
  ('dodge-outs20', 'dodge', 'Sharp Shooter', '🎯', 'dodge_outs', 20, 4, 'Get 20 players out in matches with friends.', 2),
  ('dodge-catch5', 'dodge', 'Safe Hands', '🧤', 'dodge_catches', 5, 5, 'Catch 5 balls in matches with friends.', 2),
  ('dodge-finish25', 'dodge', 'Court Regular', '👟', 'dodge_finishes', 25, 6, 'Finish 25 matches.', 2),
  ('dodge-days10', 'dodge', 'Ten Day Team', '📅', 'dodge_finish_days', 10, 7, 'Finish a match on 10 different days.', 3),
  ('dodge-friends25', 'dodge', 'Court Crew', '📣', 'dodge_friends', 25, 8, 'Finish 25 matches with friends.', 3),
  ('dodge-finish100', 'dodge', 'Dodgeball Legend', '👑', 'dodge_finishes', 100, 9, 'Finish 100 matches.', 3);

-- Class quests: the shared watcher already adds `dodge_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('dodge-daily', 'dodge_enabled', 930, 'days', 'dodge_finishes', 2),
  ('dodge-total', 'dodge_enabled', 931, 'total', 'dodge_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('dodge-trophy', 'dodge', 'Golden Dodgeball Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.dodge_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'dodge-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Dodgeball Duel trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger dodge_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'dodge') execute function public.dodge_save_trophies();

create function public.teacher_dodge_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.dodge_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_dodge(boolean, uuid), public.dodge_counts(uuid), public.dodge_point_rules(), public.dodge_players_list(),
  public.dodge_last_played(uuid), public.dodge_save_trophies(), public.teacher_dodge_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_dodge(boolean, uuid), public.teacher_dodge_student(uuid) to authenticated;

-- One new team a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''dodge'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''dodge''']]);

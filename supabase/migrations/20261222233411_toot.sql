-- Toot Together (id toot), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column toot_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('toot', 'toot_enabled');

create function public.teacher_set_toot(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Toot Together setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set toot_enabled = teacher_set_toot.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.toot_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'toot';
revoke all on public.toot_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.toot_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'toot_finishes', coalesce(max(t.finishes), 0), 'toot_finish_days', coalesce(max(t.finish_days), 0),
    'toot_friends', coalesce(max(t.friends), 0), 'toot_maths_right', coalesce(max(t.right_count), 0),
    'toot_ducks', coalesce(max((t.sums->>'ducks')::integer), 0), 'toot_syncs', coalesce(max((t.sums->>'syncs')::integer), 0),
    'toot_clean', coalesce(max((t.sums->>'clean')::integer), 0), 'toot_wilds', coalesce(max((t.sums->>'wilds')::integer), 0))
  from public.toot_saves t where t.player = who
$$;

create function public.toot_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.toot_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.toot_saves t
$$;

create function public.toot_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.toot_saves t where t.player = toot_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('toot', 'toot_enabled', 'public.toot_counts(uuid)', 'public.toot_point_rules()',
  'public.toot_players_list()', null, 'public.toot_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('toot', 'levels', 1, 'Levels finished', '🛟', 'levels', 1, 0, false, 'toot_saves', 'stash', array['board','levels'], 'max', 1, 24,
   'How many of the 24 levels you have finished.'),
  ('toot', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'toot_saves', 'stash', array['board','stars'], 'max', 1, 72,
   'The stars you have won, up to three on each level.'),
  ('toot', 'wild', 3, 'Longest Wild River', '🌊', 'm', 1, 0, false, 'toot_saves', 'stash', array['board','wild'], 'max', 1, 20000,
   'The furthest you have got down Wild River in one go.'),
  ('toot', 'ducks', 4, 'Golden ducks', '🦆', 'ducks', 1, 0, false, 'toot_saves', 'stash', array['board','ducks'], 'max', 1, 72,
   'The golden ducks you have got, up to three on each level.');

insert into public.achievement_measures (measure)
values ('toot_finishes'), ('toot_finish_days'), ('toot_friends'), ('toot_maths_right'), ('toot_ducks'), ('toot_syncs'), ('toot_clean'), ('toot_wilds');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('toot-first', 'toot', 'First Splash', '🎉', 'toot_finishes', 1, 1, 'Finish your first river.', 1),
  ('toot-friend1', 'toot', 'Raft Mates', '🤝', 'toot_friends', 1, 2, 'Finish a river with a friend.', 1),
  ('toot-right30', 'toot', 'Bubble Wrap', '🫧', 'toot_maths_right', 30, 3, 'Get 30 raft questions right.', 2),
  ('toot-ducks15', 'toot', 'Duck Hunters', '🦆', 'toot_ducks', 15, 4, 'Get 15 golden ducks with a friend.', 2),
  ('toot-syncs30', 'toot', 'Toot Duet', '🎵', 'toot_syncs', 30, 5, 'Do 30 Toot Syncs with a friend.', 2),
  ('toot-clean3', 'toot', 'Not a Scratch', '✨', 'toot_clean', 3, 6, 'Finish 3 levels with a friend and never pop.', 2),
  ('toot-finish25', 'toot', 'River Regular', '🦛', 'toot_finishes', 25, 7, 'Finish 25 rivers.', 2),
  ('toot-wild5', 'toot', 'Wild Ones', '🌊', 'toot_wilds', 5, 8, 'Ride Wild River 5 times with a friend.', 3),
  ('toot-days10', 'toot', 'Raft Days', '📅', 'toot_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('toot-finish80', 'toot', 'River Legend', '👑', 'toot_finishes', 80, 10, 'Finish 80 rivers.', 3);

-- Class quests: the shared watcher already adds `toot_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('toot-daily', 'toot_enabled', 1010, 'days', 'toot_finishes', 2),
  ('toot-total', 'toot_enabled', 1011, 'total', 'toot_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('toot-trophy', 'toot', 'Golden Raft Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.toot_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'toot-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Toot Together trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger toot_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'toot') execute function public.toot_save_trophies();

create function public.teacher_toot_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.toot_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_toot(boolean, uuid), public.toot_counts(uuid), public.toot_point_rules(), public.toot_players_list(),
  public.toot_last_played(uuid), public.toot_save_trophies(), public.teacher_toot_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_toot(boolean, uuid), public.teacher_toot_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''toot'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''toot''']]);

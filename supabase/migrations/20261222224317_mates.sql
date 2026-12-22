-- Magnet Mates (id mates), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column mates_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('mates', 'mates_enabled');

create function public.teacher_set_mates(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Magnet Mates setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set mates_enabled = teacher_set_mates.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.mates_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'mates';
revoke all on public.mates_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.mates_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'mates_finishes', coalesce(max(t.finishes), 0), 'mates_finish_days', coalesce(max(t.finish_days), 0),
    'mates_friends', coalesce(max(t.friends), 0), 'mates_maths_right', coalesce(max(t.right_count), 0),
    'mates_bolts', coalesce(max((t.sums->>'bolts')::integer), 0), 'mates_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'mates_big', coalesce(max((t.sums->>'big')::integer), 0), 'mates_rushes', coalesce(max((t.sums->>'rushes')::integer), 0))
  from public.mates_saves t where t.player = who
$$;

create function public.mates_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.mates_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.mates_saves t
$$;

create function public.mates_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.mates_saves t where t.player = mates_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('mates', 'mates_enabled', 'public.mates_counts(uuid)', 'public.mates_point_rules()',
  'public.mates_players_list()', null, 'public.mates_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('mates', 'levels', 1, 'Levels finished', '🧲', 'levels', 1, 0, false, 'mates_saves', 'stash', array['board','levels'], 'max', 1, 30,
   'How many of the 30 levels you have finished.'),
  ('mates', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'mates_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three on each level.'),
  ('mates', 'rush', 3, 'Longest Mate Rush', '🏃', 'stages', 1, 0, false, 'mates_saves', 'stash', array['board','rush'], 'max', 1, 36,
   'The most stages you have got through in one Mate Rush.'),
  ('mates', 'bolts', 4, 'Golden bolts', '🔩', 'bolts', 1, 0, false, 'mates_saves', 'stash', array['board','bolts'], 'max', 1, 90,
   'The golden bolts you have found, up to three on each level.');

insert into public.achievement_measures (measure)
values ('mates_finishes'), ('mates_finish_days'), ('mates_friends'), ('mates_maths_right'), ('mates_bolts'), ('mates_stars'), ('mates_big'), ('mates_rushes');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('mates-first', 'mates', 'First Click', '🎉', 'mates_finishes', 1, 1, 'Finish your first level or rush.', 1),
  ('mates-friend1', 'mates', 'Magnet Pals', '🤝', 'mates_friends', 1, 2, 'Finish a level or rush with a friend.', 1),
  ('mates-right30', 'mates', 'Bubble Blower', '🫧', 'mates_maths_right', 30, 3, 'Get 30 bubble questions right.', 2),
  ('mates-bolts15', 'mates', 'Bolt Hunters', '🔩', 'mates_bolts', 15, 4, 'Get 15 golden bolts with a friend.', 2),
  ('mates-stars20', 'mates', 'Team Stars', '⭐', 'mates_stars', 20, 5, 'Win 20 stars with a friend.', 2),
  ('mates-rush5', 'mates', 'Rush Crew', '🏃', 'mates_rushes', 5, 6, 'Finish 5 Mate Rushes with a friend.', 2),
  ('mates-finish25', 'mates', 'Robot Regular', '🤖', 'mates_finishes', 25, 7, 'Finish 25 levels or rushes.', 2),
  ('mates-big2', 'mates', 'Grand Finish', '🏰', 'mates_big', 2, 8, 'Finish 2 world finales with a friend.', 3),
  ('mates-days10', 'mates', 'Mate Days', '📅', 'mates_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('mates-finish80', 'mates', 'Magnet Legend', '👑', 'mates_finishes', 80, 10, 'Finish 80 levels or rushes.', 3);

-- Class quests: the shared watcher already adds `mates_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('mates-daily', 'mates_enabled', 970, 'days', 'mates_finishes', 2),
  ('mates-total', 'mates_enabled', 971, 'total', 'mates_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('mates-trophy', 'mates', 'Golden Magnet Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.mates_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'mates-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Magnet Mates trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger mates_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'mates') execute function public.mates_save_trophies();

create function public.teacher_mates_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.mates_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_mates(boolean, uuid), public.mates_counts(uuid), public.mates_point_rules(), public.mates_players_list(),
  public.mates_last_played(uuid), public.mates_save_trophies(), public.teacher_mates_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_mates(boolean, uuid), public.teacher_mates_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''mates'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''mates''']]);

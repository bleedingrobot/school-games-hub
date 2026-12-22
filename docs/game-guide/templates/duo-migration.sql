-- <Name> (id <id>), a <two-player | co-op> game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222204135_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.
-- Replace <id> (in names of functions and columns, - becomes _), <Name>, the goals and the pictures.

-- The switch, on for every class.
alter table public.app_settings add column <id>_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('<id>', '<id>_enabled');

create function public.teacher_set_<id>(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown <Name> setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set <id>_enabled = teacher_set_<id>.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.<id>_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = '<id>';
revoke all on public.<id>_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.<id>_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    '<id>_finishes', coalesce(max(t.finishes), 0), '<id>_finish_days', coalesce(max(t.finish_days), 0),
    '<id>_friends', coalesce(max(t.friends), 0), '<id>_friend_wins', coalesce(max(t.friend_wins), 0),
    '<id>_maths_right', coalesce(max(t.right_count), 0))
  from public.<id>_saves t where t.player = who
$$;

create function public.<id>_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.<id>_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.<id>_saves t
$$;

create function public.<id>_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.<id>_saves t where t.player = <id>_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('<id>', '<id>_enabled', 'public.<id>_counts(uuid)', 'public.<id>_point_rules()',
  'public.<id>_players_list()', null, 'public.<id>_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('<id>', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, '<id>_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('<id>', 'best', 2, 'Best score', '🎯', 'points', 1, 0, false, '<id>_saves', 'stash', array['best'], 'max', 1, 1000000,
   'Your top score in one go.');

insert into public.achievement_measures (measure)
values ('<id>_finishes'), ('<id>_finish_days'), ('<id>_friends'), ('<id>_friend_wins'), ('<id>_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('<id>-first', '<id>', 'First Go', '🎉', '<id>_finishes', 1, 1, 'Finish your first go.', 1),
  ('<id>-friend1', '<id>', 'Better Together', '🤝', '<id>_friends', 1, 2, 'Finish a match with a friend.', 1);

-- Class quests: the shared watcher already adds `<id>_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('<id>-daily', '<id>_enabled', (select max(sort) + 1 from public.quest_kinds), 'days', '<id>_finishes', 2),
  ('<id>-total', '<id>_enabled', (select max(sort) + 2 from public.quest_kinds), 'total', '<id>_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('<id>-trophy', '<id>', 'Golden <Thing> Trophy', 'Finish a go on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.<id>_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, '<id>-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a <Name> trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger <id>_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = '<id>') execute function public.<id>_save_trophies();

create function public.teacher_<id>_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.<id>_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_<id>(boolean, uuid), public.<id>_counts(uuid), public.<id>_point_rules(), public.<id>_players_list(),
  public.<id>_last_played(uuid), public.<id>_save_trophies(), public.teacher_<id>_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_<id>(boolean, uuid), public.teacher_<id>_student(uuid) to authenticated;

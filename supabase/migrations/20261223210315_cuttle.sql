-- Cuttle Cove (id cuttle), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column cuttle_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('cuttle', 'cuttle_enabled');

create function public.teacher_set_cuttle(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Cuttle Cove setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set cuttle_enabled = teacher_set_cuttle.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.cuttle_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'cuttle';
revoke all on public.cuttle_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.cuttle_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'cuttle_finishes', coalesce(max(t.finishes), 0), 'cuttle_finish_days', coalesce(max(t.finish_days), 0),
    'cuttle_friends', coalesce(max(t.friends), 0), 'cuttle_friend_wins', coalesce(max(t.friend_wins), 0),
    'cuttle_maths_right', coalesce(max(t.right_count), 0),
    'cuttle_pearl_maths_right', coalesce(max((t.won->>'pearls')::integer), 0), 'cuttle_air_maths_right', coalesce(max((t.won->>'air')::integer), 0),
    'cuttle_scuttled', coalesce(max((t.sums->>'scuttled')::integer), 0))
  from public.cuttle_saves t where t.player = who
$$;

create function public.cuttle_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.cuttle_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.cuttle_saves t
$$;

create function public.cuttle_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.cuttle_saves t where t.player = cuttle_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('cuttle', 'cuttle_enabled', 'public.cuttle_counts(uuid)', 'public.cuttle_point_rules()',
  'public.cuttle_players_list()', null, 'public.cuttle_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, hour, about)
values
  ('cuttle', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'cuttle_saves', 'friend_wins', '{}', 'max', 1, 100000, 120,
   'Matches you have won against a friend.'),
  ('cuttle', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'cuttle_saves', 'stash', array['total'], 'max', 1, 72, null,
   'Stars won from the 24 rivals, three from each.'),
  ('cuttle', 'deep', 3, 'Deepest dive', '🤿', 'metres', 100, 0, false, 'cuttle_saves', 'stash', array['deep'], 'max', 1, 999, 160,
   'How far down you have been on one Deep Dive.'),
  ('cuttle', 'quick', 4, 'Fastest win', '⚡', 'turns', 1, 0, true, 'cuttle_saves', 'stash', array['quick'], 'min', 3, 99, null,
   'The fewest turns you have needed to beat a rival.');

insert into public.achievement_measures (measure)
values ('cuttle_finishes'), ('cuttle_finish_days'), ('cuttle_friends'), ('cuttle_friend_wins'), ('cuttle_maths_right'),
  ('cuttle_pearl_maths_right'), ('cuttle_air_maths_right'), ('cuttle_scuttled');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('cuttle-first', 'cuttle', 'First Deal', '🎴', 'cuttle_finishes', 1, 1, 'Finish your first match.', 1),
  ('cuttle-friend1', 'cuttle', 'Table for Two', '🤝', 'cuttle_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('cuttle-pearls30', 'cuttle', 'Pearl Diver', '🦪', 'cuttle_pearl_maths_right', 30, 3, 'Get 30 pearl questions right.', 2),
  ('cuttle-air5', 'cuttle', 'Deep Breath', '🫧', 'cuttle_air_maths_right', 5, 4, 'Win back 5 breaths of air on the Deep Dive.', 2),
  ('cuttle-scuttled15', 'cuttle', 'Super Scuttler', '💥', 'cuttle_scuttled', 15, 5, 'Scuttle 15 cards in matches with friends.', 2),
  ('cuttle-wins5', 'cuttle', 'Friendly Shark', '🏅', 'cuttle_friend_wins', 5, 6, 'Win 5 matches with friends.', 2),
  ('cuttle-finish25', 'cuttle', 'Card Collector', '🐚', 'cuttle_finishes', 25, 7, 'Finish 25 matches.', 2),
  ('cuttle-days10', 'cuttle', 'High Tide', '📅', 'cuttle_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('cuttle-finish80', 'cuttle', 'Ruler of the Cove', '👑', 'cuttle_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `cuttle_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('cuttle-daily', 'cuttle_enabled', 1082, 'days', 'cuttle_finishes', 2),
  ('cuttle-total', 'cuttle_enabled', 1083, 'total', 'cuttle_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cuttle-trophy', 'cuttle', 'Golden Cuttlefish', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.cuttle_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'cuttle-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Cuttle Cove trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger cuttle_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'cuttle') execute function public.cuttle_save_trophies();

create function public.teacher_cuttle_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.cuttle_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_cuttle(boolean, uuid), public.cuttle_counts(uuid), public.cuttle_point_rules(), public.cuttle_players_list(),
  public.cuttle_last_played(uuid), public.cuttle_save_trophies(), public.teacher_cuttle_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_cuttle(boolean, uuid), public.teacher_cuttle_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''cuttle'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''cuttle''']]);

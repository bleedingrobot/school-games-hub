-- Tower Tussle (id tussle), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column tussle_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('tussle', 'tussle_enabled');

create function public.teacher_set_tussle(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Tower Tussle setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set tussle_enabled = teacher_set_tussle.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.tussle_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'tussle';
revoke all on public.tussle_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.tussle_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'tussle_finishes', coalesce(max(t.finishes), 0), 'tussle_finish_days', coalesce(max(t.finish_days), 0),
    'tussle_friends', coalesce(max(t.friends), 0), 'tussle_friend_wins', coalesce(max(t.friend_wins), 0),
    'tussle_maths_right', coalesce(max(t.right_count), 0),
    'tussle_star_maths_right', coalesce(max((t.won->>'stars')::integer), 0), 'tussle_mend_maths_right', coalesce(max((t.won->>'mend')::integer), 0),
    'tussle_bumped', coalesce(max((t.sums->>'bumped')::integer), 0))
  from public.tussle_saves t where t.player = who
$$;

create function public.tussle_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.tussle_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.tussle_saves t
$$;

create function public.tussle_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.tussle_saves t where t.player = tussle_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('tussle', 'tussle_enabled', 'public.tussle_counts(uuid)', 'public.tussle_point_rules()',
  'public.tussle_players_list()', null, 'public.tussle_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('tussle', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'tussle_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('tussle', 'rivals', 2, 'Rivals beaten', '🏰', 'rivals', 1, 0, false, 'tussle_saves', 'stash', array['beaten'], 'max', 1, 20,
   'How many of the 20 rivals you have beaten.'),
  ('tussle', 'climb', 3, 'Highest Sky Climb', '☁️', 'floors', 1, 0, false, 'tussle_saves', 'stash', array['climb'], 'max', 1, 999,
   'The most floors you have won in one Sky Climb.'),
  ('tussle', 'bump', 4, 'Biggest bump', '🦏', 'blocks', 1, 0, false, 'tussle_saves', 'stash', array['bump'], 'max', 1, 199,
   'The most blocks you have knocked off in one round.');

insert into public.achievement_measures (measure)
values ('tussle_finishes'), ('tussle_finish_days'), ('tussle_friends'), ('tussle_friend_wins'), ('tussle_maths_right'),
  ('tussle_star_maths_right'), ('tussle_mend_maths_right'), ('tussle_bumped');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('tussle-first', 'tussle', 'First Bricks', '🏰', 'tussle_finishes', 1, 1, 'Finish your first match.', 1),
  ('tussle-friend1', 'tussle', 'Friendly Neighbours', '🤝', 'tussle_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('tussle-stars30', 'tussle', 'Star Stacker', '⭐', 'tussle_star_maths_right', 30, 3, 'Get 30 star questions right.', 2),
  ('tussle-mend5', 'tussle', 'Tower Fixer', '🔧', 'tussle_mend_maths_right', 5, 4, 'Mend your tower 5 times on the Sky Climb.', 2),
  ('tussle-bumped200', 'tussle', 'Big Bumper', '🦏', 'tussle_bumped', 200, 5, 'Knock off 200 blocks in matches with friends.', 2),
  ('tussle-wins5', 'tussle', 'Friendly Giant', '🏅', 'tussle_friend_wins', 5, 6, 'Win 5 matches with friends.', 2),
  ('tussle-finish25', 'tussle', 'Busy Builder', '🧱', 'tussle_finishes', 25, 7, 'Finish 25 matches.', 2),
  ('tussle-days10', 'tussle', 'Brick by Brick', '📅', 'tussle_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('tussle-finish80', 'tussle', 'Ruler of the Towers', '👑', 'tussle_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `tussle_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('tussle-daily', 'tussle_enabled', 1080, 'days', 'tussle_finishes', 2),
  ('tussle-total', 'tussle_enabled', 1081, 'total', 'tussle_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('tussle-trophy', 'tussle', 'Golden Tower Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.tussle_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'tussle-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Tower Tussle trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger tussle_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'tussle') execute function public.tussle_save_trophies();

create function public.teacher_tussle_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.tussle_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_tussle(boolean, uuid), public.tussle_counts(uuid), public.tussle_point_rules(), public.tussle_players_list(),
  public.tussle_last_played(uuid), public.tussle_save_trophies(), public.teacher_tussle_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_tussle(boolean, uuid), public.teacher_tussle_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''tussle'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''tussle''']]);

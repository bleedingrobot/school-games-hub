-- Capy Duel (id capy), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column capy_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('capy', 'capy_enabled');

create function public.teacher_set_capy(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Capy Duel setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set capy_enabled = teacher_set_capy.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.capy_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'capy';
revoke all on public.capy_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.capy_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'capy_finishes', coalesce(max(t.finishes), 0), 'capy_finish_days', coalesce(max(t.finish_days), 0),
    'capy_friends', coalesce(max(t.friends), 0), 'capy_friend_wins', coalesce(max(t.friend_wins), 0),
    'capy_maths_right', coalesce(max(t.right_count), 0),
    'capy_splash', coalesce(max((t.sums->>'splash')::integer), 0), 'capy_power', coalesce(max((t.sums->>'power')::integer), 0))
  from public.capy_saves t where t.player = who
$$;

create function public.capy_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.capy_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.capy_saves t
$$;

create function public.capy_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.capy_saves t where t.player = capy_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('capy', 'capy_enabled', 'public.capy_counts(uuid)', 'public.capy_point_rules()',
  'public.capy_players_list()', null, 'public.capy_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('capy', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'capy_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('capy', 'rivals', 2, 'Rivals beaten', '🐾', 'rivals', 1, 0, false, 'capy_saves', 'stash', array['board','rivals'], 'max', 1, 20,
   'How many of the 20 rivals on Hot Spring Road you have beaten.'),
  ('capy', 'streak', 3, 'Longest winning streak', '🔥', 'wins', 1, 0, false, 'capy_saves', 'stash', array['board','streak'], 'max', 1, 100000,
   'The most rivals you have beaten in a row without losing.'),
  ('capy', 'fast', 4, 'Fastest round', '⚡', 'seconds', 1, 1, true, 'capy_saves', 'stash', array['board','fast'], 'max', 1, 90,
   'Your quickest round won against a rival.');

insert into public.achievement_measures (measure)
values ('capy_finishes'), ('capy_finish_days'), ('capy_friends'), ('capy_friend_wins'), ('capy_maths_right'), ('capy_splash'), ('capy_power');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('capy-first', 'capy', 'First Bonk', '🎉', 'capy_finishes', 1, 1, 'Finish your first match.', 1),
  ('capy-friend1', 'capy', 'Pillow Pals', '🤝', 'capy_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('capy-right30', 'capy', 'Orange Stacker', '🍊', 'capy_maths_right', 30, 3, 'Get 30 snack break questions right.', 2),
  ('capy-splash5', 'capy', 'Splash Zone', '💦', 'capy_splash', 5, 4, 'Splash a friend into the water 5 times.', 2),
  ('capy-power15', 'capy', 'Power Pillow', '💥', 'capy_power', 15, 5, 'Land 15 power whacks on friends.', 2),
  ('capy-wins5', 'capy', 'Friendly Champ', '🏅', 'capy_friend_wins', 5, 6, 'Win 5 matches against friends.', 2),
  ('capy-finish25', 'capy', 'Hot Spring Regular', '🐾', 'capy_finishes', 25, 7, 'Finish 25 matches.', 2),
  ('capy-days10', 'capy', 'Capy Days', '📅', 'capy_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('capy-finish80', 'capy', 'Capy Legend', '👑', 'capy_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `capy_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('capy-daily', 'capy_enabled', (select max(sort) + 1 from public.quest_kinds), 'days', 'capy_finishes', 2),
  ('capy-total', 'capy_enabled', (select max(sort) + 2 from public.quest_kinds), 'total', 'capy_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('capy-trophy', 'capy', 'Golden Yuzu Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.capy_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'capy-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Capy Duel trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger capy_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'capy') execute function public.capy_save_trophies();

create function public.teacher_capy_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.capy_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_capy(boolean, uuid), public.capy_counts(uuid), public.capy_point_rules(), public.capy_players_list(),
  public.capy_last_played(uuid), public.capy_save_trophies(), public.teacher_capy_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_capy(boolean, uuid), public.teacher_capy_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''capy'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''capy''']]);

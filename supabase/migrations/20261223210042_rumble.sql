-- Rumblewild (id rumble), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column rumble_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('rumble', 'rumble_enabled');

create function public.teacher_set_rumble(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Rumblewild setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set rumble_enabled = teacher_set_rumble.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.rumble_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'rumble';
revoke all on public.rumble_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.rumble_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'rumble_finishes', coalesce(max(t.finishes), 0), 'rumble_finish_days', coalesce(max(t.finish_days), 0),
    'rumble_friends', coalesce(max(t.friends), 0), 'rumble_friend_wins', coalesce(max(t.friend_wins), 0),
    'rumble_maths_right', coalesce(max(t.right_count), 0),
    'rumble_spark_maths_right', coalesce(max((t.won->>'spark')::integer), 0), 'rumble_mend_maths_right', coalesce(max((t.won->>'mend')::integer), 0),
    'rumble_popped', coalesce(max((t.sums->>'popped')::integer), 0))
  from public.rumble_saves t where t.player = who
$$;

create function public.rumble_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.rumble_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.rumble_saves t
$$;

create function public.rumble_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.rumble_saves t where t.player = rumble_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('rumble', 'rumble_enabled', 'public.rumble_counts(uuid)', 'public.rumble_point_rules()',
  'public.rumble_players_list()', null, 'public.rumble_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('rumble', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'rumble_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Battles you have won against a friend.'),
  ('rumble', 'rivals', 2, 'Rivals beaten', '🃏', 'rivals', 1, 0, false, 'rumble_saves', 'stash', array['beaten'], 'max', 1, 25,
   'How many of the 25 rivals you have beaten.'),
  ('rumble', 'run', 3, 'Longest Wild Run', '🏞️', 'battles', 1, 0, false, 'rumble_saves', 'stash', array['best'], 'max', 1, 999,
   'The most battles you have won in a row on one Wild Run.'),
  ('rumble', 'bonk', 4, 'Biggest bonk', '💥', 'hearts', 1, 0, false, 'rumble_saves', 'stash', array['bonk'], 'max', 3, 100,
   'The most hearts one bonk of yours has taken.');

insert into public.achievement_measures (measure)
values ('rumble_finishes'), ('rumble_finish_days'), ('rumble_friends'), ('rumble_friend_wins'), ('rumble_maths_right'),
  ('rumble_spark_maths_right'), ('rumble_mend_maths_right'), ('rumble_popped');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('rumble-first', 'rumble', 'First Rumble', '🃏', 'rumble_finishes', 1, 1, 'Finish your first battle.', 1),
  ('rumble-friend1', 'rumble', 'Friendly Rumble', '🤝', 'rumble_friends', 1, 2, 'Finish a battle with a friend.', 1),
  ('rumble-spark30', 'rumble', 'Bright Spark', '✨', 'rumble_spark_maths_right', 30, 3, 'Win 30 extra sparks with right answers.', 2),
  ('rumble-mend5', 'rumble', 'Second Helping', '🍯', 'rumble_mend_maths_right', 5, 4, 'Get your hearts back 5 times on the Wild Run.', 2),
  ('rumble-popped40', 'rumble', 'Critter Popper', '💨', 'rumble_popped', 40, 5, 'Pop 40 critters in battles with friends.', 2),
  ('rumble-wins5', 'rumble', 'Top Card', '🏅', 'rumble_friend_wins', 5, 6, 'Win 5 battles with friends.', 2),
  ('rumble-finish25', 'rumble', 'Card Shark', '🎴', 'rumble_finishes', 25, 7, 'Finish 25 battles.', 2),
  ('rumble-days10', 'rumble', 'Wild at Heart', '📅', 'rumble_finish_days', 10, 8, 'Finish a battle on 10 different days.', 3),
  ('rumble-finish80', 'rumble', 'Ruler of the Wild', '👑', 'rumble_finishes', 80, 9, 'Finish 80 battles.', 3);

-- Class quests: the shared watcher already adds `rumble_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('rumble-daily', 'rumble_enabled', 1100, 'days', 'rumble_finishes', 2),
  ('rumble-total', 'rumble_enabled', 1101, 'total', 'rumble_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('rumble-trophy', 'rumble', 'Golden Paw Trophy', 'Finish a battle on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.rumble_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'rumble-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Rumblewild trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger rumble_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'rumble') execute function public.rumble_save_trophies();

create function public.teacher_rumble_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.rumble_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_rumble(boolean, uuid), public.rumble_counts(uuid), public.rumble_point_rules(), public.rumble_players_list(),
  public.rumble_last_played(uuid), public.rumble_save_trophies(), public.teacher_rumble_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_rumble(boolean, uuid), public.teacher_rumble_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''rumble'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''rumble''']]);

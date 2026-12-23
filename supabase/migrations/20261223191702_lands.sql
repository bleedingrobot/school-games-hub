-- Five Lands (id lands), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column lands_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('lands', 'lands_enabled');

create function public.teacher_set_lands(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Five Lands setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set lands_enabled = teacher_set_lands.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.lands_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'lands';
revoke all on public.lands_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.lands_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'lands_finishes', coalesce(max(t.finishes), 0), 'lands_finish_days', coalesce(max(t.finish_days), 0),
    'lands_friends', coalesce(max(t.friends), 0), 'lands_friend_wins', coalesce(max(t.friend_wins), 0),
    'lands_maths_right', coalesce(max(t.right_count), 0),
    'lands_spark_maths_right', coalesce(max((t.won->>'sparks')::integer), 0), 'lands_heal_maths_right', coalesce(max((t.won->>'heal')::integer), 0),
    'lands_sent', coalesce(max((t.sums->>'sent')::integer), 0))
  from public.lands_saves t where t.player = who
$$;

create function public.lands_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.lands_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.lands_saves t
$$;

create function public.lands_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.lands_saves t where t.player = lands_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('lands', 'lands_enabled', 'public.lands_counts(uuid)', 'public.lands_point_rules()',
  'public.lands_players_list()', null, 'public.lands_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('lands', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'lands_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Duels you have won against a friend.'),
  ('lands', 'wizards', 2, 'Wizards beaten', '🧙', 'wizards', 1, 0, false, 'lands_saves', 'stash', array['beaten'], 'max', 1, 25,
   'How many of the 25 wizards you have beaten.'),
  ('lands', 'tower', 3, 'Highest tower floor', '🗼', 'floors', 1, 0, false, 'lands_saves', 'stash', array['floor'], 'max', 1, 999,
   'The highest floor you have climbed in the Wizard Tower.'),
  ('lands', 'proud', 4, 'Most hearts left', '❤️', 'hearts', 1, 0, false, 'lands_saves', 'stash', array['proud'], 'max', 1, 25,
   'The most hearts you have had left when you won a duel.');

insert into public.achievement_measures (measure)
values ('lands_finishes'), ('lands_finish_days'), ('lands_friends'), ('lands_friend_wins'), ('lands_maths_right'),
  ('lands_spark_maths_right'), ('lands_heal_maths_right'), ('lands_sent');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('lands-first', 'lands', 'First Spell', '🧙', 'lands_finishes', 1, 1, 'Finish your first duel.', 1),
  ('lands-friend1', 'lands', 'Wizard Friends', '🤝', 'lands_friends', 1, 2, 'Finish a duel with a friend.', 1),
  ('lands-sparks30', 'lands', 'Bright Spark', '✨', 'lands_spark_maths_right', 30, 3, 'Get 30 spark questions right.', 2),
  ('lands-heal5', 'lands', 'Heart Healer', '💖', 'lands_heal_maths_right', 5, 4, 'Win hearts back 5 times in the Wizard Tower.', 2),
  ('lands-sent40', 'lands', 'Creature Tamer', '🐾', 'lands_sent', 40, 5, 'Beat 40 creatures in duels with friends.', 2),
  ('lands-wins5', 'lands', 'Friendly Duellist', '🏅', 'lands_friend_wins', 5, 6, 'Win 5 duels with friends.', 2),
  ('lands-finish25', 'lands', 'Card Sharp', '🎴', 'lands_finishes', 25, 7, 'Finish 25 duels.', 2),
  ('lands-days10', 'lands', 'Back for More Magic', '📅', 'lands_finish_days', 10, 8, 'Finish a duel on 10 different days.', 3),
  ('lands-finish80', 'lands', 'Ruler of Five Lands', '👑', 'lands_finishes', 80, 9, 'Finish 80 duels.', 3);

-- Class quests: the shared watcher already adds `lands_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('lands-daily', 'lands_enabled', 1080, 'days', 'lands_finishes', 2),
  ('lands-total', 'lands_enabled', 1081, 'total', 'lands_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('lands-trophy', 'lands', 'Golden Wizard Hat', 'Finish a duel on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.lands_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'lands-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Five Lands trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger lands_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'lands') execute function public.lands_save_trophies();

create function public.teacher_lands_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.lands_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_lands(boolean, uuid), public.lands_counts(uuid), public.lands_point_rules(), public.lands_players_list(),
  public.lands_last_played(uuid), public.lands_save_trophies(), public.teacher_lands_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_lands(boolean, uuid), public.teacher_lands_student(uuid) to authenticated;

-- One new wizard a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''lands'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''lands''']]);

-- Carrot Heist (id heist), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column heist_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('heist', 'heist_enabled');

create function public.teacher_set_heist(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Carrot Heist setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set heist_enabled = teacher_set_heist.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.heist_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'heist';
revoke all on public.heist_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.heist_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'heist_finishes', coalesce(max(t.finishes), 0), 'heist_finish_days', coalesce(max(t.finish_days), 0),
    'heist_friends', coalesce(max(t.friends), 0), 'heist_maths_right', coalesce(max(t.right_count), 0),
    'heist_carrots', coalesce(max((t.sums->>'carrots')::integer), 0), 'heist_tosses', coalesce(max((t.sums->>'tosses')::integer), 0),
    'heist_golds', coalesce(max((t.sums->>'golds')::integer), 0), 'heist_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'heist_big', coalesce(max((t.sums->>'big')::integer), 0), 'heist_raids', coalesce(max((t.sums->>'raids')::integer), 0))
  from public.heist_saves t where t.player = who
$$;

create function public.heist_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.heist_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.heist_saves t
$$;

create function public.heist_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.heist_saves t where t.player = heist_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('heist', 'heist_enabled', 'public.heist_counts(uuid)', 'public.heist_point_rules()',
  'public.heist_players_list()', null, 'public.heist_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('heist', 'levels', 1, 'Gardens finished', '🥕', 'gardens', 1, 0, false, 'heist_saves', 'stash', array['board','levels'], 'max', 1, 30,
   'How many of the 30 gardens you have finished.'),
  ('heist', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'heist_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three on each garden.'),
  ('heist', 'raid', 3, 'Biggest Midnight Raid', '🌙', 'hampers', 1, 0, false, 'heist_saves', 'stash', array['board','raid'], 'max', 1, 40,
   'The most hampers you have filled in one Midnight Raid.'),
  ('heist', 'golds', 4, 'Golden carrots', '✨', 'carrots', 1, 0, false, 'heist_saves', 'stash', array['board','golds'], 'max', 1, 30,
   'The gardens whose giant golden carrot you have brought home.');

insert into public.achievement_measures (measure)
values ('heist_finishes'), ('heist_finish_days'), ('heist_friends'), ('heist_maths_right'), ('heist_carrots'), ('heist_tosses'), ('heist_golds'), ('heist_stars'), ('heist_big'), ('heist_raids');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('heist-first', 'heist', 'First Harvest Home', '🐾', 'heist_finishes', 1, 1, 'Finish your first garden or raid.', 1),
  ('heist-friend1', 'heist', 'Burrow Buddies', '🤝', 'heist_friends', 1, 2, 'Finish a garden or raid with a friend.', 1),
  ('heist-right30', 'heist', 'Juice Lover', '🧃', 'heist_maths_right', 30, 3, 'Get 30 juice questions right.', 2),
  ('heist-carrots400', 'heist', 'Carrot Mountain', '🥕', 'heist_carrots', 400, 4, 'Bring home 400 carrots with friends.', 2),
  ('heist-tosses25', 'heist', 'Good Catch', '🧺', 'heist_tosses', 25, 5, 'Toss and catch 25 times with friends.', 2),
  ('heist-golds5', 'heist', 'Golden Pair', '✨', 'heist_golds', 5, 6, 'Bring home 5 golden carrots with friends.', 2),
  ('heist-stars20', 'heist', 'Garden Stars', '⭐', 'heist_stars', 20, 7, 'Win 20 stars with friends.', 2),
  ('heist-raid5', 'heist', 'Night Raiders', '🌙', 'heist_raids', 5, 8, 'Finish 5 Midnight Raids with friends.', 2),
  ('heist-big2', 'heist', 'Grand Harvest', '🏰', 'heist_big', 2, 9, 'Finish the last garden of a place 2 times with friends.', 3),
  ('heist-finish80', 'heist', 'Heist Legend', '👑', 'heist_finishes', 80, 10, 'Finish 80 gardens or raids.', 3);

-- Class quests: the shared watcher already adds `heist_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('heist-daily', 'heist_enabled', 1050, 'days', 'heist_finishes', 2),
  ('heist-total', 'heist_enabled', 1051, 'total', 'heist_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('heist-trophy', 'heist', 'Golden Carrot Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.heist_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'heist-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Carrot Heist trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger heist_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'heist') execute function public.heist_save_trophies();

create function public.teacher_heist_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.heist_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_heist(boolean, uuid), public.heist_counts(uuid), public.heist_point_rules(), public.heist_players_list(),
  public.heist_last_played(uuid), public.heist_save_trophies(), public.teacher_heist_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_heist(boolean, uuid), public.teacher_heist_student(uuid) to authenticated;

-- New gardens each day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''heist'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''heist''']]);

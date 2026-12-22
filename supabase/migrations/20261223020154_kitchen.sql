-- Kitchen Sync (id kitchen), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column kitchen_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('kitchen', 'kitchen_enabled');

create function public.teacher_set_kitchen(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Kitchen Sync setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set kitchen_enabled = teacher_set_kitchen.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.kitchen_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'kitchen';
revoke all on public.kitchen_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.kitchen_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'kitchen_finishes', coalesce(max(t.finishes), 0), 'kitchen_finish_days', coalesce(max(t.finish_days), 0),
    'kitchen_friends', coalesce(max(t.friends), 0), 'kitchen_maths_right', coalesce(max(t.right_count), 0),
    'kitchen_meals', coalesce(max((t.sums->>'meals')::integer), 0), 'kitchen_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'kitchen_big', coalesce(max((t.sums->>'big')::integer), 0), 'kitchen_rushes', coalesce(max((t.sums->>'rushes')::integer), 0))
  from public.kitchen_saves t where t.player = who
$$;

create function public.kitchen_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.kitchen_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.kitchen_saves t
$$;

create function public.kitchen_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.kitchen_saves t where t.player = kitchen_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('kitchen', 'kitchen_enabled', 'public.kitchen_counts(uuid)', 'public.kitchen_point_rules()',
  'public.kitchen_players_list()', null, 'public.kitchen_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('kitchen', 'levels', 1, 'Kitchens finished', '🍳', 'kitchens', 1, 0, false, 'kitchen_saves', 'stash', array['board','levels'], 'max', 1, 30,
   'How many of the 30 kitchens you have won a star in.'),
  ('kitchen', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'kitchen_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three in each kitchen.'),
  ('kitchen', 'rush', 3, 'Longest Dinner Rush', '🔥', 'meals', 1, 0, false, 'kitchen_saves', 'stash', array['board','rush'], 'max', 1, 300,
   'The most meals you have served in one Dinner Rush.'),
  ('kitchen', 'meals', 4, 'Meals served', '🍽️', 'meals', 1, 0, false, 'kitchen_saves', 'stash', array['board','meals'], 'max', 1, 1000000,
   'Every meal you and your mates have ever served.');

insert into public.achievement_measures (measure)
values ('kitchen_finishes'), ('kitchen_finish_days'), ('kitchen_friends'), ('kitchen_maths_right'), ('kitchen_meals'), ('kitchen_stars'), ('kitchen_big'), ('kitchen_rushes');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('kitchen-first', 'kitchen', 'Order Up', '🍽️', 'kitchen_finishes', 1, 1, 'Finish your first kitchen or rush.', 1),
  ('kitchen-friend1', 'kitchen', 'Two Chefs', '🤝', 'kitchen_friends', 1, 2, 'Finish a kitchen or rush with a friend.', 1),
  ('kitchen-right30', 'kitchen', 'Zesty', '🍋', 'kitchen_maths_right', 30, 3, 'Get 30 zest questions right.', 2),
  ('kitchen-meals60', 'kitchen', 'Hungry Crowd', '🥗', 'kitchen_meals', 60, 4, 'Serve 60 meals with a friend.', 2),
  ('kitchen-stars20', 'kitchen', 'Star Kitchen', '⭐', 'kitchen_stars', 20, 5, 'Win 20 stars with a friend.', 2),
  ('kitchen-rush5', 'kitchen', 'Rush Hour', '🔥', 'kitchen_rushes', 5, 6, 'Finish 5 Dinner Rushes with a friend.', 2),
  ('kitchen-finish25', 'kitchen', 'Regular Chef', '🍳', 'kitchen_finishes', 25, 7, 'Finish 25 kitchens or rushes.', 2),
  ('kitchen-big2', 'kitchen', 'Grand Feast', '🎂', 'kitchen_big', 2, 8, 'Win 2 of the last kitchens in a place with a friend.', 3),
  ('kitchen-days10', 'kitchen', 'Kitchen Days', '📅', 'kitchen_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('kitchen-finish80', 'kitchen', 'Head Chef', '👑', 'kitchen_finishes', 80, 10, 'Finish 80 kitchens or rushes.', 3);

-- Class quests: the shared watcher already adds `kitchen_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('kitchen-daily', 'kitchen_enabled', 1015, 'days', 'kitchen_finishes', 2),
  ('kitchen-total', 'kitchen_enabled', 1016, 'total', 'kitchen_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('kitchen-trophy', 'kitchen', 'Golden Whisk Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.kitchen_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'kitchen-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Kitchen Sync trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger kitchen_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'kitchen') execute function public.kitchen_save_trophies();

create function public.teacher_kitchen_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.kitchen_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_kitchen(boolean, uuid), public.kitchen_counts(uuid), public.kitchen_point_rules(), public.kitchen_players_list(),
  public.kitchen_last_played(uuid), public.kitchen_save_trophies(), public.teacher_kitchen_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_kitchen(boolean, uuid), public.teacher_kitchen_student(uuid) to authenticated;

-- New kitchens each day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''kitchen'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''kitchen''']]);

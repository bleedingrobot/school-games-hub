-- Boundshot (id boundshot, docs/BOUNDSHOT-PLAN.md), a two-player game on two devices: its place in the hub. Its questions, saves,
-- matches and tallies are the shared ones (20261222210932_duo.sql), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column boundshot_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('boundshot', 'boundshot_enabled');

create function public.teacher_set_boundshot(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Boundshot setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set boundshot_enabled = teacher_set_boundshot.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.boundshot_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'boundshot';
revoke all on public.boundshot_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.boundshot_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'boundshot_finishes', coalesce(max(t.finishes), 0), 'boundshot_finish_days', coalesce(max(t.finish_days), 0),
    'boundshot_friends', coalesce(max(t.friends), 0), 'boundshot_friend_wins', coalesce(max(t.friend_wins), 0),
    'boundshot_maths_right', coalesce(max(t.right_count), 0),
    'boundshot_direct', coalesce(max((t.sums ->> 'direct')::numeric), 0), 'boundshot_clash', coalesce(max((t.sums ->> 'clash')::numeric), 0),
    'boundshot_hit', coalesce(max((t.bests ->> 'hit')::numeric), 0))
  from public.boundshot_saves t where t.player = who
$$;

create function public.boundshot_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.boundshot_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.boundshot_saves t
$$;

create function public.boundshot_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.boundshot_saves t where t.player = boundshot_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('boundshot', 'boundshot_enabled', 'public.boundshot_counts(uuid)', 'public.boundshot_point_rules()',
  'public.boundshot_players_list()', null, 'public.boundshot_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('boundshot', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'boundshot_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Battles you have won against a friend.'),
  ('boundshot', 'hill', 2, 'Hill King', '👑', 'rivals', 1, 0, false, 'boundshot_saves', 'stash', array['hill'], 'max', 1, 999,
   'The most rivals you have beaten in one Hill King go.'),
  ('boundshot', 'hit', 3, 'Biggest shot', '💥', 'damage', 1, 0, false, 'boundshot_saves', 'stash', array['hit'], 'max', 1, 9999,
   'The most damage you have done with one shot.'),
  ('boundshot', 'stars', 4, 'Boom Road stars', '⭐', 'stars', 1, 0, false, 'boundshot_saves', 'stash', array['total'], 'max', 1, 72,
   'Stars won on the Boom Road, out of 72.');

insert into public.achievement_measures (measure)
values ('boundshot_finishes'), ('boundshot_finish_days'), ('boundshot_friends'), ('boundshot_friend_wins'), ('boundshot_maths_right'),
  ('boundshot_direct'), ('boundshot_clash'), ('boundshot_hit');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('boundshot-first', 'boundshot', 'First Boom', '💥', 'boundshot_finishes', 1, 1, 'Finish your first battle.', 1),
  ('boundshot-friend1', 'boundshot', 'Over the Hill', '🤝', 'boundshot_friends', 1, 2, 'Finish a battle with a friend.', 1),
  ('boundshot-right50', 'boundshot', 'Fully Loaded', '⚡', 'boundshot_maths_right', 50, 3, 'Get 50 maths questions right in Boundshot.', 1),
  ('boundshot-direct5', 'boundshot', 'Bullseye', '🎯', 'boundshot_direct', 5, 4, 'Hit friends’ tanks right on with 5 balls.', 2),
  ('boundshot-win5', 'boundshot', 'Friendly Rival', '🏅', 'boundshot_friend_wins', 5, 5, 'Win 5 battles with friends.', 2),
  ('boundshot-hit500', 'boundshot', 'Mega Boom', '🌋', 'boundshot_hit', 500, 6, 'Do 500 damage to a friend’s tank with one shot.', 2),
  ('boundshot-clash', 'boundshot', 'Sky Clash', '🎆', 'boundshot_clash', 1, 7, 'Have two balls bump in the sky in a battle with a friend.', 2),
  ('boundshot-finish30', 'boundshot', 'Keep Rolling', '🚜', 'boundshot_finishes', 30, 8, 'Finish 30 battles.', 2),
  ('boundshot-days10', 'boundshot', 'Boom Days', '📅', 'boundshot_finish_days', 10, 9, 'Finish a battle on 10 different days.', 3),
  ('boundshot-finish100', 'boundshot', 'Hundred Hills', '🌄', 'boundshot_finishes', 100, 10, 'Finish 100 battles.', 3);

-- Class quests: the shared watcher already adds `boundshot_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('boundshot-daily', 'boundshot_enabled', 833, 'days', 'boundshot_finishes', 2),
  ('boundshot-total', 'boundshot_enabled', 834, 'total', 'boundshot_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('boundshot-trophy', 'boundshot', 'Golden Boom Trophy', 'Finish a battle on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.boundshot_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'boundshot-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Boundshot trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger boundshot_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'boundshot') execute function public.boundshot_save_trophies();

create function public.teacher_boundshot_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.boundshot_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_boundshot(boolean, uuid), public.boundshot_counts(uuid), public.boundshot_point_rules(), public.boundshot_players_list(),
  public.boundshot_last_played(uuid), public.boundshot_save_trophies(), public.teacher_boundshot_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_boundshot(boolean, uuid), public.teacher_boundshot_student(uuid) to authenticated;

-- One new battle a day: Unlimited today (the teacher's list) and the Century Chest Bonus Turns Day list, both by exact edit.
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
  E'(''dragon-maths'', ''boundshot'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''boundshot''']]);

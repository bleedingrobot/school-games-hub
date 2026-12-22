-- Kuma & Tora (id kuma), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column kuma_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('kuma', 'kuma_enabled');

create function public.teacher_set_kuma(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Kuma & Tora setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set kuma_enabled = teacher_set_kuma.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.kuma_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'kuma';
revoke all on public.kuma_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.kuma_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'kuma_finishes', coalesce(max(t.finishes), 0), 'kuma_finish_days', coalesce(max(t.finish_days), 0),
    'kuma_friends', coalesce(max(t.friends), 0), 'kuma_maths_right', coalesce(max(t.right_count), 0),
    'kuma_lamps', coalesce(max((t.sums->>'lamps')::integer), 0), 'kuma_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'kuma_treks', coalesce(max((t.sums->>'treks')::integer), 0),
    'kuma_both', least(3, coalesce(max((t.sums->>'kuma')::integer), 0)) + least(3, coalesce(max((t.sums->>'tora')::integer), 0)))
  from public.kuma_saves t where t.player = who
$$;

create function public.kuma_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.kuma_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.kuma_saves t
$$;

create function public.kuma_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.kuma_saves t where t.player = kuma_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('kuma', 'kuma_enabled', 'public.kuma_counts(uuid)', 'public.kuma_point_rules()',
  'public.kuma_players_list()', null, 'public.kuma_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('kuma', 'levels', 1, 'Levels finished', '🐾', 'levels', 1, 0, false, 'kuma_saves', 'stash', array['board','levels'], 'max', 1, 30,
   'How many of the 30 levels you have finished.'),
  ('kuma', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'kuma_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three on each level.'),
  ('kuma', 'trek', 3, 'Longest Lantern Trek', '🥾', 'stages', 1, 0, false, 'kuma_saves', 'stash', array['board','trek'], 'max', 1, 36,
   'The most stages you have walked in one Lantern Trek.'),
  ('kuma', 'lamps', 4, 'Lanterns lit', '🏮', 'lanterns', 1, 0, false, 'kuma_saves', 'stash', array['board','lamps'], 'max', 1, 90,
   'The lanterns you have lit, up to three on each level.');

insert into public.achievement_measures (measure)
values ('kuma_finishes'), ('kuma_finish_days'), ('kuma_friends'), ('kuma_maths_right'), ('kuma_lamps'), ('kuma_stars'), ('kuma_treks'), ('kuma_both');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('kuma-first', 'kuma', 'First Steps', '🎉', 'kuma_finishes', 1, 1, 'Finish your first level or trek.', 1),
  ('kuma-friend1', 'kuma', 'Furry Friends', '🤝', 'kuma_friends', 1, 2, 'Finish a level or trek with a friend.', 1),
  ('kuma-right30', 'kuma', 'Lucky Thinker', '🍀', 'kuma_maths_right', 30, 3, 'Get 30 campfire questions right.', 2),
  ('kuma-lamps15', 'kuma', 'Lantern Lighters', '🏮', 'kuma_lamps', 15, 4, 'Light 15 lanterns with a friend.', 2),
  ('kuma-stars20', 'kuma', 'Star Walkers', '⭐', 'kuma_stars', 20, 5, 'Win 20 stars with a friend.', 2),
  ('kuma-trek5', 'kuma', 'Trek Team', '🥾', 'kuma_treks', 5, 6, 'Finish 5 Lantern Treks with a friend.', 2),
  ('kuma-both6', 'kuma', 'Both Paws', '🐾', 'kuma_both', 6, 7, 'With friends, finish 3 levels as Kuma and 3 as Tora.', 2),
  ('kuma-finish25', 'kuma', 'Trail Regular', '🐻', 'kuma_finishes', 25, 8, 'Finish 25 levels or treks.', 2),
  ('kuma-days10', 'kuma', 'Paw Days', '📅', 'kuma_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('kuma-finish80', 'kuma', 'Homeward Legend', '👑', 'kuma_finishes', 80, 10, 'Finish 80 levels or treks.', 3);

-- Class quests: the shared watcher already adds `kuma_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('kuma-daily', 'kuma_enabled', 1060, 'days', 'kuma_finishes', 2),
  ('kuma-total', 'kuma_enabled', 1061, 'total', 'kuma_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('kuma-trophy', 'kuma', 'Golden Paw Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.kuma_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'kuma-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Kuma & Tora trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger kuma_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'kuma') execute function public.kuma_save_trophies();

create function public.teacher_kuma_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.kuma_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_kuma(boolean, uuid), public.kuma_counts(uuid), public.kuma_point_rules(), public.kuma_players_list(),
  public.kuma_last_played(uuid), public.kuma_save_trophies(), public.teacher_kuma_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_kuma(boolean, uuid), public.teacher_kuma_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''kuma'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''kuma''']]);

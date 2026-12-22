-- Egg Attack (id egg), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column egg_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('egg', 'egg_enabled');

create function public.teacher_set_egg(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Egg Attack setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set egg_enabled = teacher_set_egg.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.egg_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'egg';
revoke all on public.egg_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what the rules' over()
-- puts in `add` and `best` (friends' rounds only, signed by the room).
create function public.egg_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'egg_finishes', coalesce(max(t.finishes), 0), 'egg_finish_days', coalesce(max(t.finish_days), 0),
    'egg_friends', coalesce(max(t.friends), 0), 'egg_maths_right', coalesce(max(t.right_count), 0),
    'egg_won', coalesce(max((t.sums->>'won')::integer), 0), 'egg_fed', coalesce(max((t.sums->>'fed')::integer), 0),
    'egg_shooed', coalesce(max((t.sums->>'shooed')::integer), 0), 'egg_waves', coalesce(max((t.bests->>'waves')::integer), 0))
  from public.egg_saves t where t.player = who
$$;

create function public.egg_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.egg_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.egg_saves t
$$;

create function public.egg_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.egg_saves t where t.player = egg_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('egg', 'egg_enabled', 'public.egg_counts(uuid)', 'public.egg_point_rules()',
  'public.egg_players_list()', null, 'public.egg_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('egg', 'nests', 1, 'Nests saved', '🪺', 'nests', 1, 0, false, 'egg_saves', 'stash', array['board','nests'], 'max', 1, 24,
   'How many of the 24 nests you have saved.'),
  ('egg', 'stars', 2, 'Most stars', '⭐', 'stars', 1, 0, false, 'egg_saves', 'stash', array['board','stars'], 'max', 1, 72,
   'The stars you have won, up to three at each nest.'),
  ('egg', 'watch', 3, 'Longest Egg Watch', '🌙', 'waves', 1, 0, false, 'egg_saves', 'stash', array['board','watch'], 'max', 1, 200,
   'The most waves you have lasted in one Egg Watch.'),
  ('egg', 'fast', 4, 'Fastest First Egg', '⏱️', 'seconds', 1, 0, true, 'egg_saves', 'stash', array['board','fast'], 'min', 33, 3600,
   'Your quickest time to save nest 1, First Egg.');

insert into public.achievement_measures (measure)
values ('egg_finishes'), ('egg_finish_days'), ('egg_friends'), ('egg_maths_right'), ('egg_won'), ('egg_fed'), ('egg_shooed'), ('egg_waves');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('egg-first', 'egg', 'Egg Sitter', '🥚', 'egg_finishes', 1, 1, 'Finish your first nest or Egg Watch.', 1),
  ('egg-friend1', 'egg', 'Two Rexes', '🤝', 'egg_friends', 1, 2, 'Finish a nest or Egg Watch with a friend.', 1),
  ('egg-right30', 'egg', 'Clever Claws', '🧠', 'egg_maths_right', 30, 3, 'Get 30 questions right.', 2),
  ('egg-fed20', 'egg', 'Lunch Run', '🍉', 'egg_fed', 20, 4, 'Bring 20 meals in games with a friend.', 2),
  ('egg-shoo100', 'egg', 'Shoo Crew', '💨', 'egg_shooed', 100, 5, 'Shoo 100 dinosaurs in games with a friend.', 2),
  ('egg-won10', 'egg', 'Nest Savers', '🪺', 'egg_won', 10, 6, 'Save 10 nests with a friend.', 2),
  ('egg-finish25', 'egg', 'Rex Regular', '🦖', 'egg_finishes', 25, 7, 'Finish 25 nests or Egg Watches.', 2),
  ('egg-waves8', 'egg', 'Night Watch', '🌙', 'egg_waves', 8, 8, 'Last 8 waves of the Egg Watch with a friend.', 3),
  ('egg-days10', 'egg', 'Hatch Days', '📅', 'egg_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('egg-finish80', 'egg', 'Valley Legend', '👑', 'egg_finishes', 80, 10, 'Finish 80 nests or Egg Watches.', 3);

-- Class quests: the shared watcher already adds `egg_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('egg-daily', 'egg_enabled', 1035, 'days', 'egg_finishes', 2),
  ('egg-total', 'egg_enabled', 1036, 'total', 'egg_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('egg-trophy', 'egg', 'Golden Egg Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.egg_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'egg-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Egg Attack trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger egg_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'egg') execute function public.egg_save_trophies();

create function public.teacher_egg_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.egg_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_egg(boolean, uuid), public.egg_counts(uuid), public.egg_point_rules(), public.egg_players_list(),
  public.egg_last_played(uuid), public.egg_save_trophies(), public.teacher_egg_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_egg(boolean, uuid), public.teacher_egg_student(uuid) to authenticated;

-- New nests each day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''egg'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''egg''']]);

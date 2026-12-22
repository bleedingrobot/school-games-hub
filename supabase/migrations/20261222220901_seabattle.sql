-- Sea Battle (id seabattle), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column seabattle_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('seabattle', 'seabattle_enabled');

create function public.teacher_set_seabattle(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Sea Battle setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set seabattle_enabled = teacher_set_seabattle.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.seabattle_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'seabattle';
revoke all on public.seabattle_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.seabattle_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'seabattle_finishes', coalesce(max(t.finishes), 0), 'seabattle_finish_days', coalesce(max(t.finish_days), 0),
    'seabattle_friends', coalesce(max(t.friends), 0), 'seabattle_friend_wins', coalesce(max(t.friend_wins), 0),
    'seabattle_maths_right', coalesce(max(t.right_count), 0),
    'seabattle_pearl_maths_right', coalesce(max((t.won->>'pearls')::integer), 0), 'seabattle_mend_maths_right', coalesce(max((t.won->>'mend')::integer), 0),
    'seabattle_sunk', coalesce(max((t.sums->>'sunk')::integer), 0))
  from public.seabattle_saves t where t.player = who
$$;

create function public.seabattle_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.seabattle_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.seabattle_saves t
$$;

create function public.seabattle_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.seabattle_saves t where t.player = seabattle_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('seabattle', 'seabattle_enabled', 'public.seabattle_counts(uuid)', 'public.seabattle_point_rules()',
  'public.seabattle_players_list()', null, 'public.seabattle_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('seabattle', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'seabattle_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Battles you have won against a friend.'),
  ('seabattle', 'captains', 2, 'Captains beaten', '🐾', 'captains', 1, 0, false, 'seabattle_saves', 'stash', array['beaten'], 'max', 1, 20,
   'How many of the 20 captains you have beaten.'),
  ('seabattle', 'voyage', 3, 'Longest voyage', '🧭', 'crews', 1, 0, false, 'seabattle_saves', 'stash', array['voyage'], 'max', 1, 999,
   'The most crews you have beaten in one Long Voyage.'),
  ('seabattle', 'streak', 4, 'Most hits in a row', '🎯', 'hits', 1, 0, false, 'seabattle_saves', 'stash', array['streak'], 'max', 2, 100,
   'Your longest run of balls that hit a boat, one after another.');

insert into public.achievement_measures (measure)
values ('seabattle_finishes'), ('seabattle_finish_days'), ('seabattle_friends'), ('seabattle_friend_wins'), ('seabattle_maths_right'),
  ('seabattle_pearl_maths_right'), ('seabattle_mend_maths_right'), ('seabattle_sunk');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('seabattle-first', 'seabattle', 'First Splash', '⚓', 'seabattle_finishes', 1, 1, 'Finish your first battle.', 1),
  ('seabattle-friend1', 'seabattle', 'Friendly Waters', '🤝', 'seabattle_friends', 1, 2, 'Finish a battle with a friend.', 1),
  ('seabattle-pearls30', 'seabattle', 'Pearl Diver', '🫧', 'seabattle_pearl_maths_right', 30, 3, 'Get 30 pearl questions right.', 2),
  ('seabattle-mend3', 'seabattle', 'Lifesaver', '🛟', 'seabattle_mend_maths_right', 3, 4, 'Bring back 3 boats on the Long Voyage.', 2),
  ('seabattle-sunk15', 'seabattle', 'Boat Finder', '🚢', 'seabattle_sunk', 15, 5, 'Sink 15 boats in battles with friends.', 2),
  ('seabattle-wins5', 'seabattle', 'Friendly Champion', '🏅', 'seabattle_friend_wins', 5, 6, 'Win 5 battles with friends.', 2),
  ('seabattle-finish25', 'seabattle', 'Old Sea Dog', '🧭', 'seabattle_finishes', 25, 7, 'Finish 25 battles.', 2),
  ('seabattle-days10', 'seabattle', 'Back to Sea', '📅', 'seabattle_finish_days', 10, 8, 'Finish a battle on 10 different days.', 3),
  ('seabattle-finish80', 'seabattle', 'Ruler of the Seas', '👑', 'seabattle_finishes', 80, 9, 'Finish 80 battles.', 3);

-- Class quests: the shared watcher already adds `seabattle_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('seabattle-daily', 'seabattle_enabled', 920, 'days', 'seabattle_finishes', 2),
  ('seabattle-total', 'seabattle_enabled', 921, 'total', 'seabattle_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('seabattle-trophy', 'seabattle', 'Golden Anchor Trophy', 'Finish a battle on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.seabattle_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'seabattle-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Sea Battle trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger seabattle_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'seabattle') execute function public.seabattle_save_trophies();

create function public.teacher_seabattle_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.seabattle_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_seabattle(boolean, uuid), public.seabattle_counts(uuid), public.seabattle_point_rules(), public.seabattle_players_list(),
  public.seabattle_last_played(uuid), public.seabattle_save_trophies(), public.teacher_seabattle_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_seabattle(boolean, uuid), public.teacher_seabattle_student(uuid) to authenticated;

-- One new captain a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''seabattle'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''seabattle''']]);

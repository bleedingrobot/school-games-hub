-- Malina (id malina), a co-op game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column malina_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('malina', 'malina_enabled');

create function public.teacher_set_malina(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Malina setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set malina_enabled = teacher_set_malina.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.malina_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'malina';
revoke all on public.malina_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` are what the rules' over() puts in `add`
-- (friends' rounds only, signed by the room).
create function public.malina_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'malina_finishes', coalesce(max(t.finishes), 0), 'malina_finish_days', coalesce(max(t.finish_days), 0),
    'malina_friends', coalesce(max(t.friends), 0), 'malina_maths_right', coalesce(max(t.right_count), 0),
    'malina_gold', coalesce(max((t.sums->>'gold')::integer), 0), 'malina_stars', coalesce(max((t.sums->>'stars')::integer), 0),
    'malina_big', coalesce(max((t.sums->>'big')::integer), 0), 'malina_teams', coalesce(max((t.sums->>'team')::integer), 0))
  from public.malina_saves t where t.player = who
$$;

create function public.malina_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.malina_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.malina_saves t
$$;

create function public.malina_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.malina_saves t where t.player = malina_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('malina', 'malina_enabled', 'public.malina_counts(uuid)', 'public.malina_point_rules()',
  'public.malina_players_list()', null, 'public.malina_last_played(uuid)', true);

-- The board (11-leaderboards.md): the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('malina', 'won', 1, 'Battles won', '🍓', 'battles', 1, 0, false, 'malina_saves', 'stash', array['board','won'], 'max', 1, 30,
   'How many of the 30 battles you have won.'),
  ('malina', 'night', 2, 'Longest Long Night', '🌙', 'waves', 1, 0, false, 'malina_saves', 'stash', array['board','night'], 'max', 1, 40,
   'The most waves you have held off in one Long Night.'),
  ('malina', 'stars', 3, 'Most stars', '⭐', 'stars', 1, 0, false, 'malina_saves', 'stash', array['board','stars'], 'max', 1, 90,
   'The stars you have won, up to three in each battle.'),
  ('malina', 'gold', 4, 'Golden berries', '✨', 'berries', 1, 0, false, 'malina_saves', 'stash', array['board','gold'], 'max', 1, 90,
   'The golden berries you have won, up to three in each battle.');

insert into public.achievement_measures (measure)
values ('malina_finishes'), ('malina_finish_days'), ('malina_friends'), ('malina_maths_right'), ('malina_gold'), ('malina_stars'), ('malina_big'), ('malina_teams');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('malina-first', 'malina', 'First Berries', '🍓', 'malina_finishes', 1, 1, 'Finish your first battle or night.', 1),
  ('malina-friend1', 'malina', 'Garden Friends', '🤝', 'malina_friends', 1, 2, 'Finish a battle or night with a friend.', 1),
  ('malina-right30', 'malina', 'Berry Brain', '💡', 'malina_maths_right', 30, 3, 'Get 30 garden questions right.', 2),
  ('malina-teams5', 'malina', 'Big Berry Boom', '💥', 'malina_teams', 5, 4, 'Set off 5 Team Bursts with a friend.', 2),
  ('malina-gold15', 'malina', 'Beetle Catchers', '✨', 'malina_gold', 15, 5, 'Win 15 golden berries with a friend.', 2),
  ('malina-stars20', 'malina', 'Bright Garden', '⭐', 'malina_stars', 20, 6, 'Win 20 stars with a friend.', 2),
  ('malina-finish25', 'malina', 'Green Fingers', '🌱', 'malina_finishes', 25, 7, 'Finish 25 battles or nights.', 2),
  ('malina-big2', 'malina', 'Boss Shooers', '👢', 'malina_big', 2, 8, 'Win 2 boss battles with a friend.', 3),
  ('malina-days10', 'malina', 'Garden Days', '📅', 'malina_finish_days', 10, 9, 'Play to the finish on 10 different days.', 3),
  ('malina-finish80', 'malina', 'Raspberry Legend', '👑', 'malina_finishes', 80, 10, 'Finish 80 battles or nights.', 3);

-- Class quests: the shared watcher already adds `malina_finishes` for every round. Our rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('malina-daily', 'malina_enabled', 1030, 'days', 'malina_finishes', 2),
  ('malina-total', 'malina_enabled', 1031, 'total', 'malina_finishes', 10);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('malina-trophy', 'malina', 'Golden Raspberry Trophy', 'Play to the finish on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.malina_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'malina-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Malina trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger malina_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'malina') execute function public.malina_save_trophies();

create function public.teacher_malina_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.malina_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_malina(boolean, uuid), public.malina_counts(uuid), public.malina_point_rules(), public.malina_players_list(),
  public.malina_last_played(uuid), public.malina_save_trophies(), public.teacher_malina_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_malina(boolean, uuid), public.teacher_malina_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''malina'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''malina''']]);

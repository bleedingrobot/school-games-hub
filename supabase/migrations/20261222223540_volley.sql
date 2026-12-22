-- Blobby Beach Volley (id volley), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column volley_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('volley', 'volley_enabled');

create function public.teacher_set_volley(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Blobby Beach Volley setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set volley_enabled = teacher_set_volley.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.volley_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'volley';
revoke all on public.volley_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.volley_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'volley_finishes', coalesce(max(t.finishes), 0), 'volley_finish_days', coalesce(max(t.finish_days), 0),
    'volley_friends', coalesce(max(t.friends), 0), 'volley_friend_wins', coalesce(max(t.friend_wins), 0),
    'volley_maths_right', coalesce(max(t.right_count), 0),
    'volley_won_stars_maths_right', coalesce(max((t.won->>'stars')::integer), 0), 'volley_won_look_maths_right', coalesce(max((t.won->>'look')::integer), 0),
    'volley_won_gold_maths_right', coalesce(max((t.won->>'gold')::integer), 0))
  from public.volley_saves t where t.player = who
$$;

create function public.volley_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.volley_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.volley_saves t
$$;

create function public.volley_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.volley_saves t where t.player = volley_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('volley', 'volley_enabled', 'public.volley_counts(uuid)', 'public.volley_point_rules()',
  'public.volley_players_list()', null, 'public.volley_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('volley', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'volley_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('volley', 'king', 2, 'Best King of the Beach', '👑', 'points', 1, 0, false, 'volley_saves', 'stash', array['best','king'], 'max', 1, 1000,
   'The most points you have won in one go before losing 3.'),
  ('volley', 'rally', 3, 'Longest rally', '🏐', 'hits', 1, 0, false, 'volley_saves', 'stash', array['best','rally'], 'max', 1, 1000,
   'The most times the ball was hit before it landed.'),
  ('volley', 'points', 4, 'Points won', '🏝️', 'points', 1, 0, false, 'volley_saves', 'stash', array['best','points'], 'max', 1, 1000000,
   'All the points you have ever won, in every kind of match.');

insert into public.achievement_measures (measure)
values ('volley_finishes'), ('volley_finish_days'), ('volley_friends'), ('volley_friend_wins'), ('volley_maths_right'),
  ('volley_won_stars_maths_right'), ('volley_won_look_maths_right'), ('volley_won_gold_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('volley-first', 'volley', 'First Serve', '🏐', 'volley_finishes', 1, 1, 'Finish your first match.', 1),
  ('volley-friend1', 'volley', 'Beach Buddies', '🤝', 'volley_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('volley-stars20', 'volley', 'Star Catcher', '⭐', 'volley_won_stars_maths_right', 20, 3, 'Get 20 questions right in the star breaks.', 2),
  ('volley-look3', 'volley', 'Beach Style', '🕶️', 'volley_won_look_maths_right', 3, 4, 'Win 3 new looks.', 1),
  ('volley-gold6', 'volley', 'Golden Touch', '🌟', 'volley_won_gold_maths_right', 6, 5, 'Win 6 gold stars on the Beach Tour.', 2),
  ('volley-finish30', 'volley', 'Sandy Toes', '🏖️', 'volley_finishes', 30, 6, 'Finish 30 matches.', 2),
  ('volley-days10', 'volley', 'Beach Every Day', '📅', 'volley_finish_days', 10, 7, 'Finish a match on 10 different days.', 3),
  ('volley-gold24', 'volley', 'Tour Champion', '🥇', 'volley_won_gold_maths_right', 24, 8, 'Win 24 gold stars on the Beach Tour.', 3),
  ('volley-look20', 'volley', 'Best Dressed Blob', '👑', 'volley_won_look_maths_right', 20, 9, 'Win 20 new looks.', 3);

-- Class quests: the shared watcher already adds `volley_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('volley-daily', 'volley_enabled', 830, 'days', 'volley_finishes', 2),
  ('volley-total', 'volley_enabled', 831, 'total', 'volley_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('volley-trophy', 'volley', 'Golden Beach Ball Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.volley_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'volley-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Blobby Beach Volley trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger volley_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'volley') execute function public.volley_save_trophies();

create function public.teacher_volley_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.volley_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_volley(boolean, uuid), public.volley_counts(uuid), public.volley_point_rules(), public.volley_players_list(),
  public.volley_last_played(uuid), public.volley_save_trophies(), public.teacher_volley_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_volley(boolean, uuid), public.teacher_volley_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''volley'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''volley''']]);

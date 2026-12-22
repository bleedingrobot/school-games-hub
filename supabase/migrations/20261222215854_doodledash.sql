-- Doodle Dash (id doodledash), a two-player game on two devices: its place in the hub. Its questions, saves, matches and tallies are
-- the shared ones (20261222210932_duo.sql, docs/game-guide/12-two-player-live.md), so there are no tables or server functions here.

-- The switch, on for every class.
alter table public.app_settings add column doodledash_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('doodledash', 'doodledash_enabled');

create function public.teacher_set_doodledash(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Doodle Dash setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set doodledash_enabled = teacher_set_doodledash.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.doodledash_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'doodledash';
revoke all on public.doodledash_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.doodledash_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'doodledash_finishes', coalesce(max(t.finishes), 0), 'doodledash_finish_days', coalesce(max(t.finish_days), 0),
    'doodledash_friends', coalesce(max(t.friends), 0), 'doodledash_friend_wins', coalesce(max(t.friend_wins), 0),
    'doodledash_maths_right', coalesce(max(t.right_count), 0),
    'doodledash_quick', coalesce(max((t.sums->>'quick')::integer), 0), 'doodledash_words', coalesce(max((t.sums->>'words')::integer), 0))
  from public.doodledash_saves t where t.player = who
$$;

create function public.doodledash_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.doodledash_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.doodledash_saves t
$$;

create function public.doodledash_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.doodledash_saves t where t.player = doodledash_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('doodledash', 'doodledash_enabled', 'public.doodledash_counts(uuid)', 'public.doodledash_point_rules()',
  'public.doodledash_players_list()', null, 'public.doodledash_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('doodledash', 'friendwins', 1, 'Wins against friends', '🤝', 'wins', 1, 0, false, 'doodledash_saves', 'friend_wins', '{}', 'max', 1, 100000,
   'Matches you have won against a friend.'),
  ('doodledash', 'words', 2, 'Words in the album', '📒', 'words', 1, 0, false, 'doodledash_saves', 'stash', array['board','words'], 'max', 1, WORDCOUNT,
   'How many different words Nib has guessed from your drawings.'),
  ('doodledash', 'marathon', 3, 'Best Marathon', '🏃', 'words', 1, 0, false, 'doodledash_saves', 'stash', array['board','marathon'], 'max', 1, 100,
   'The most words Nib guessed in one Marathon.'),
  ('doodledash', 'fast', 4, 'Fastest word', '⚡', 'seconds', 1, 1, true, 'doodledash_saves', 'stash', array['board','fast'], 'max', 0.7, 60,
   'Your quickest drawing that Nib guessed.');

insert into public.achievement_measures (measure)
values ('doodledash_finishes'), ('doodledash_finish_days'), ('doodledash_friends'), ('doodledash_friend_wins'), ('doodledash_maths_right'), ('doodledash_quick'), ('doodledash_words');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('doodledash-first', 'doodledash', 'First Doodle', '✏️', 'doodledash_finishes', 1, 1, 'Finish your first match.', 1),
  ('doodledash-friend1', 'doodledash', 'Art Buddies', '🤝', 'doodledash_friends', 1, 2, 'Finish a match with a friend.', 1),
  ('doodledash-right30', 'doodledash', 'Ink Filler', '🫙', 'doodledash_maths_right', 30, 3, 'Get 30 ink pot questions right.', 2),
  ('doodledash-quick10', 'doodledash', 'Speedy Pencil', '⚡', 'doodledash_quick', 10, 4, 'Draw 10 words within 5 seconds in friends’ matches.', 2),
  ('doodledash-words40', 'doodledash', 'Nib Knows', '🤖', 'doodledash_words', 40, 5, 'Have Nib guess 40 of your drawings in friends’ matches.', 2),
  ('doodledash-wins5', 'doodledash', 'Doodle Champ', '🏅', 'doodledash_friend_wins', 5, 6, 'Win 5 matches against friends.', 2),
  ('doodledash-finish25', 'doodledash', 'Street Artist', '🎨', 'doodledash_finishes', 25, 7, 'Finish 25 matches.', 2),
  ('doodledash-days10', 'doodledash', 'Doodle Days', '📅', 'doodledash_finish_days', 10, 8, 'Finish a match on 10 different days.', 3),
  ('doodledash-finish80', 'doodledash', 'Doodle Legend', '👑', 'doodledash_finishes', 80, 9, 'Finish 80 matches.', 3);

-- Class quests: the shared watcher already adds `doodledash_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('doodledash-daily', 'doodledash_enabled', 890, 'days', 'doodledash_finishes', 2),
  ('doodledash-total', 'doodledash_enabled', 891, 'total', 'doodledash_finishes', 12);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('doodledash-trophy', 'doodledash', 'Golden Pencil Trophy', 'Finish a match on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.doodledash_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'doodledash-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Doodle Dash trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger doodledash_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'doodledash') execute function public.doodledash_save_trophies();

create function public.teacher_doodledash_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.doodledash_saves t where t.player = student);
end;
$$;

revoke execute on function
  public.teacher_set_doodledash(boolean, uuid), public.doodledash_counts(uuid), public.doodledash_point_rules(), public.doodledash_players_list(),
  public.doodledash_last_played(uuid), public.doodledash_save_trophies(), public.teacher_doodledash_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_set_doodledash(boolean, uuid), public.teacher_doodledash_student(uuid) to authenticated;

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
  E'(''dragon-maths'', ''doodledash'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''doodledash''']]);

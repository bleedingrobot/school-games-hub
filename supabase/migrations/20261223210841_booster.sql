-- Booster Draft (id booster): a drafting card game for a whole class at one live table, or alone against computer players. Its
-- questions, saves and tallies are the two-player games' shared ones (20261222210932_duo.sql); a class table is one Cloudflare
-- room (shared/booster/room.ts), so all that is new here is who may sit at which table, and counting a finished one once.

-- The switch, on for every class.
alter table public.app_settings add column booster_enabled boolean not null default true;
insert into public.duo_games (id, switch_column) values ('booster', 'booster_enabled');

create function public.teacher_set_booster(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Booster Draft setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s set booster_enabled = teacher_set_booster.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

-- This game's part of the shared saves, for its boards and hooks. Never readable by pupils.
create view public.booster_saves with (security_invoker = true) as
  select * from public.duo_players p where p.game = 'booster';
revoke all on public.booster_saves from public, anon, authenticated;

-- What achievements count. Names ending maths_right stay off the boards. `sums` and `bests` are what your rules' over() put in
-- `add`, `best` and `least` (friends' rounds only, signed by the room); `won` is right answers by `activity`.
create function public.booster_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'booster_finishes', coalesce(max(t.finishes), 0), 'booster_finish_days', coalesce(max(t.finish_days), 0),
    'booster_class', coalesce(max((t.sums->>'class')::integer), 0), 'booster_class_wins', coalesce(max(t.friend_wins), 0),
    'booster_battles', coalesce(max((t.sums->>'battles')::integer), 0), 'booster_maths_right', coalesce(max(t.right_count), 0),
    'booster_snack_maths_right', coalesce(max((t.won->>'snack')::integer), 0),
    'booster_parade_maths_right', coalesce(max((t.won->>'parade')::integer), 0))
  from public.booster_saves t where t.player = who
$$;

create function public.booster_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Finish a maths set (five questions): 2 points.',
    'Each right answer in it: 1 more.'))
$$;

create function public.booster_players_list()
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select t.player from public.booster_saves t
$$;

create function public.booster_last_played(player uuid)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(t.updated_at) from public.booster_saves t where t.player = booster_last_played.player
$$;

insert into public.hub_games (id, switch_column, counts_fn, rules_fn, players_fn, season_fn, last_played_fn, keep_achievements)
values ('booster', 'booster_enabled', 'public.booster_counts(uuid)', 'public.booster_point_rules()',
  'public.booster_players_list()', null, 'public.booster_last_played(uuid)', true);

-- The board (11-leaderboards.md): 2 to 4 rows. Tallies are number columns with an empty path; the game's own bests are in `stash`.
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, hour, about)
values
  ('booster', 'classwins', 1, 'Class drafts won', '👑', 'wins', 1, 0, false, 'booster_saves', 'friend_wins', '{}', 'max', 1, 100000, null,
   'Class drafts you have won.'),
  ('booster', 'parade', 2, 'Longest Parade', '🥁', 'lines', 1, 0, false, 'booster_saves', 'stash', array['far'], 'max', 1, 999, 120,
   'The most lines you have passed in one Long Parade.'),
  ('booster', 'tour', 3, 'Tour tables', '🎁', 'tables', 1, 0, false, 'booster_saves', 'stash', array['beaten'], 'max', 1, 20, null,
   'How many of the 20 Tour tables you have cleared.'),
  ('booster', 'stickers', 4, 'Stickers', '🎴', 'stickers', 1, 0, false, 'booster_saves', 'stash', array['stickers'], 'max', 1, 96, null,
   'Stickers in your album, with gold ones counting again.');

insert into public.achievement_measures (measure)
values ('booster_finishes'), ('booster_finish_days'), ('booster_class'), ('booster_class_wins'), ('booster_battles'),
  ('booster_maths_right'), ('booster_snack_maths_right'), ('booster_parade_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('booster-first', 'booster', 'First Pack', '🎁', 'booster_finishes', 1, 1, 'Finish your first game.', 1),
  ('booster-class1', 'booster', 'Class Act', '🙋', 'booster_class', 1, 2, 'Finish a class draft with somebody else in it.', 1),
  ('booster-snack40', 'booster', 'Snack Time', '🍪', 'booster_snack_maths_right', 40, 3, 'Get 40 snack questions right.', 2),
  ('booster-parade10', 'booster', 'Parade Leader', '🥁', 'booster_parade_maths_right', 10, 4, 'Get 10 Parade questions right.', 2),
  ('booster-battles20', 'booster', 'Bump Boss', '💥', 'booster_battles', 20, 5, 'Win 20 battles in class drafts.', 2),
  ('booster-wins3', 'booster', 'Top of the Table', '👑', 'booster_class_wins', 3, 6, 'Win 3 class drafts.', 2),
  ('booster-finish20', 'booster', 'Pack Ripper', '🎴', 'booster_finishes', 20, 7, 'Finish 20 games.', 2),
  ('booster-days10', 'booster', 'Card Regular', '📅', 'booster_finish_days', 10, 8, 'Finish a game on 10 different days.', 3),
  ('booster-finish60', 'booster', 'Master Drafter', '🐉', 'booster_finishes', 60, 9, 'Finish 60 games.', 3);

-- Class quests: the shared watcher already adds `booster_finishes` for every round. Your rows only.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('booster-daily', 'booster_enabled', 1090, 'days', 'booster_finishes', 1),
  ('booster-total', 'booster_enabled', 1091, 'total', 'booster_finishes', 6);

-- The trophy, given by a watcher on this game's rows only.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('booster-trophy', 'booster', 'Golden Booster Trophy', 'Finish a game on 20 different days.', 'trophy', 'once', null, (select max(sort) + 1 from public.trophy_types));

create function public.booster_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.finish_days >= 20 and old.finish_days < 20 then
    perform public.award_trophy(new.player, 'booster-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Booster Draft trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger booster_trophies_when_saved after update of finish_days on public.duo_players
for each row when (new.game = 'booster') execute function public.booster_save_trophies();

create function public.teacher_booster_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select public.duo_tallies(t.player, t.game) || jsonb_build_object('lastPlayed', t.updated_at)
          from public.booster_saves t where t.player = student);
end;
$$;

-- The class tables a player may sit at (the booster function, before it signs them in): a pupil's own class, or every class a
-- teacher teaches. Null: none.
create function public.booster_rooms(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who record;
  rooms jsonb;
begin
  perform public.gem_keep_check_player(player);
  select p.display_name, p.role = 'teacher' as teacher, p.hidden into who from public.profiles p where p.id = player;
  if who.hidden and not who.teacher then
    return null;
  end if;
  select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name) into rooms
  from public.classes c
  where not c.archived and case when who.teacher
    then exists (select 1 from public.class_teachers t where t.class_id = c.id and t.teacher_id = player)
    else c.id = public.current_class_of(player) end;
  return case when rooms is null then null else jsonb_build_object('name', who.display_name, 'teacher', who.teacher, 'rooms', rooms) end;
end;
$$;

-- One row for each finished class draft a pupil has had counted, so it is only counted once. Notes die within hours, so old rows go.
create table public.booster_ends (
  player uuid not null references public.profiles (id) on delete cascade,
  key text not null check (length(key) between 1 and 80),
  at timestamptz not null default now(),
  primary key (player, key)
);
alter table public.booster_ends enable row level security;
revoke all on public.booster_ends from public, anon, authenticated;

-- A finished class draft, from the room's signed note. False: it was counted already.
create function public.booster_finish(player uuid, game_key text, won boolean, add_up jsonb, highest jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  delete from public.booster_ends e where e.player = booster_finish.player and e.at < now() - interval '7 days';
  insert into public.booster_ends (player, key) values (booster_finish.player, game_key) on conflict on constraint booster_ends_pkey do nothing;
  if not found then
    return false;
  end if;
  insert into public.duo_players (player, game) values (booster_finish.player, 'booster') on conflict on constraint duo_players_pkey do nothing;
  update public.duo_players p
  set finishes = p.finishes + 1,
      finish_days = p.finish_days + case when p.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today, last_finish_at = now(),
      friends = p.friends + coalesce((add_up->>'class')::integer, 0),
      friend_wins = p.friend_wins + case when booster_finish.won then 1 else 0 end,
      sums = public.duo_merge(p.sums, add_up, 'add'),
      bests = public.duo_merge(p.bests, highest, 'max'),
      updated_at = now()
  where p.player = booster_finish.player and p.game = 'booster';
  return true;
end;
$$;

revoke execute on function
  public.teacher_set_booster(boolean, uuid), public.booster_counts(uuid), public.booster_point_rules(), public.booster_players_list(),
  public.booster_last_played(uuid), public.booster_save_trophies(), public.teacher_booster_student(uuid), public.booster_rooms(uuid),
  public.booster_finish(uuid, text, boolean, jsonb, jsonb)
from public, anon, authenticated;
grant execute on function public.teacher_set_booster(boolean, uuid), public.teacher_booster_student(uuid) to authenticated;
grant execute on function public.booster_rooms(uuid), public.booster_finish(uuid, text, boolean, jsonb, jsonb) to service_role;

-- One new Tour table a day: the teacher's Unlimited today list and the Century Chest Bonus Turns Day list (exact edits, so games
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
  E'(''dragon-maths'', ''booster'', '
]]);
select pg_temp.edit_function('public.century_turns_games()', array[array[E'''dragon-maths''', E'''dragon-maths'', ''booster''']]);

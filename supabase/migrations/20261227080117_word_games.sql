-- The word games (Word Battle, Word Factory, Mega Mech, Word Wizards) save to accounts, with points, achievements, a trophy
-- each and leaderboards (docs/plans/literacy-in-hub/PLAN.md, stage 6).
--
-- 1. word_game_saves: one row a player a game. `stash` is the game's own save under its id ({ "word-battle": { … } }), written
--    by the browser, as every ported game's save is: it is believed only within limits. `version` goes up with each save, so
--    two devices never write over each other. Goes finished are counted here, at most one every 30 seconds.
-- 2. Only somebody literacy is open to can read or save (literacy_open_to: teachers, and a class a school admin opened).
-- 3. hub_games.literacy: a game only for them. hub_games_off() lists those games for everybody else, so achievements and points
--    rules hide by themselves.

create table public.word_game_saves (
  player uuid not null references public.profiles (id) on delete cascade,
  game text not null check (game in ('word-battle', 'word-factory', 'mega-mech', 'word-wizards')),
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  finishes integer not null default 0 check (finishes >= 0),
  finish_days integer not null default 0 check (finish_days >= 0),
  last_finish_at timestamptz,
  last_finish_day date,
  -- Goes finished on last_finish_day (the first five a day earn points).
  finishes_that_day integer not null default 0 check (finishes_that_day >= 0),
  updated_at timestamptz not null default now(),
  primary key (player, game)
);
alter table public.word_game_saves enable row level security;
revoke all on public.word_game_saves from anon, authenticated;

-- A whole number from a save, from 0 to `most`; 0 for anything that isn't one.
create function public.word_save_number(j jsonb, most integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(j) = 'number' then least(greatest(floor((j #>> '{}')::numeric), 0), most)::integer else 0 end
$$;

-- What each game's achievements count, from the saves.
create function public.word_games_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with s as (
    select t.game, t.finishes, t.finish_days, t.stash -> t.game as j from public.word_game_saves t where t.player = who),
  b as (select s.finishes, s.finish_days, s.j -> 'bests' as j from s where s.game = 'word-battle'),
  f as (select s.* from s where s.game = 'word-factory'),
  m as (select s.finishes, s.finish_days, s.j -> 'bests' as j from s where s.game = 'mega-mech'),
  w as (select s.* from s where s.game = 'word-wizards'),
  -- One star count per shift, however the save is shaped.
  stars as (select public.word_save_number(e.item, 3) as n
            from f, jsonb_array_elements(case when jsonb_typeof(f.j -> 'stars') = 'array' then f.j -> 'stars' else '[]'::jsonb end)
                      with ordinality as e(item, place)
            where e.place <= 12)
  select jsonb_build_object(
    'word_battle_finishes', coalesce((select b.finishes from b), 0),
    'word_battle_days', coalesce((select b.finish_days from b), 0),
    'word_battle_hit', coalesce((select public.word_save_number(b.j -> 'bestHit', 5000) from b), 0),
    'word_battle_fight', coalesce((select public.word_save_number(b.j -> 'furthest', 500) from b), 0),
    'word_battle_longest', coalesce((select least(length(b.j ->> 'longest'), 16) from b), 0),
    'word_battle_crowns', coalesce((select least((select count(*) from jsonb_object_keys(
      case when jsonb_typeof(b.j -> 'crowns') = 'object' then b.j -> 'crowns' else '{}'::jsonb end)), 20)::integer from b), 0),
    'word_factory_finishes', coalesce((select f.finishes from f), 0),
    'word_factory_days', coalesce((select f.finish_days from f), 0),
    'word_factory_shifts', (select count(*) from stars where stars.n > 0),
    'word_factory_stars', coalesce((select sum(stars.n) from stars), 0),
    'word_factory_streak', coalesce((select public.word_save_number(f.j -> 'bestStreak', 200) from f), 0),
    'word_factory_machines', coalesce((select least(jsonb_array_length(
      case when jsonb_typeof(f.j -> 'machines') = 'array' then f.j -> 'machines' else '[]'::jsonb end), 8) from f), 0),
    'mega_mech_finishes', coalesce((select m.finishes from m), 0),
    'mega_mech_days', coalesce((select m.finish_days from m), 0),
    'mega_mech_monsters', coalesce((select public.word_save_number(m.j -> 'monsters', 500) from m), 0),
    'mega_mech_hit', coalesce((select public.word_save_number(m.j -> 'hit', 5000) from m), 0),
    'mega_mech_sentences', coalesce((select public.word_save_number(m.j -> 'sentences', 100000) from m), 0),
    'mega_mech_blasts', coalesce((select public.word_save_number(m.j -> 'blasts', 100000) from m), 0),
    'word_wizards_finishes', coalesce((select w.finishes from w), 0),
    'word_wizards_days', coalesce((select w.finish_days from w), 0),
    'word_wizards_words', coalesce((select public.word_save_number(w.j -> 'words', 100000) from w), 0),
    'word_wizards_perfect', coalesce((select public.word_save_number(w.j -> 'perfect', 10000) from w), 0))
$$;

-- ---------------------------------------------------------------------------
-- What the game's page calls
-- ---------------------------------------------------------------------------

-- How many achievements and trophies a player has from one word game. The page asks what is new only when this goes up.
create function public.word_game_won(who uuid, which text)
returns integer
language sql
stable
set search_path = ''
as $$
  select ((select count(*) from public.achievements a join public.achievement_types t on t.id = a.achievement where a.player = who and t.game = which)
        + (select count(*) from public.trophies w join public.trophy_types t on t.id = w.trophy where w.player = who and t.game = which))::integer
$$;

-- { stash, version, won }, or null before the first save.
create function public.my_word_game(game text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  if not public.literacy_open_to(auth.uid()) then
    raise exception 'Literacy isn''t open for your class yet.' using errcode = '42501';
  end if;
  return (select jsonb_build_object('stash', t.stash -> t.game, 'version', t.version, 'won', public.word_game_won(t.player, t.game))
          from public.word_game_saves t where t.player = auth.uid() and t.game = my_word_game.game);
end;
$$;

-- Saves if `version` is the one kept (0 before the first save): { saved: true, version, counted, won }. Otherwise another
-- device saved first: { saved: false, version, stash }, and the page puts the two together and tries again.
-- `finished` counts a finished go, if the last counted one was 30 seconds ago or more.
create function public.save_word_game(game text, version integer, stash jsonb, finished boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := public.nz_day(now());
  t public.word_game_saves;
  before jsonb;
  counted boolean := false;
begin
  perform public.require_school_user();
  if not public.literacy_open_to(me) then
    raise exception 'Literacy isn''t open for your class yet.' using errcode = '42501';
  end if;
  if save_word_game.game is null or not exists (select 1 from public.hub_games h where h.id = save_word_game.game and h.literacy)
     or save_word_game.version is null or save_word_game.version < 0
     or jsonb_typeof(save_word_game.stash) is distinct from 'object' or length(save_word_game.stash::text) > 40000 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;

  before := public.word_games_counts(me);
  if save_word_game.version = 0 then
    insert into public.word_game_saves as s (player, game, stash)
    values (me, save_word_game.game, jsonb_build_object(save_word_game.game, save_word_game.stash))
    on conflict on constraint word_game_saves_pkey do nothing
    returning * into t;
  else
    update public.word_game_saves s
    set stash = jsonb_build_object(save_word_game.game, save_word_game.stash), version = s.version + 1, updated_at = now()
    where s.player = me and s.game = save_word_game.game and s.version = save_word_game.version
    returning * into t;
  end if;
  if t.player is null then
    return (select jsonb_build_object('saved', false, 'version', s.version, 'stash', s.stash -> s.game)
            from public.word_game_saves s where s.player = me and s.game = save_word_game.game);
  end if;

  if finished and (t.last_finish_at is null or t.last_finish_at <= now() - interval '30 seconds') then
    counted := true;
    update public.word_game_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        finishes_that_day = case when s.last_finish_day is distinct from today then 1 else s.finishes_that_day + 1 end,
        last_finish_day = today,
        last_finish_at = now()
    where s.player = me and s.game = t.game
    returning * into t;
    if t.finishes_that_day <= 5 then
      perform public.add_game_points(me, t.game, 3, me || ':' || today || ':' || t.finishes_that_day);
    end if;
  end if;

  if public.word_games_counts(me) is distinct from before then
    perform public.game_progress_changed(me, t.game);
  end if;
  return jsonb_build_object('saved', true, 'version', t.version, 'counted', counted, 'won', public.word_game_won(me, t.game));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hub
-- ---------------------------------------------------------------------------

alter table public.hub_games add column literacy boolean not null default false;
comment on column public.hub_games.literacy is 'A game only for somebody literacy is open to (literacy_open_to): off for everybody else.';

create or replace function public.hub_games_off()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  -- No settings row (not a school user) counts as switched off, as for the older games.
  with sw as materialized (select (select to_jsonb(s) from public.settings_of(auth.uid()) s) as row,
                                  coalesce(public.literacy_open_to(auth.uid()), false) as literacy)
  select coalesce(array_agg(h.id), '{}')
  from public.hub_games h, sw
  where (h.switch_column is not null and coalesce((sw.row ->> h.switch_column)::boolean, false) = false)
     or (h.literacy and not sw.literacy)
$$;

create function public.word_games_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array('Finish a go: 3 points, for your first 5 goes each day.'))
$$;

-- hub_games asks each game who plays it and when they last did, with nothing to say which game it is asking for.
create function public.word_battle_players() returns setof uuid language sql stable set search_path = ''
as $$ select t.player from public.word_game_saves t where t.game = 'word-battle' $$;
create function public.word_factory_players() returns setof uuid language sql stable set search_path = ''
as $$ select t.player from public.word_game_saves t where t.game = 'word-factory' $$;
create function public.mega_mech_players() returns setof uuid language sql stable set search_path = ''
as $$ select t.player from public.word_game_saves t where t.game = 'mega-mech' $$;
create function public.word_wizards_players() returns setof uuid language sql stable set search_path = ''
as $$ select t.player from public.word_game_saves t where t.game = 'word-wizards' $$;
create function public.word_battle_last_played(player uuid) returns timestamptz language sql stable set search_path = ''
as $$ select t.updated_at from public.word_game_saves t where t.player = word_battle_last_played.player and t.game = 'word-battle' $$;
create function public.word_factory_last_played(player uuid) returns timestamptz language sql stable set search_path = ''
as $$ select t.updated_at from public.word_game_saves t where t.player = word_factory_last_played.player and t.game = 'word-factory' $$;
create function public.mega_mech_last_played(player uuid) returns timestamptz language sql stable set search_path = ''
as $$ select t.updated_at from public.word_game_saves t where t.player = mega_mech_last_played.player and t.game = 'mega-mech' $$;
create function public.word_wizards_last_played(player uuid) returns timestamptz language sql stable set search_path = ''
as $$ select t.updated_at from public.word_game_saves t where t.player = word_wizards_last_played.player and t.game = 'word-wizards' $$;

insert into public.hub_games (id, literacy, counts_fn, rules_fn, players_fn, last_played_fn, keep_achievements) values
  ('word-battle', true, 'public.word_games_counts(uuid)', 'public.word_games_point_rules()', 'public.word_battle_players()', 'public.word_battle_last_played(uuid)', true),
  ('word-factory', true, 'public.word_games_counts(uuid)', 'public.word_games_point_rules()', 'public.word_factory_players()', 'public.word_factory_last_played(uuid)', true),
  ('mega-mech', true, 'public.word_games_counts(uuid)', 'public.word_games_point_rules()', 'public.mega_mech_players()', 'public.mega_mech_last_played(uuid)', true),
  ('word-wizards', true, 'public.word_games_counts(uuid)', 'public.word_games_point_rules()', 'public.word_wizards_players()', 'public.word_wizards_last_played(uuid)', true);

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, hour, about)
values
  ('word-battle', 'hit', 1, 'Biggest hit', '💥', 'damage', 1, 0, false, 'word_game_saves', 'stash', array['word-battle', 'bests', 'bestHit'], 'max', 1, 5000, null,
   'The most damage one word has done.'),
  ('word-battle', 'fight', 2, 'Furthest fight', '🥾', 'fights', 1, 0, false, 'word_game_saves', 'stash', array['word-battle', 'bests', 'furthest'], 'max', 1, 500, null,
   'The furthest you have got, endless fights and all.'),
  ('word-battle', 'crowns', 3, 'Heroes with crowns', '👑', 'heroes', 1, 0, false, 'word_game_saves', 'stash', array['word-battle', 'bests', 'crowns', '*'], 'count', 1, 20, null,
   'How many heroes have beaten the Word Eater.'),
  ('word-factory', 'stars', 1, 'Factory stars', '⭐', 'stars', 1, 0, false, 'word_game_saves', 'stash', array['word-factory', 'stars', '*'], 'sum', 1, 36, null,
   'Your best stars from every shift, added up.'),
  ('word-factory', 'rush', 2, 'Best word rush', '⏱️', 'words', 1, 0, false, 'word_game_saves', 'stash', array['word-factory', 'rush', '*'], 'max', 1, 60, null,
   'The most real words built in one word rush.'),
  ('word-factory', 'streak', 3, 'Longest streak', '🔥', 'orders', 1, 0, false, 'word_game_saves', 'stash', array['word-factory', 'bestStreak'], 'max', 1, 200, null,
   'The most orders in a row without a miss.'),
  ('mega-mech', 'hit', 1, 'Biggest hit', '💥', 'damage', 1, 0, false, 'word_game_saves', 'stash', array['mega-mech', 'bests', 'hit'], 'max', 1, 5000, null,
   'The most damage one sentence has done.'),
  ('mega-mech', 'monsters', 2, 'Monsters beaten', '👾', 'monsters', 1, 0, false, 'word_game_saves', 'stash', array['mega-mech', 'bests', 'monsters'], 'max', 1, 500, null,
   'The most monsters beaten in one game.'),
  ('mega-mech', 'sentences', 3, 'Sentences built', '📝', 'sentences', 1, 0, false, 'word_game_saves', 'stash', array['mega-mech', 'bests', 'sentences'], 'max', 1, 100000, 1200,
   'All the sentences your mech has ever acted out.'),
  ('word-wizards', 'words', 1, 'Houses lit', '🏠', 'houses', 1, 0, false, 'word_game_saves', 'stash', array['word-wizards', 'words'], 'max', 1, 100000, 1200,
   'Every word you learn lights a house. This is all of them.'),
  ('word-wizards', 'mornings', 2, 'Mornings brought', '🌅', 'mornings', 1, 0, false, 'word_game_saves', 'stash', array['word-wizards', 'mornings'], 'max', 1, 100000, 60,
   'How many times you have brought the morning to the valley.');

insert into public.achievement_measures (measure)
values ('word_battle_finishes'), ('word_battle_days'), ('word_battle_hit'), ('word_battle_fight'), ('word_battle_longest'), ('word_battle_crowns'),
       ('word_factory_finishes'), ('word_factory_days'), ('word_factory_shifts'), ('word_factory_stars'), ('word_factory_streak'), ('word_factory_machines'),
       ('mega_mech_finishes'), ('mega_mech_days'), ('mega_mech_monsters'), ('mega_mech_hit'), ('mega_mech_sentences'), ('mega_mech_blasts'),
       ('word_wizards_finishes'), ('word_wizards_days'), ('word_wizards_words'), ('word_wizards_perfect');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('word-battle-first', 'word-battle', 'First Words', '💬', 'word_battle_finishes', 1, 1, 'Finish your first battle.', 1),
  ('word-battle-long7', 'word-battle', 'Long Shot', '📏', 'word_battle_longest', 7, 2, 'Make a word with 7 letters or more.', 1),
  ('word-battle-fight4', 'word-battle', 'Past the First Boss', '🥾', 'word_battle_fight', 4, 3, 'Get to fight 4.', 1),
  ('word-battle-crown1', 'word-battle', 'Word Eater Eaten', '👑', 'word_battle_crowns', 1, 4, 'Beat the Word Eater.', 2),
  ('word-battle-days10', 'word-battle', 'Battle Days', '📅', 'word_battle_days', 10, 5, 'Finish a battle on 10 different days.', 2),
  ('word-battle-fight15', 'word-battle', 'Endless Words', '♾️', 'word_battle_fight', 15, 6, 'Get to fight 15.', 3),
  ('word-battle-crown6', 'word-battle', 'Six Crowns', '🏰', 'word_battle_crowns', 6, 7, 'Beat the Word Eater with 6 different heroes.', 3),
  ('word-factory-first', 'word-factory', 'Clocked On', '⏰', 'word_factory_finishes', 1, 1, 'Finish your first shift.', 1),
  ('word-factory-machine1', 'word-factory', 'New Machine', '🤖', 'word_factory_machines', 1, 2, 'Buy your first machine.', 1),
  ('word-factory-streak8', 'word-factory', 'On a Roll', '🔥', 'word_factory_streak', 8, 3, 'Get 8 orders in a row right.', 2),
  ('word-factory-shifts6', 'word-factory', 'Halfway Down the Line', '🏭', 'word_factory_shifts', 6, 4, 'Earn a star on 6 different shifts.', 2),
  ('word-factory-days10', 'word-factory', 'Good Worker', '📅', 'word_factory_days', 10, 5, 'Finish a shift on 10 different days.', 2),
  ('word-factory-machines8', 'word-factory', 'Full Factory', '🚀', 'word_factory_machines', 8, 6, 'Buy all 8 machines.', 3),
  ('word-factory-stars36', 'word-factory', 'Spotless', '🌟', 'word_factory_stars', 36, 7, 'Earn all 36 stars.', 3),
  ('mega-mech-first', 'mega-mech', 'Mech Launched', '🤖', 'mega_mech_monsters', 1, 1, 'Beat your first monster.', 1),
  ('mega-mech-sentences20', 'mega-mech', 'Say It, Do It', '📝', 'mega_mech_sentences', 20, 2, 'Build 20 sentences.', 1),
  ('mega-mech-blast3', 'mega-mech', 'Mega Blaster', '⚡', 'mega_mech_blasts', 3, 3, 'Land 3 Mega Blasts.', 1),
  ('mega-mech-monsters8', 'mega-mech', 'Two Cities Saved', '🏙️', 'mega_mech_monsters', 8, 4, 'Beat 8 monsters in one game.', 2),
  ('mega-mech-days10', 'mega-mech', 'Pilot Days', '📅', 'mega_mech_days', 10, 5, 'Finish a game on 10 different days.', 2),
  ('mega-mech-monsters12', 'mega-mech', 'All Cities Safe', '🌏', 'mega_mech_monsters', 12, 6, 'Beat all 12 monsters in one game.', 3),
  ('mega-mech-sentences300', 'mega-mech', 'Sentence Machine', '⚙️', 'mega_mech_sentences', 300, 7, 'Build 300 sentences.', 3),
  ('word-wizards-first', 'word-wizards', 'First Light', '🌅', 'word_wizards_finishes', 1, 1, 'Bring the morning to the valley.', 1),
  ('word-wizards-words25', 'word-wizards', 'Street of Lights', '🏠', 'word_wizards_words', 25, 2, 'Light 25 houses.', 1),
  ('word-wizards-perfect1', 'word-wizards', 'Clear Night', '✨', 'word_wizards_perfect', 1, 3, 'Spell every word right the first time.', 2),
  ('word-wizards-days5', 'word-wizards', 'Five Mornings', '📅', 'word_wizards_days', 5, 4, 'Bring the morning on 5 different days.', 2),
  ('word-wizards-words200', 'word-wizards', 'City of Lights', '🌃', 'word_wizards_words', 200, 5, 'Light 200 houses.', 3),
  ('word-wizards-perfect5', 'word-wizards', 'Grand Wizard', '🧙', 'word_wizards_perfect', 5, 6, 'Spell every word right the first time, 5 times.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('word-battle-trophy', 'word-battle', 'Word Eater''s Crown', 'Beat the Word Eater with 3 different heroes.', 'trophy', 'once', null, 901),
  ('word-factory-trophy', 'word-factory', 'Golden Gear', 'Earn a star on all 12 shifts.', 'trophy', 'once', null, 902),
  ('mega-mech-trophy', 'mega-mech', 'Three Cities Shield', 'Beat all 12 monsters in one game.', 'trophy', 'once', null, 903),
  ('word-wizards-trophy', 'word-wizards', 'Morning Star', 'Bring the morning on 10 different days.', 'trophy', 'once', null, 904);

create function public.word_game_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  prize text := new.game || '-trophy';
  c jsonb;
begin
  if exists (select 1 from public.trophies w where w.player = new.player and w.trophy = prize) then
    return null;
  end if;
  c := public.word_games_counts(new.player);
  if (case new.game
       when 'word-battle' then (c ->> 'word_battle_crowns')::integer >= 3
       when 'word-factory' then (c ->> 'word_factory_shifts')::integer >= 12
       when 'mega-mech' then (c ->> 'mega_mech_monsters')::integer >= 12
       when 'word-wizards' then (c ->> 'word_wizards_days')::integer >= 10
     end) then
    perform public.award_trophy(new.player, prize, '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a word game trophy failed (%)', sqlstate;
  return null;
end;
$$;
create trigger trophies_when_saved after insert or update on public.word_game_saves
for each row execute function public.word_game_trophies();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.word_save_number(jsonb, integer), public.word_games_counts(uuid), public.word_game_won(uuid, text), public.my_word_game(text),
  public.save_word_game(text, integer, jsonb, boolean), public.word_games_point_rules(), public.word_battle_players(),
  public.word_factory_players(), public.mega_mech_players(), public.word_wizards_players(), public.word_battle_last_played(uuid),
  public.word_factory_last_played(uuid), public.mega_mech_last_played(uuid), public.word_wizards_last_played(uuid),
  public.word_game_trophies()
from public, anon, authenticated;
grant execute on function public.my_word_game(text), public.save_word_game(text, integer, jsonb, boolean) to authenticated;

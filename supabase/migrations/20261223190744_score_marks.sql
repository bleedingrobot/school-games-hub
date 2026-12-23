-- Best scores checked as they are saved (full review, 23 Dec 2026, finding F6: most games keep their own save, so a pupil who knows
-- how to change web requests could put any number under a measure's `high` on the board).
--
--   1. game_measures.hour: the most a brilliant pupil could add to the number in an hour's play, with plenty to spare. Null: no
--      check but `low` and `high` (stars, levels, fastest times, and numbers an hour could fill anyway).
--   2. score_marks: the last number that passed, for each pupil and measure. Room for growth builds up by the hour, up to three hours'
--      worth, and each new best uses some. A number that grows faster than that isn't refused (the game carries on, the pupil's save
--      is kept as it is): the board goes on showing the last one that passed, until the number is believable.
--   3. game_bests_board shows the smaller of the save and the mark. Pupils' numbers from before today all count as passed.
--
-- A new game sets `hour` with its measures (docs/game-guide/11-leaderboards.md); the check then starts by itself.

alter table public.game_measures add column hour numeric check (hour > 0);

create table public.score_marks (
  player uuid not null references public.profiles (id) on delete cascade,
  game text not null,
  measure text not null,
  value numeric not null,
  -- Growth still allowed, worked out at `at`.
  room numeric not null,
  at timestamptz not null default now(),
  primary key (player, game, measure),
  foreign key (game, measure) references public.game_measures (game, id) on update cascade on delete cascade
);
create index score_marks_measure on public.score_marks (game, measure);
alter table public.score_marks enable row level security;
revoke all on public.score_marks from anon, authenticated;

-- One pupil's number for a measure, out of their save.
create function public.measure_value(m public.game_measures, who uuid)
returns numeric
language plpgsql
stable
set search_path = ''
as $$
declare
  found_value numeric;
begin
  execute format($q$
    select public.board_pick(array(select v.* from public.%I s, public.board_values(to_jsonb(s.%I), $1) v where s.player = $2), $3, $4, $5)
  $q$, m.src_table, m.src_col)
  into found_value using m.path, who, m.pick, m.low, m.high;
  return found_value;
end;
$$;

-- After a save: marks every checked number that the table holds. Never stops a save.
create function public.mark_scores()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m public.game_measures;
  k public.score_marks;
  v numeric;
  room_now numeric;
  -- The two-player games share one table, seen through a view for each game (<id>_saves).
  source text := case when tg_table_name = 'duo_players' then (to_jsonb(new) ->> 'game') || '_saves' else tg_table_name end;
begin
  for m in select * from public.game_measures g where g.src_table = source and g.hour is not null loop
    v := public.measure_value(m, new.player);
    continue when v is null;
    select * into k from public.score_marks s where s.player = new.player and s.game = m.game and s.measure = m.id;
    continue when k.player is not null and v <= k.value;
    room_now := case when k.player is null then m.hour * 3
                     else least(m.hour * 3, k.room + m.hour * extract(epoch from now() - k.at) / 3600) end;
    continue when v - coalesce(k.value, 0) > room_now;
    insert into public.score_marks as s (player, game, measure, value, room, at)
    values (new.player, m.game, m.id, v, room_now - (v - coalesce(k.value, 0)), now())
    on conflict (player, game, measure) do update set value = excluded.value, room = excluded.room, at = excluded.at;
  end loop;
  return null;
exception when others then
  raise warning 'mark_scores: % on %', sqlerrm, tg_table_name;
  return null;
end;
$$;

-- Starts the check on a save table as soon as one of its measures has an `hour`; what is saved already counts as passed.
create function public.watch_measure()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept_in text := case when (select c.relkind from pg_catalog.pg_class c where c.oid = format('public.%I', new.src_table)::regclass) = 'v'
                       then 'duo_players' else new.src_table end;
begin
  if new.hour is null then
    return null;
  end if;
  if not exists (select 1 from pg_catalog.pg_trigger t
                 where t.tgname = 'mark_scores' and t.tgrelid = format('public.%I', kept_in)::regclass) then
    execute format('create trigger mark_scores after insert or update on public.%I for each row execute function public.mark_scores()', kept_in);
  end if;
  execute format($q$
    insert into public.score_marks (player, game, measure, value, room)
    select p.player, $1.game, $1.id, x.value, $1.hour * 3
    from (select distinct s.player from public.%I s) p, lateral (select public.measure_value($1, p.player) as value) x
    where x.value is not null
    on conflict (player, game, measure) do nothing
  $q$, new.src_table) using new;
  return null;
end;
$$;

create trigger watch_measure after insert or update of hour, src_table on public.game_measures
  for each row execute function public.watch_measure();

revoke execute on function public.measure_value(public.game_measures, uuid), public.mark_scores(), public.watch_measure() from public, anon, authenticated;

-- The board, as in 20261222112455_game_bests.sql, but never more than the last number that passed.
create or replace function public.game_bests_board(game text, measure text, scope text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m public.game_measures;
  list jsonb;
  found_rows jsonb;
begin
  perform public.require_school_user();
  select jsonb_agg(jsonb_build_object('id', g.id, 'label', g.label, 'emoji', g.emoji, 'unit', g.unit, 'decimals', g.decimals,
                                      'lower', g.lower_is_better, 'about', g.about) order by g.sort)
  into list from public.game_measures g where g.game = game_bests_board.game;
  if list is null then
    return jsonb_build_object('measures', '[]'::jsonb, 'measure', null, 'rows', '[]'::jsonb);
  end if;
  select * into m from public.game_measures g
  where g.game = game_bests_board.game and (game_bests_board.measure is null or g.id = game_bests_board.measure)
  order by g.sort limit 1;
  if m.id is null then
    raise exception 'That leaderboard doesn''t exist.' using errcode = '22023';
  end if;
  execute format($q$
    with pupils as materialized (select * from public.board_pupils($1)),
    scored as (
      select p.id, p.display_name, p.avatar,
             round(case when $9 then least(saved.value, k.value) else saved.value end * $6, $7) as value
      from pupils p
      cross join lateral (select public.board_pick(array(
        select v.* from public.%I s, public.board_values(to_jsonb(s.%I), $2) v where s.player = p.id), $3, $4, $5) as value) saved
      left join public.score_marks k on k.player = p.id and k.game = $10 and k.measure = $11
      where saved.value is not null and (k.player is not null or not $9)),
    ranked as (
      select r.*, rank() over (order by r.value * $8)::integer as place,
             row_number() over (order by r.value * $8, r.display_name)::integer as n
      from scored r where r.value is not null)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'value', r.value,
                                        'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()
  $q$, m.src_table, m.src_col)
  into found_rows
  using scope, m.path, m.pick, m.low, m.high, m.scale, m.decimals, case when m.lower_is_better then 1 else -1 end,
        m.hour is not null, m.game, m.id;
  return jsonb_build_object('measures', list, 'measure', m.id, 'rows', coalesce(found_rows, '[]'::jsonb));
end;
$$;

-- Maze Duel keeps its fastest time in thousandths, so its limits left every time off the board.
update public.game_measures set low = 5000, high = 90000 where game = 'mazeduel' and id = 'fast';
-- The endless staircase and the Long Road go on for as long as a pupil can hold on.
update public.game_measures set high = 20000 where game = 'parkour' and id = 'climb';
update public.game_measures set high = 60000 where game = 'tandem' and id = 'road';

-- Fastest times nobody could really do, from each course's length and top speed.
update public.game_measures g set low = v.low from (values
  ('bite', 'cake', 32),
  ('clay', 'recruit', 160),
  ('doodle', 'sunday-lane', 2.4),
  ('fluff', 'ratty', 9600),
  ('hyperforge', 'lap', 17600),
  ('parkour', 'moon-time', 14.4),
  ('pom', 'quick', 20),
  ('rocketcars', 'lap', 4000),
  ('rocketcars', 'school', 16000),
  ('siege', 'great', 9.6),
  ('skyway', 'time', 28),
  ('snack', 'suburb-time', 48),
  ('spout', 'suburb-time', 72),
  ('tanks', 'stage1', 9.6),
  ('tornado', 'fast', 6.4),
  ('waveriders', 'lap', 16000)
) v(game, id, low) where g.game = v.game and g.id = v.id;

-- An hour's play, from each game's own rules, doubled and doubled again.
update public.game_measures g set hour = v.hour from (values
  ('attic', 'combo', 48),
  ('attic', 'mice', 800),
  ('attic', 'stars', 1800),
  ('barrelwing', 'sprint', 1200000),
  ('bashers', 'streak', 480),
  ('bite', 'whole', 6000),
  ('blob', 'cheered', 12000),
  ('blocky', 'all-heroes', 14400),
  ('boat', 'storm', 2000000),
  ('boostball', 'goals', 800),
  ('boostball', 'hattricks', 80),
  ('boostball', 'wins', 80),
  ('brawl', 'flawless', 960),
  ('brawl', 'wins', 480),
  ('bumper', 'splashes', 7200),
  ('capy', 'streak', 800),
  ('catduck', 'best', 16000000),
  ('catduck', 'endless', 16000000),
  ('cinderwatch', 'flawless', 120),
  ('cinderwatch', 'monsters', 24000),
  ('citty', 'monsters', 3000),
  ('claw', 'catches', 1600),
  ('claw', 'stars', 16000),
  ('clay', 'coins', 200000),
  ('clay', 'endless', 400),
  ('clay', 'popped', 200000),
  ('cozy', 'perfect-dishes', 720),
  ('cranky', 'bonked', 2000),
  ('deepglow', 'popped', 6000),
  ('derby', 'matches', 500),
  ('derby', 'points', 40000),
  ('derby', 'wins', 300),
  ('discdogs', 'cups', 40),
  ('discdogs', 'points', 4000),
  ('discdogs', 'wins', 200),
  ('domino', 'fallen', 200000),
  ('ember', 'saved', 3000),
  ('falcon', 'popped', 60000),
  ('fluff', 'cheered', 6000),
  ('fruit', 'sliced', 60000),
  ('golf', 'aces', 1200),
  ('golf', 'rounds', 200),
  ('hearthlight', 'crops', 6000),
  ('hearthlight', 'earned', 400000),
  ('hearthlight', 'fish', 1600),
  ('hearthlight', 'found', 240),
  ('hivebound', 'flown', 80000),
  ('hivebound', 'pouches', 720),
  ('hockey', 'top-wins', 240),
  ('hollow', 'harvest', 24000),
  ('hollow', 'orders', 80),
  ('hollow', 'ribbons', 24),
  ('hotair', 'flown', 440000),
  ('hotair', 'perfect', 480),
  ('hyperforge', 'loops', 8000),
  ('hyperforge', 'sparks', 300000),
  ('hyperforge', 'won', 240),
  ('kaiju', 'buildings', 20000),
  ('kaiju', 'combo', 10000),
  ('kaiju', 'one-run', 2000),
  ('kaiju', 'score', 10000000),
  ('kitchen', 'meals', 2400),
  ('klepto', 'escapes', 1600),
  ('klepto', 'night', 20),
  ('magicstar', 'score', 1000000),
  ('magicstar', 'stars', 120),
  ('match', 'score', 3000000),
  ('mazeduel', 'days', 4),
  ('mazeduel', 'mazes', 600),
  ('menagerie', 'runs', 2000),
  ('merry', 'dog-stars', 40000),
  ('merry', 'pigeons', 8000),
  ('merry', 'treasures', 1000),
  ('mist', 'races', 480),
  ('moon', 'landings', 600),
  ('orbit', 'most', 30000),
  ('overdrive', 'knocked', 2400),
  ('overdrive', 'money', 3000000),
  ('overdrive', 'won', 200),
  ('parkour', 'levels', 720),
  ('pelico', 'flips', 6000),
  ('penalty', 'saves', 2000),
  ('penalty', 'streak', 800),
  ('pingpong', 'won', 300),
  ('pizza', 'delivered', 1200),
  ('plane', 'flight', 5400),
  ('pom', 'most', 60000),
  ('pom', 'sent', 120000),
  ('quimble', 'knocked', 6000),
  ('quimble', 'wins', 80),
  ('rails', 'goals', 300),
  ('rails', 'passengers', 40000),
  ('reel', 'coins', 400000),
  ('reel', 'fish', 2000),
  ('reel', 'race-wins', 480),
  ('roadster', 'jramp', 120000),
  ('roadster', 'jump', 120000),
  ('rocketcars', 'coins', 200000),
  ('rocketcars', 'won', 300),
  ('rugby', 'goals', 2000),
  ('safari', 'puzzles', 1200),
  ('salvage', 'earned', 200000),
  ('salvage', 'finds', 1000),
  ('saucer', 'rush', 16000000),
  ('saucer', 'snatched', 30000),
  ('seabattle', 'voyage', 120),
  ('siege', 'walls', 2400),
  ('skijump', 'perfect', 1600),
  ('skybreak', 'kills', 12000),
  ('skybreak', 'score', 6000000),
  ('skybreak', 'wave', 800),
  ('skyway', 'stars', 40000),
  ('skyway', 'wins', 500),
  ('slime', 'fusions', 600),
  ('slime', 'won', 1200),
  ('snack', 'total', 600000),
  ('snowdrift', 'fish', 3000),
  ('spout', 'combo', 20000),
  ('spout', 'total', 500000),
  ('squirm', 'meadow', 1000),
  ('squirm', 'streak', 1000),
  ('stride', 'beaten', 12000),
  ('stride', 'rush', 2000000),
  ('tanks', 'kills', 16000),
  ('tornado', 'broken', 200000),
  ('tornado', 'earned', 200000),
  ('toybox', 'laid', 16000),
  ('valor', 'beaten', 800),
  ('valor', 'rush', 480),
  ('volley', 'points', 3000),
  ('wand', 'wins', 600),
  ('waveriders', 'shells', 50000),
  ('waveriders', 'won', 160),
  ('whisker', 'cleared', 480),
  ('whisker', 'score', 3000000),
  ('wobble', 'races', 400),
  ('wobble', 'wins', 400)
) v(game, id, hour) where g.game = v.game and g.id = v.id;

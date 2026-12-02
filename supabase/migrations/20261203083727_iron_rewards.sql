-- Iron Thunder, Stage 8a: achievements, trophies and the best-lap board (docs/IRON-PLAN.md, section 10).
-- 1. Three more counts on iron_progress (orange boosts, most crates right in one race, flawless Derby wins), added up by
--    record_iron_race from what the server's replay found (extras.feats); then the hub checks achievements.
-- 2. Achievements through hub_games (iron_counts gains the new measures; iron_players re-awards on a rebuild).
-- 3. Trophies: the Iron Crown (gold in all 4 cups, once) and Wrecking Crew (win a live race against 3 classmates, once a
--    season), from small watchers on iron_progress and iron_live_racers that can never stop a save.
-- 4. iron_board(scope, track): best Time Trial lap per track on 🎮 Game boards (own school, pupils only). Times, never maths.
-- 5. The Progress tab's "cups won" column (teacher_progress_other_games + an iron block).

alter table public.iron_progress
  add column orange_boosts integer not null default 0 check (orange_boosts >= 0),
  add column best_crates integer not null default 0 check (best_crates between 0 and 40),
  add column derby_flawless integer not null default 0 check (derby_flawless >= 0);

-- ---------------------------------------------------------------------------
-- 1. record_iron_race (copy of 20261203083045_iron_arena.sql) + the feats
-- ---------------------------------------------------------------------------

create or replace function public.record_iron_race(player uuid, seed integer, place integer, steps integer, best_lap integer, coins integer,
  points integer, inputs text, unlimited boolean, extras jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  mode text := coalesce(extras ->> 'mode', 'quick');
  had public.iron_progress;
  saved jsonb;
  status text;
  won jsonb;
  old_lap integer;
  lap integer;
  feats jsonb := case when jsonb_typeof(extras -> 'feats') = 'object' then extras -> 'feats' end;
begin
  perform public.gem_keep_check_player(player);
  if mode not in ('quick', 'cup', 'trial', 'elim', 'derby', 'ffa', 'flag') then
    raise exception 'That race is not right.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('iron:' || player::text, 0));
  select * into had from public.iron_progress p where p.player = record_iron_race.player;

  -- A later cup race must still be the next race of the cup in progress (an already finished race is a duplicate).
  if mode = 'cup' and coalesce((extras #>> '{expect,race}')::integer, 0) > 0
     and exists (select 1 from public.iron_races r
                 where r.player = record_iron_race.player and r.seed = record_iron_race.seed and r.finished_at is null)
     and (had.cup_run is null
          or had.cup_run ->> 'cup' is distinct from extras #>> '{expect,cup}'
          or (had.cup_run ->> 'tier')::integer is distinct from (extras #>> '{expect,tier}')::integer
          or (had.cup_run ->> 'race')::integer is distinct from (extras #>> '{expect,race}')::integer) then
    return jsonb_build_object('status', 'stale', 'today',
      case when had.day = (now() at time zone 'Pacific/Auckland')::date then had.day_races else 0 end, 'coins', coalesce(had.coins, 0));
  end if;

  saved := public.record_iron_finish(player, seed, place, steps, best_lap, coins, points, inputs, unlimited);
  status := saved ->> 'status';
  if status not in ('best', 'saved') then
    return saved;
  end if;

  -- The best race time counts 3-lap races against the pack only (Quick Race and Grand Prix).
  if mode in ('trial', 'elim', 'derby', 'ffa', 'flag') then
    update public.iron_progress p set best_steps = coalesce(had.best_steps, 0) where p.player = record_iron_race.player;
    status := 'saved';
  end if;

  if mode = 'cup' then
    won := case when jsonb_typeof(extras -> 'cups') = 'object' then extras -> 'cups' end;
    update public.iron_progress p
    set cup_run = case when jsonb_typeof(extras -> 'run') = 'object' then extras -> 'run' end,
        cups = coalesce(won, p.cups),
        cups_won = case when won is null then p.cups_won
                        else (select coalesce(sum(least(3, greatest(0, (v.value)::integer))), 0)::integer
                              from jsonb_each_text(won) v where v.value ~ '^[0-9]+$') end
    where p.player = record_iron_race.player;
  end if;

  if mode = 'trial' and jsonb_typeof(extras -> 'trial') = 'object' then
    lap := coalesce((extras #>> '{trial,lap}')::integer, 0);
    select t.best_lap into old_lap from public.iron_trials t
    where t.player = record_iron_race.player and t.track = extras #>> '{trial,track}';
    if lap > 0 and (old_lap is null or lap < old_lap) then
      insert into public.iron_trials as t (player, track, best_lap, seed, setup, inputs)
      values (player, extras #>> '{trial,track}', lap, seed, extras #> '{trial,setup}', coalesce(extras #>> '{trial,inputs}', ''))
      on conflict on constraint iron_trials_pkey do update
      set best_lap = excluded.best_lap, seed = excluded.seed, setup = excluded.setup, inputs = excluded.inputs, updated_at = now();
      status := 'best';
    end if;
  end if;

  -- Stage 8a: what the replay found (orange boosts, crates right, a Derby won with every life), for the achievements.
  if feats is not null then
    update public.iron_progress p
    set orange_boosts = p.orange_boosts + least(60, greatest(0, coalesce((feats ->> 'orange')::integer, 0))),
        best_crates = greatest(p.best_crates, least(40, greatest(0, coalesce((feats ->> 'crates')::integer, 0)))),
        derby_flawless = p.derby_flawless + case when mode = 'derby' and feats ->> 'flawless' = 'true' then 1 else 0 end
    where p.player = record_iron_race.player;
  end if;
  if feats is not null or mode = 'cup' then
    begin
      perform public.game_progress_changed(player, 'iron');
    exception when others then
      raise warning 'Iron Thunder achievements failed (%)', sqlstate;
    end;
  end if;

  return saved || jsonb_build_object('status', status);
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

create or replace function public.iron_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'iron_races', coalesce(p.races, 0),
    'iron_wins', coalesce(p.wins, 0),
    'iron_podiums', coalesce(p.podiums, 0),
    'iron_cups', coalesce(p.cups_won, 0),
    'iron_gold_cups', coalesce((select count(*)::integer from jsonb_each_text(p.cups) v where v.value ~ '^[0-9]+$' and v.value::integer >= 3), 0),
    'iron_orange', coalesce(p.orange_boosts, 0),
    'iron_derby_flawless', coalesce(p.derby_flawless, 0),
    'iron_crates_maths_right', coalesce(p.best_crates, 0))
  from (select 1) one
  left join public.iron_progress p on p.player = who
$$;

create function public.iron_players()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.player from public.iron_progress p
$$;

update public.hub_games set players_fn = 'public.iron_players()'::regprocedure where id = 'iron';

insert into public.achievement_measures (measure) values
  ('iron_races'), ('iron_wins'), ('iron_cups'), ('iron_gold_cups'), ('iron_orange'), ('iron_derby_flawless'), ('iron_crates_maths_right')
on conflict do nothing;

-- Crate Brain ends in maths_right, so the boards leave it out (game guide). 5 in one race: a race has about 6 crates.
insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('iron-green-light', 'iron', 'Green Light', '🚦', 'iron_races', 1, 1, 'Finish your first race in Iron Thunder.', 1),
  ('iron-chequered-flag', 'iron', 'Chequered Flag', '🏁', 'iron_wins', 1, 2, 'Win a race in Iron Thunder.', 1),
  ('iron-orange-fury', 'iron', 'Orange Fury', '🔥', 'iron_orange', 10, 3, 'Do 10 orange-flame powerslide boosts.', 1),
  ('iron-cup-crusher', 'iron', 'Cup Crusher', '🏆', 'iron_cups', 1, 4, 'Win a Grand Prix cup in Iron Thunder.', 2),
  ('iron-crate-brain', 'iron', 'Crate Brain', '🧠', 'iron_crates_maths_right', 5, 5, 'Answer 5 weapon crates right in one race.', 2),
  ('iron-gold-rush', 'iron', 'Gold Rush', '🥇', 'iron_gold_cups', 1, 6, 'Win a Grand Prix cup on Gold.', 2),
  ('iron-last-standing', 'iron', 'Last Car Standing', '💥', 'iron_derby_flawless', 1, 7, 'Win a Demolition Derby with all 3 lives left.', 3),
  ('iron-crown', 'iron', 'Iron Crown', '👑', 'iron_gold_cups', 4, 8, 'Win all 4 Grand Prix cups on Gold.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies (no points; a trophy that fails never stops a save)
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('iron-crown', 'iron', 'Iron Crown', 'Win all 4 Grand Prix cups on Gold in Iron Thunder.', 'trophy', 'once', null, 380),
  ('iron-wrecking-crew', 'iron', 'Wrecking Crew', 'Win a live Iron Thunder race against 3 classmates.', 'trophy', 'season', null, 381);

create function public.iron_crown_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if (select count(*) from jsonb_each_text(new.cups) v where v.value ~ '^[0-9]+$' and v.value::integer >= 3) >= 4 then
      perform public.award_trophy(new.player, 'iron-crown');
    end if;
  exception when others then
    raise warning 'Iron Crown trophy for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

create trigger iron_crown_after_save
after update of cups on public.iron_progress
for each row when (new.cups is distinct from old.cups) execute function public.iron_crown_check();

create function public.iron_wrecking_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if new.place = 1 and old.place is distinct from 1
       and (select count(*) from public.iron_live_racers r where r.live_id = new.live_id) >= 4 then
      perform public.award_trophy(new.player, 'iron-wrecking-crew');
    end if;
  exception when others then
    raise warning 'Wrecking Crew trophy for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

create trigger iron_wrecking_after_finish
after update of place on public.iron_live_racers
for each row execute function public.iron_wrecking_check();

-- Back-award from what is saved today (both are new, so this is only for anyone who got there already).
do $$
declare
  r record;
begin
  for r in select p.player from public.iron_progress p
           where (select count(*) from jsonb_each_text(p.cups) v where v.value ~ '^[0-9]+$' and v.value::integer >= 3) >= 4 loop
    begin
      perform public.award_trophy(r.player, 'iron-crown');
    exception when others then
      raise warning 'Iron Crown back-award: %', sqlerrm;
    end;
  end loop;
  for r in select x.player from public.iron_live_racers x
           where x.place = 1 and (select count(*) from public.iron_live_racers y where y.live_id = x.live_id) >= 4 loop
    begin
      perform public.award_trophy(r.player, 'iron-wrecking-crew');
    exception when others then
      raise warning 'Wrecking Crew back-award: %', sqlerrm;
    end;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. The best-lap board (Time Trial laps, per track): own school, pupils only
-- ---------------------------------------------------------------------------

create function public.iron_board(scope text default 'school', track text default 'scrapyard')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  return coalesce((
    with pupils as (select * from public.board_pupils(scope)),
    placed as (
      select p.id, p.display_name, p.avatar, t.best_lap
      from pupils p
      join public.iron_trials t on t.player = p.id and t.track = iron_board.track
      where t.best_lap > 0),
    ranked as (
      select r.*, rank() over (order by r.best_lap asc)::integer as place,
             row_number() over (order by r.best_lap asc, r.display_name)::integer as n
      from placed r)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'lap', r.best_lap,
                                        'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()), '[]'::jsonb);
end;
$$;

revoke execute on function public.iron_players(), public.iron_crown_check(), public.iron_wrecking_check(), public.iron_board(text, text)
from public, anon, authenticated;
grant execute on function public.iron_board(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. The Progress tab's "cups won" column: teacher_progress_other_games from its newest body (20261129094442_potion.sql)
--    plus an iron block (cup tiers won, of 12).
-- ---------------------------------------------------------------------------

create or replace function public.teacher_progress_other_games(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return (
    with students as (
      select s.id from public.my_students() s(id)
      where exists (select 1 from public.class_members m where m.student_id = s.id and m.class_id = target_class)
    ),
    rows as (
      select g.player as student, 'gem-keep' as game,
             coalesce(max(g.level_number) filter (where g.result = 'won'), 0) as value, max(g.finished_at) as at
        from public.gem_keep_runs g join students s on s.id = g.player group by g.player
      union all
      select d.player, 'diamond', coalesce((d.state ->> 'deepest')::integer, 0), d.updated_at
        from public.diamond_players d join students s on s.id = d.player
      union all
      select h.player, 'dragon-maths', coalesce((h.hero ->> 'level')::integer, 0), h.saved_at
        from public.lord_heroes h join students s on s.id = h.player
      union all
      select b.player, 'bond-match', sum(b.best_stars)::integer, max(b.updated_at)
        from public.bond_match_bests b join students s on s.id = b.player group by b.player
      union all
      select t.player, 'toonflap',
             (select count(*) from jsonb_each(t.progress -> 'levels') l(id, rec) where (l.rec ->> 'finishes')::int > 0)::integer, t.updated_at
        from public.toonflap_progress t join students s on s.id = t.player
      union all
      select o.player, 'orderup', o.passed, o.updated_at
        from public.orderup_progress o join students s on s.id = o.player
      union all
      select p.player, 'glyph', coalesce((p.progress ->> 'passed')::integer, 0),
             (select max(g.started_at) from public.glyph_goes g where g.player = p.player)
        from public.glyph_progress p join students s on s.id = p.player
      union all
      select gs.player, 'goblinstorm', cardinality(gs.bosses),
             (select max(r.started_at) from public.goblinstorm_runs r where r.player = gs.player)
        from public.goblinstorm_saves gs join students s on s.id = gs.player
      union all
      select c.player, 'circuit', (count(*) filter (where c.finishes > 0))::integer, max(c.updated_at)
        from public.circuit_progress c join students s on s.id = c.player group by c.player
      union all
      select w.player, 'starweb',
             (select count(*) from jsonb_each_text(coalesce(w.progress -> 'tables', '{}'::jsonb)) t(k, m) where t.m::int >= 1)::integer,
             (select max(k.saved_at) from public.starweb_skies k where k.player = w.player)
        from public.starweb_progress w join students s on s.id = w.player
      union all
      select bq.player, 'bonkers', coalesce((bq.progress ->> 'level')::integer, 1), bq.updated_at
        from public.bonkers_progress bq join students s on s.id = bq.player
      union all
      select ps.player, 'potion', coalesce(floor((ps.data -> 'shop' ->> 'kinds')::numeric)::integer, 0), ps.updated_at
        from public.potion_shops ps join students s on s.id = ps.player
      union all
      select ip.player, 'iron', ip.cups_won, ip.updated_at
        from public.iron_progress ip join students s on s.id = ip.player
    )
    select coalesce(jsonb_agg(jsonb_build_object('student', r.student, 'game', r.game, 'value', r.value, 'at', r.at)
                              order by r.game, r.student), '[]'::jsonb)
    from rows r
  );
end;
$$;

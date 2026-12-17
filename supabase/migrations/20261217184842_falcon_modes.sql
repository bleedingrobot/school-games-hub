-- Falcon Flight's modes (docs/plans/falcon-areas/PLAN.md stage A.4): Boss Rush and Endless Skies, open once the Swarm Queen is
-- beaten. A mode run is kept in falcon_runs exactly like a wave (the server function replays its inputs), with wave 'rush' or
-- 'endless', and a run that got to the end (all ten bosses; the whole ten minutes) is saved with outcome 'finished'. So the two
-- checks on falcon_runs and falcon_finish's check take the new values. Nothing else changes and no row is touched: the runs
-- already kept all pass the new checks. The modes' records (progress.modes, progress.farPopped) live in falcon_saves.progress
-- (shared/falcon/collection.ts), read by stage A.5's achievements.

alter table public.falcon_runs drop constraint falcon_runs_wave_check;
alter table public.falcon_runs add constraint falcon_runs_wave_check check (wave ~ '^[0-9]{1,2}$' or wave in ('rush', 'endless'));
alter table public.falcon_runs drop constraint falcon_runs_outcome_check;
alter table public.falcon_runs add constraint falcon_runs_outcome_check check (outcome is null or outcome in ('cleared', 'limped', 'finished'));

-- The body of 20261217151112_falcon.sql with 'finished' allowed.
create or replace function public.falcon_finish(
  player uuid, seed text, version integer, progress jsonb, inputs text, outcome text, medal text, stars integer,
  stars_banked integer, popped integer, poppable integer, crates_right integer, shield_left integer, bombs_used integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(progress) is distinct from 'object' or inputs is null or outcome is null or outcome not in ('cleared', 'limped', 'finished')
     or (medal is not null and medal not in ('gold', 'silver', 'bronze'))
     or stars is null or stars < 0 or stars_banked is null or stars_banked < 0 or popped is null or popped < 0
     or poppable is null or poppable < 0 or crates_right is null or crates_right < 0 or shield_left is null or shield_left < 0
     or bombs_used is null or bombs_used < 0 or version is null or version < 0 then
    raise exception 'That flight is not right.' using errcode = '22023';
  end if;
  perform 1 from public.falcon_runs r where r.player = falcon_finish.player and r.seed = falcon_finish.seed and r.open for update;
  if not found then
    return false;
  end if;
  if version = 0 then
    insert into public.falcon_saves (player, progress) values (player, progress)
    on conflict on constraint falcon_saves_pkey do nothing;
  else
    update public.falcon_saves t
    set progress = falcon_finish.progress, version = t.version + 1, updated_at = now()
    where t.player = falcon_finish.player and t.version = falcon_finish.version;
  end if;
  if not found then
    return false;
  end if;
  update public.falcon_runs r
  set open = false, finished_at = now(), finished_day = (now() at time zone 'Pacific/Auckland')::date,
      inputs = falcon_finish.inputs, outcome = falcon_finish.outcome, medal = falcon_finish.medal, stars = falcon_finish.stars,
      stars_banked = falcon_finish.stars_banked, popped = falcon_finish.popped, poppable = falcon_finish.poppable,
      crates_right = falcon_finish.crates_right, shield_left = falcon_finish.shield_left, bombs_used = falcon_finish.bombs_used
  where r.player = falcon_finish.player and r.seed = falcon_finish.seed;
  return true;
end;
$$;

-- Diamond Drop: take the Fablet Rose back from pupils who used the Leave reroll (James, 2 Dec 2026, his own ask in the
-- project thread). Pupils who pressed Leave (a go under 10 seconds, not passed) 20 or more times on 2 Dec 2026 lose their
-- Fablet Rose page (even one won before that day), the Fablet Rose picture and the Fablet Rose Finder achievement, and
-- get a one-time Gem Book note saying how many times they reset. Runs once; the date is fixed.
-- live-ok: destructive
create temp table rose_takeback on commit drop as
select player,
  count(*) filter (where extract(epoch from ended_at - started_at) < 10 and not coalesce((result ->> 'passed')::boolean, false))::integer as resets
from public.diamond_levels
where (started_at at time zone 'Pacific/Auckland')::date = date '2026-12-02' and result is not null
group by player
having count(*) filter (where extract(epoch from ended_at - started_at) < 10 and not coalesce((result ->> 'passed')::boolean, false)) >= 20;

update public.diamond_players d
set state = jsonb_set(d.state #- '{lifetime,rare,phoenixGem}', '{note}', jsonb_build_object('kind', 'roseRemoved', 'resets', r.resets)),
  version = d.version + 1,
  updated_at = now()
from rose_takeback r
where r.player = d.player;

delete from public.trophies where trophy = 'diamond-phoenix' and player in (select player from rose_takeback);
delete from public.achievements where achievement = 'diamond-phoenix' and player in (select player from rose_takeback);

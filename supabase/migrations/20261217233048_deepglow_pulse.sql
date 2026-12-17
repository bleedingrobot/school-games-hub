-- Deepglow (docs/DEEPGLOW-PLAN.md): Site Pulse counts every finished run (cleared or fainted) from deepglow_runs, and leaves
-- Deepglow's scored_games rows out (only the day's first point runs write one). The rest is the body from
-- 20261217161020_falcon_pulse.sql unchanged.

create or replace function public.pulse_plays(school integer)
returns table (game text, player uuid, at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with kids as (
    select p.id from public.profiles p where p.school_id = school and p.role = 'student' and not p.hidden
  ),
  plays(game, player, at) as (
    select s.game, s.player, s.finished_at from public.scored_games s
    where s.game not in ('toonflap', 'goblinstorm', 'decree', 'mine', 'starweb', 'circuit', 'gem-keep', 'trader', 'classlive', 'showdown', 'kingdom', 'marble', 'potion', 'neonjump', 'falcon', 'deepglow')
    union all select 'marble', r.player, r.created_at from public.marble_runs r
    union all select 'kingdom', r.player, r.created_at from public.kingdom_reigns r
    union all select 'decree', r.player, r.finished_at from public.decree_reigns r where r.finished_at is not null
    union all select 'toonflap', r.player, r.finished_at from public.toonflap_runs r where r.finished_at is not null
    union all select 'neonjump', r.player, r.finished_at from public.neonjump_runs r where r.finished_at is not null
    union all select 'falcon', r.player, r.finished_at from public.falcon_runs r where r.finished_at is not null
    union all select 'deepglow', r.player, r.finished_at from public.deepglow_runs r where r.finished_at is not null
    union all select 'goblinstorm', r.player, r.finished_at from public.goblinstorm_runs r where r.finished_at is not null
    union all select 'circuit', r.player, r.created_at from public.circuit_runs r
    union all select 'iron', r.player, r.finished_at from public.iron_races r where r.finished_at is not null
    union all select 'century', d.player, (d.day + time '12:00') at time zone 'Pacific/Auckland' from public.century_days d where d.answered > 0
    union all select 'mine', r.player, r.created_at from public.mine_runs r
    union all select 'gem-keep', r.player, r.finished_at from public.gem_keep_runs r
    union all select 'starweb', r.player, r.finished_at from public.starweb_skies r where r.finished_at is not null
    union all select 'glyph', r.player, r.started_at from public.glyph_goes r
    union all select 'orderup', r.player, r.started_at from public.orderup_sets r
    union all select 'trader', q.player, min(q.at) from public.question_log q where q.game = 'trader'
      group by q.player, (q.at at time zone 'Pacific/Auckland')::date
    union all select 'potion', q.player, min(q.at) from public.question_log q where q.game = 'potion'
      group by q.player, (q.at at time zone 'Pacific/Auckland')::date
    union all select 'beanstalk', r.player, r.finished_at from public.beanstalk_rounds r where r.finished_at is not null
    union all select 'hop', r.player, r.finished_at from public.hop_rounds r where r.finished_at is not null
    union all select 'pipi', r.player, r.finished_at from public.pipi_rounds r where r.finished_at is not null
    union all select 'korora', r.player, r.finished_at from public.korora_rounds r where r.finished_at is not null
    union all select 'weka', r.player, r.finished_at from public.weka_rounds r where r.finished_at is not null
    union all select 'tui', r.player, r.finished_at from public.tui_rounds r where r.finished_at is not null
    union all select 'robin', r.player, r.finished_at from public.robin_rounds r where r.finished_at is not null
    union all select 'parrot', r.player, r.finished_at from public.parrot_rounds r where r.finished_at is not null
    union all select 'lizard', r.player, r.finished_at from public.lizard_rounds r where r.finished_at is not null
    union all select 'pigeon', r.player, r.finished_at from public.pigeon_rounds r where r.finished_at is not null
    union all select 'swamphen', r.player, r.finished_at from public.swamphen_rounds r where r.finished_at is not null
    union all select case t.kind when 'quick' then 'quick-looks' else 'training' end, t.player, t.finished_at
      from public.training_sessions t where t.finished_at is not null and t.kind in ('quick', 'facts')
    union all select 'classlive', c.player, r.opened_at
      from public.classlive_players c join public.classlive_rooms r on r.id = c.room
    union all select 'showdown', c.player, r.opened_at
      from public.showdown_players c join public.showdown_rooms r on r.id = c.room
  )
  select pl.game, pl.player, pl.at from plays pl join kids k on k.id = pl.player where pl.at is not null
$$;

revoke all on function public.pulse_plays(integer) from public, anon, authenticated;

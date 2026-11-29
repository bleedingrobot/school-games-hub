-- Games Hub Pulse: new games counted right (James, 29 Nov 2026 NZ). Replaces pulse_plays from
-- 20261127074205_teacher_pulse.sql with one change: Potion Shop (potion) is an idle game with no finished goes, and its
-- scored_games rows are points handed out every few right answers, so it is counted as one go per pupil per NZ day they
-- answered a Potion Shop question (question_log), like Star Trader, and left out of the scored_games part.
-- Smash Quest (bonkers) writes one scored_games row per finished adventure, so it is already counted there.
-- Class Live's new games (Stand Up If, Heads Up Numbers, ...) need nothing: the Class Live table reads classlive_rooms.activity.
-- A new game that saves its goes in its own table: replace this function again in a later migration with one more line.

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
    where s.game not in ('toonflap', 'goblinstorm', 'decree', 'mine', 'starweb', 'circuit', 'gem-keep', 'trader', 'classlive', 'showdown', 'kingdom', 'marble', 'potion')
    union all select 'marble', r.player, r.created_at from public.marble_runs r
    union all select 'kingdom', r.player, r.created_at from public.kingdom_reigns r
    union all select 'decree', r.player, r.finished_at from public.decree_reigns r where r.finished_at is not null
    union all select 'toonflap', r.player, r.finished_at from public.toonflap_runs r where r.finished_at is not null
    union all select 'goblinstorm', r.player, r.finished_at from public.goblinstorm_runs r where r.finished_at is not null
    union all select 'circuit', r.player, r.created_at from public.circuit_runs r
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

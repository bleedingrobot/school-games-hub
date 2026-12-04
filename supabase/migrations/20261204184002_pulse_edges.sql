-- Before and after school play (James, 4 Dec 2026 NZ): on the admin Pulse page, for each of the last 14 NZ days, which
-- pupils played before 8:15 am or from 3 pm on a school day, and who played at all on a Sunday, with their real names,
-- class, year and what they played when. School admins only (names are shown).
--
-- A school day is Monday to Friday, inside a term on Admin -> Term dates (school_terms). If the school has no term dates
-- yet, every Monday to Friday counts.
--
-- When a pupil played comes from two places: every maths answer (question_log, which has the real time) and every
-- counted go (pulse_plays, for games with no answers such as Quick looks). Century Club, Star Trader and Potion Shop are
-- left out of pulse_plays here because their go is a whole day (noon or first answer); their answers carry the times.

create function public.admin_pulse_edges(days integer default 14)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  school integer;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  since date;
  has_terms boolean;
begin
  perform public.require_school_admin();
  school := public.my_school();
  if school is null then
    raise exception 'You aren''t in a school yet.' using errcode = '42501';
  end if;
  since := today - (least(greatest(coalesce(days, 14), 1), 28) - 1);
  has_terms := exists (select 1 from public.school_terms t where t.school_id = school);

  return jsonb_build_object('hasTerms', has_terms, 'since', since, 'days', coalesce((
    with kids as (
      select p.id, p.display_name from public.profiles p
      where p.school_id = school and p.role = 'student' and not p.hidden
    ),
    ev(game, player, at) as (
      select q.game, q.player, q.at from public.question_log q
      join kids k on k.id = q.player
      where q.at >= (since::timestamp at time zone 'Pacific/Auckland')
        and q.game not in ('achievements')
      union all
      select pl.game, pl.player, pl.at from public.pulse_plays(school) pl
      where pl.at >= (since::timestamp at time zone 'Pacific/Auckland')
        and pl.game not in ('century', 'trader', 'potion')
    ),
    timed as (
      select e.game, e.player, e.at, (e.at at time zone 'Pacific/Auckland') as lt from ev e
    ),
    tagged as (
      select l.game, l.player, l.at, l.lt::date as d,
        case
          when extract(isodow from l.lt) = 7 then 'sunday'
          when l.lt::time < time '08:15' then 'before'
          when l.lt::time >= time '15:00' then 'after'
        end as part
      from timed l
      where extract(isodow from l.lt) = 7
        or (extract(isodow from l.lt) between 1 and 5
            and (not has_terms or exists (
              select 1 from public.school_terms t where t.school_id = school and l.lt::date between t.starts and t.ends))
            and (l.lt::time < time '08:15' or l.lt::time >= time '15:00'))
    ),
    per_game as (
      select t.d, t.player, t.part, t.game, min(t.at) as first_at, max(t.at) as last_at, count(*)::integer as n
      from tagged t group by t.d, t.player, t.part, t.game
    ),
    per_pupil as (
      select g.d, g.player, g.part, min(g.first_at) as first_at,
        jsonb_agg(jsonb_build_object('game', g.game, 'from', g.first_at, 'to', g.last_at, 'n', g.n) order by g.first_at) as games
      from per_game g group by g.d, g.player, g.part
    ),
    per_day as (
      select pp.d,
        jsonb_agg(jsonb_build_object(
          'id', pp.player, 'part', pp.part, 'name', k.display_name,
          'realName', split_part(u.email, '@', 1),
          'classes', (select string_agg(c.name, ', ' order by c.name) from public.class_members m
                      join public.classes c on c.id = m.class_id and not c.archived where m.student_id = pp.player),
          'year', public.year_level_of(pp.player),
          'games', pp.games) order by (pp.part = 'after'), pp.first_at) as pupils
      from per_pupil pp
      join kids k on k.id = pp.player
      left join auth.users u on u.id = pp.player
      group by pp.d
    )
    select jsonb_agg(jsonb_build_object(
        'd', dd.d,
        'kind', case when extract(isodow from dd.d) = 7 then 'sunday' else 'school' end,
        'pupils', coalesce(pd.pupils, '[]'::jsonb)) order by dd.d desc)
    from generate_series(since, today, interval '1 day') as gs(day)
    cross join lateral (select gs.day::date as d) dd
    left join per_day pd on pd.d = dd.d
    where extract(isodow from dd.d) = 7
      or (extract(isodow from dd.d) between 1 and 5
          and (not has_terms or exists (
            select 1 from public.school_terms t where t.school_id = school and dd.d between t.starts and t.ends)))
  ), '[]'::jsonb));
end;
$$;

revoke all on function public.admin_pulse_edges(integer) from public, anon;
grant execute on function public.admin_pulse_edges(integer) to authenticated;

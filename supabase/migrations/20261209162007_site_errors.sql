-- Site health: errors on pupils' and teachers' screens (James, 9 Dec 2026 NZ: "problems on pupils' screens aren't logged
-- anywhere"). Before this, a broken page only came to light when someone told James.
--
-- The website (src/lib/errorLog.ts) catches uncaught errors, unhandled promise failures, crashes caught by the crash screen,
-- and server function calls that fail (5xx). Each page load sends each different error once, with how many times it
-- happened, at most 10 different ones a minute and 20 a page load, so a broken game in a class of 30 iPads costs a few
-- small writes, not thousands (the 1 GB database fell over once under iPads, 26 Nov 2026).
--
-- 1. site_errors: one row per school, NZ day and different error (kind + page + message + where in the code), with a
--    running count and the first 30 people who saw it. Nothing else about the person is kept. Kept 30 days.
-- 2. site_error_senders: how many errors each person sent today; over 60 the rest are dropped.
-- 3. log_site_errors(): the website sends here (any signed-in school user).
-- 4. site_errors_list(): Admin -> Site health, the school's errors over the last few days, most recent first.
-- 5. A daily tidy.

create table public.site_errors (
  id bigint generated always as identity primary key,
  school_id integer not null,
  day date not null,
  fp text not null,
  kind text not null check (kind in ('error', 'promise', 'crash', 'call')),
  page text not null check (page ~ '^[a-z0-9-]{1,30}$'),
  message text not null check (char_length(message) between 1 and 300),
  source text not null default '' check (char_length(source) <= 200),
  browser text not null default '' check (char_length(browser) <= 40),
  times integer not null default 1 check (times >= 1),
  players uuid[] not null default '{}',
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);

create unique index site_errors_school_day_fp on public.site_errors (school_id, day, fp);

alter table public.site_errors enable row level security;
revoke all on public.site_errors from anon, authenticated;

create table public.site_error_senders (
  player uuid not null,
  day date not null,
  sent integer not null default 0,
  primary key (player, day)
);

alter table public.site_error_senders enable row level security;
revoke all on public.site_error_senders from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Saving (from the website)
-- ---------------------------------------------------------------------------
-- `items` = [{ kind, page, message, source, browser, times }], at most 10. Items that can't be read are left out; long text
-- is cut. Returns how many were stored.
create function public.log_site_errors(items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  school integer := public.my_school();
  today date := (now() at time zone 'Pacific/Auckland')::date;
  wanted integer;
  sent_today integer;
  stored integer;
begin
  perform public.require_school_user();
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 10 then
    raise exception 'Those notes could not be read.' using errcode = '22023';
  end if;
  wanted := jsonb_array_length(items);
  if wanted = 0 or school is null then
    return 0;
  end if;
  insert into public.site_error_senders as s (player, day, sent) values (me, today, wanted)
  on conflict (player, day) do update set sent = s.sent + excluded.sent
  returning s.sent into sent_today;
  if sent_today - wanted >= 60 then
    return 0;
  end if;

  insert into public.site_errors as e (school_id, day, fp, kind, page, message, source, browser, times, players)
  select school, today,
         md5(x.kind || '|' || x.page || '|' || x.message || '|' || x.source),
         x.kind, x.page, x.message, x.source, x.browser, x.times, array[me]
  from (
    select distinct on (md5(i.kind || '|' || i.page || '|' || i.message || '|' || i.source)) i.*
    from (
      select e ->> 'kind' as kind,
             e ->> 'page' as page,
             left(btrim(e ->> 'message'), 300) as message,
             coalesce(left(e ->> 'source', 200), '') as source,
             coalesce(left(e ->> 'browser', 40), '') as browser,
             least(greatest(coalesce((e ->> 'times')::numeric, 1), 1), 50)::integer as times
      from jsonb_array_elements(items) as a(e)
      where jsonb_typeof(e) = 'object'
        and jsonb_typeof(e -> 'kind') = 'string' and (e ->> 'kind') in ('error', 'promise', 'crash', 'call')
        and jsonb_typeof(e -> 'page') = 'string' and (e ->> 'page') ~ '^[a-z0-9-]{1,30}$'
        and jsonb_typeof(e -> 'message') = 'string' and btrim(e ->> 'message') <> ''
        and (e -> 'source' is null or jsonb_typeof(e -> 'source') = 'string')
        and (e -> 'browser' is null or jsonb_typeof(e -> 'browser') = 'string')
        and (e -> 'times' is null or jsonb_typeof(e -> 'times') = 'number')
      limit 60 - (sent_today - wanted)) i
    ) x
  on conflict (school_id, day, fp) do update
    set times = e.times + excluded.times,
        last_at = now(),
        browser = excluded.browser,
        players = case when me = any (e.players) or cardinality(e.players) >= 30 then e.players else e.players || me end;
  get diagnostics stored = row_count;
  return stored;
end;
$$;

-- ---------------------------------------------------------------------------
-- Reading (school admins)
-- ---------------------------------------------------------------------------
-- The school's errors over the last `days` days (1 to 30), one entry per different error, most recently seen first, at most
-- 200: [{ kind, page, message, source, browsers, times, people, names, daysSeen, firstAt, lastAt }].
-- people counts the first 30 a day; names are up to 5 display names (the admin's own school only).
create function public.site_errors_list(days integer default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  since date;
begin
  perform public.require_school_admin();
  if days is null or days < 1 or days > 30 then
    raise exception 'Choose between 1 and 30 days.' using errcode = '22023';
  end if;
  since := (now() at time zone 'Pacific/Auckland')::date - (days - 1);
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
        'kind', g.kind, 'page', g.page, 'message', g.message, 'source', g.source, 'browsers', g.browsers,
        'times', g.times, 'people', cardinality(g.people), 'daysSeen', g.days_seen,
        'firstAt', g.first_at, 'lastAt', g.last_at,
        'names', (
          select coalesce(jsonb_agg(p.display_name order by p.display_name), '[]')
          from public.profiles p where p.id = any (g.people[1:5])))
        order by g.last_at desc), '[]')
    from (
      select e.fp, min(e.kind) as kind, min(e.page) as page, min(e.message) as message, min(e.source) as source,
             array(select distinct b from unnest(array_agg(e.browser)) b where b <> '' order by b limit 4) as browsers,
             sum(e.times)::integer as times,
             array(select distinct u from unnest(array_agg(e.players)) u) as people,
             count(*)::integer as days_seen,
             min(e.first_at) as first_at, max(e.last_at) as last_at
      from public.site_errors e
      where e.school_id = public.my_school() and e.day >= since
      group by e.fp
      order by max(e.last_at) desc
      limit 200) g
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Tidy
-- ---------------------------------------------------------------------------
create function public.site_errors_tidy()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.site_errors where day < (now() at time zone 'Pacific/Auckland')::date - 30;
  delete from public.site_error_senders where day < (now() at time zone 'Pacific/Auckland')::date - 2;
$$;

select cron.schedule('tidy-site-errors', '37 3 * * *', 'select public.site_errors_tidy()');

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------
revoke execute on function public.log_site_errors(jsonb), public.site_errors_list(integer), public.site_errors_tidy()
from public, anon, authenticated;
grant execute on function public.log_site_errors(jsonb), public.site_errors_list(integer) to authenticated;

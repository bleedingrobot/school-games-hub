-- Games come out a few at a time (James, 28 Dec 2026 NZ; docs/plans/game-releases/PLAN.md).
--
-- A school's plan lists the games in its rollout, the day each comes out, and which are stars: the top of the home page advertises
-- them (one a day at most; a week can have quiet extras too). From hide_from until its day (or for as long as it has no day) a game in the plan is off for that
-- school's PUPILS, whatever their class's switch says; teachers can always open it. Nothing a class has switched on or off
-- is changed, and nothing a pupil has saved is touched: on its day the game goes back to what the class's switch says.
--
-- How: settings_of(player), which every server function and every game's own check reads, answers "off" for a held game's switch;
-- the browser's own settings read gets the same list from releases(app_settings), read as one more column of the row.

create table public.game_release_plans (
  school_id integer primary key references public.schools (id) on delete cascade,
  running boolean not null default false,
  hide_from date not null
);
create table public.game_releases (
  school_id integer not null references public.game_release_plans (school_id) on delete cascade,
  game text not null references public.hub_games (id) on delete cascade,
  opens_on date,
  star boolean not null default false,
  primary key (school_id, game),
  constraint game_releases_star_has_day check (not star or opens_on is not null)
);
create unique index game_releases_one_star on public.game_releases (school_id, opens_on) where star;
create index game_releases_game on public.game_releases (game);
alter table public.game_release_plans enable row level security;
alter table public.game_releases enable row level security;
revoke all on public.game_release_plans, public.game_releases from public, anon, authenticated;

-- The switches a school's pupils have held off today, as { "<switch column>": false }.
create function public.held_switches_at(school integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(h.switch_column, false), '{}'::jsonb)
  from public.game_release_plans p
  join public.game_releases r on r.school_id = p.school_id
  join public.hub_games h on h.id = r.game and h.switch_column is not null
  where p.school_id = held_switches_at.school and p.running and p.hide_from <= public.nz_day(now())
    and (r.opens_on is null or r.opens_on > public.nz_day(now()))
$$;
revoke execute on function public.held_switches_at(integer) from public, anon, authenticated;

-- The same for one player: only pupils are held back.
create function public.held_switches(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select public.held_switches_at(p.school_id) from public.profiles p
                   where p.id = held_switches.player and p.role = 'student'), '{}'::jsonb)
$$;
revoke execute on function public.held_switches(uuid) from public, anon, authenticated;

create function pg_temp.edit_function(name text, find text, put text)
returns void
language plpgsql
as $$
declare
  body text := pg_get_functiondef((select p.oid from pg_proc p where p.proname = name and p.pronamespace = 'public'::regnamespace));
begin
  if (length(body) - length(replace(body, find, ''))) <> length(find) then
    raise exception '%: the text to change was not found exactly once', name;
  end if;
  execute replace(body, find, put);
end;
$$;

select pg_temp.edit_function('settings_of', '''{}''::jsonb))) merged',
  '''{}''::jsonb)) || public.held_switches(settings_of.player)) merged');
-- The teacher's quest picker: a held game counts as off, so a quest isn't set on a game pupils can't open.
select pg_temp.edit_function('teacher_class_quests', 'select to_jsonb(s) into settings from',
  'select to_jsonb(s) || public.held_switches_at(s.school_id) into settings from');

-- What the browser needs, read with the person's settings row (select=*,releases):
--   held     switches to treat as off (pupils only)
--   heldGames  those games' ids, for the "Coming soon" page (pupils only)
--   days     games that came out in the last 3 weeks and their day, for the "New" tag
--   now      the newest star, for two weeks at most (until the next one comes out)
--   next     the star coming in the next 7 days
--   waiting  every game pupils can't open yet and its day (teachers only)
-- now and next leave out a game this class has switched off.
create function public.releases(settings public.app_settings)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select p.role = 'teacher' as teacher from public.profiles p
              where p.id = auth.uid() and p.school_id = settings.school_id and public.is_school_user()),
  t as (select public.nz_day(now()) as today),
  r as materialized (
    select g.game, g.opens_on, g.star, h.switch_column,
           coalesce((to_jsonb(settings) ->> h.switch_column)::boolean, false) as switched_on,
           p.hide_from <= t.today and (g.opens_on is null or g.opens_on > t.today) as held
    from me, t, public.game_release_plans p
    join public.game_releases g on g.school_id = p.school_id
    join public.hub_games h on h.id = g.game and h.switch_column is not null
    where p.school_id = settings.school_id and p.running)
  select case when exists (select 1 from r) then jsonb_build_object(
    'held', case when me.teacher then '[]'::jsonb else coalesce((select jsonb_agg(r.switch_column) from r where r.held), '[]') end,
    'heldGames', case when me.teacher then '[]'::jsonb else coalesce((select jsonb_agg(r.game) from r where r.held), '[]') end,
    'days', coalesce((select jsonb_object_agg(r.game, r.opens_on) from r where r.opens_on <= t.today and r.opens_on > t.today - 21), '{}'),
    'now', (select jsonb_build_object('game', r.game, 'on', r.opens_on) from r
            where r.star and r.switched_on and r.opens_on <= t.today and r.opens_on > t.today - 14 order by r.opens_on desc limit 1),
    'next', (select jsonb_build_object('game', r.game, 'on', r.opens_on) from r
             where r.star and r.switched_on and r.opens_on > t.today and r.opens_on <= t.today + 7 order by r.opens_on limit 1),
    'waiting', case when me.teacher then coalesce((select jsonb_object_agg(r.game, r.opens_on) from r where r.held), '{}') end) end
  from me, t
$$;
revoke execute on function public.releases(public.app_settings) from public, anon, authenticated;
grant execute on function public.releases(public.app_settings) to authenticated;

-- The admin's page: the whole plan, and saving it whole.
create function public.admin_game_releases()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_admin();
  return jsonb_build_object(
    'today', public.nz_day(now()),
    'running', coalesce((select p.running from public.game_release_plans p where p.school_id = public.my_school()), false),
    'hideFrom', (select p.hide_from from public.game_release_plans p where p.school_id = public.my_school()),
    'games', coalesce((select jsonb_agg(jsonb_build_object('game', r.game, 'on', r.opens_on, 'star', r.star)
                                        order by r.opens_on nulls last, r.star desc, r.game)
                       from public.game_releases r where r.school_id = public.my_school()), '[]'::jsonb));
end;
$$;
revoke execute on function public.admin_game_releases() from public, anon, authenticated;
grant execute on function public.admin_game_releases() to authenticated;

create function public.admin_set_game_releases(plan jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer := public.my_school();
  hide date;
begin
  perform public.require_school_admin();
  if jsonb_typeof(plan) is distinct from 'object' or jsonb_typeof(plan -> 'games') is distinct from 'array'
     or jsonb_typeof(plan -> 'running') is distinct from 'boolean' or jsonb_array_length(plan -> 'games') > 1000 then
    raise exception 'That plan couldn''t be read.' using errcode = '22023';
  end if;
  begin
    hide := (plan ->> 'hideFrom')::date;
    perform (g ->> 'on')::date, (g ->> 'star')::boolean from jsonb_array_elements(plan -> 'games') g;
  exception when others then
    raise exception 'A date in the plan couldn''t be read.' using errcode = '22023';
  end;
  if hide is null then
    raise exception 'Pick the day the games go away.' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(plan -> 'games') g
             where not exists (select 1 from public.hub_games h where h.id = g ->> 'game' and h.switch_column is not null)) then
    raise exception 'One of those games can''t be in the rollout.' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(plan -> 'games') g group by g ->> 'game' having count(*) > 1) then
    raise exception 'A game is in the plan twice.' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(plan -> 'games') g where (g ->> 'star')::boolean
             group by g ->> 'on' having count(*) > 1 or g ->> 'on' is null) then
    raise exception 'Only one star game can come out on a day.' using errcode = '22023';
  end if;
  insert into public.game_release_plans as p (school_id, running, hide_from)
  values (school, (plan ->> 'running')::boolean, hide)
  on conflict (school_id) do update set running = excluded.running, hide_from = excluded.hide_from;
  -- The plan only (which game, which day): no pupil's data is in here.
  delete from public.game_releases r where r.school_id = school;
  insert into public.game_releases (school_id, game, opens_on, star)
  select school, g ->> 'game', (g ->> 'on')::date, coalesce((g ->> 'star')::boolean, false)
  from jsonb_array_elements(plan -> 'games') g;
end;
$$;
revoke execute on function public.admin_set_game_releases(jsonb) from public, anon, authenticated;
grant execute on function public.admin_set_game_releases(jsonb) to authenticated;

-- Douglas Park's plan (James, on two cards, 28 Dec 2026): the 110 games from December 2026 go away on 1 February 2027 and come
-- back exactly one a week from Monday 22 February, in this order. All of it can be changed on Admin, Game releases. Only where
-- there are real people: a test database has none, and holding games there would fail every game's own tests from 1 February.
insert into public.game_release_plans (school_id, running, hide_from)
select 1, true, date '2027-02-01' where exists (select 1 from public.profiles p where p.school_id = 1);
insert into public.game_releases (school_id, game, opens_on, star)
select 1, x.game, date '2027-02-22' + 7 * (x.n - 1)::integer, true
from regexp_split_to_table(btrim($list$
    rocketcars kitchen parkour thrill penalty magicstar claw overdrive hollow volley shadow brawl waveriders dodge
    slime golf wand snack pizza kuma deepglow hyperforge safari tanks cozy boundshot skijump tornado heist blob
    reel derby valor tinytown fluff dash orbit
    citty klepto menagerie iron squirm cinderwatch seabattle merry salvage pulsegrid blocky falcon quimble fruit
    spout lands halfpipe catduck boostball cranky rugby hotair hockey discdogs boat roadster hearthlight tussle
    kaiju skyway attic wobble moon skybreak pingpong rails whisker booster clay pelico doodle bashers crayon bite
    saucer snowdrift cuttle toybox plane bumper match ember siege mist pom echo stride hivebound scoundrel
    barrelwing capy mazeduel mates fold doodledash toot domino rumble malina tandem weather egg tied
  $list$, E' \n'), '\s+') with ordinality x (game, n)
where exists (select 1 from public.game_release_plans p where p.school_id = 1);

-- Maths Monsters alien world AW.10 (docs/plans/monsters-alien-world/PLAN.md section 9): the planet's achievements,
-- trophies, the Space Ranger title, the alien boards, the teacher's class view and the "Alien world" switch.
--
-- 1. monster_alien_counts(world): the alien counts, read from the saved world (no new count columns; the save check has
--    already checked the world). monster_quest_counts gains them, so the game hook (hub_games.counts_fn) is unchanged.
-- 2. Twelve achievements and four trophies; the trophies, the Space Ranger title and landed_at come from a trigger on
--    monster_saves.
-- 3. monster_alien_board(scope, which): "Most aliens caught" and "First to land" (board_pupils scopes: school, year, class).
-- 4. teacher_monster_aliens(class): Earth done / landed / Star badges / aliens for each student.
-- 5. app_settings.monsters_alien (on to start) and teacher_set_monsters_alien: off holds a class back on Earth.

-- ---------------------------------------------------------------------------
-- 1. The counts
-- ---------------------------------------------------------------------------

-- Alien families (shared/monsters/monsterBook.ts ALIEN_FAMILIES, ALIEN_RARE_FAMILIES, ALIEN_ULTRAS). A species id is
-- "<family>-<form>".
create function public.monster_alien_families()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select string_to_array('blorbit,squishle,gloopop,zappik,kitelash,fizzlit,zingle,glintsnail,quartzling,floatbit,squonk,tumblob,puffpod,fungeye,mossmop,eyebob,chompuff,shadoodle,wobbluxe,plasmink,geodon,orbitoad,sporacorn,nullowl,gloopling,prismite,snoozlet,starkeeper', ',')
$$;

create function public.monster_alien_counts(world jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  with flags as (select coalesce(world -> 'quest' -> 'flags', '[]'::jsonb) as f),
  mons as (select m from jsonb_array_elements(coalesce(world -> 'team', '[]'::jsonb) || coalesce(world -> 'box', '[]'::jsonb)) m
           where jsonb_typeof(m) = 'object')
  select jsonb_build_object(
    'monster_landed', case when (select f from flags) ? 'landed' then 1 else 0 end,
    'monster_star_badges', (select count(*) from jsonb_array_elements_text(coalesce(world -> 'badges', '[]'::jsonb)) b
                            where b in ('goo', 'crystal', 'gravity', 'spore', 'plasma', 'void')),
    'monster_aliens', (select count(*) from jsonb_array_elements_text(coalesce(world -> 'owned', '[]'::jsonb)) o
                       where split_part(o, '-', 1) = any (public.monster_alien_families())),
    'monster_glitch', case when exists (select 1 from mons where m ->> 'shiny' = 'true'
                                        and split_part(m ->> 'species', '-', 1) = any (public.monster_alien_families())) then 1 else 0 end,
    'monster_cosmic', case when exists (select 1 from mons where m ->> 'cosmic' = 'true') then 1 else 0 end,
    'monster_space_giants', (select count(*) from jsonb_array_elements_text((select f from flags)) x
                             where x in ('woke:gloopzilla', 'woke:prismaw', 'woke:snoozar')),
    'monster_comets', (select count(*) from jsonb_array_elements_text((select f from flags)) x where x like 'comet:%'),
    'monster_star_keeper', case when (select f from flags) ? 'woke:starkeeper' then 1 else 0 end,
    'monster_earth_done', case when (select count(*) from jsonb_array_elements_text(coalesce(world -> 'badges', '[]'::jsonb)) b
                                     where b in ('leaf', 'water', 'fire', 'ice', 'spark', 'stone')) = 6
                                and (select f from flags) ?& array['woke:snorumble', 'woke:drowsea', 'woke:yawnberg', 'quest-done:finale']
                           then 1 else 0 end)
$$;

-- As 20261103000100_monsters_quest_achievements.sql, plus the alien counts (one save row a pupil).
create or replace function public.monster_quest_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'monster_hatched', coalesce(sum(m.eggs_hatched), 0),
    'monster_giants', coalesce(sum(m.giants_woken), 0),
    'monster_rares', coalesce(sum(m.rares_owned), 0),
    'monster_quests', coalesce(sum(m.quests_done), 0),
    'monster_ultras', coalesce(sum(m.ultras_owned), 0))
    || coalesce((select public.monster_alien_counts(s.world) from public.monster_saves s where s.player = who), '{}'::jsonb)
  from public.monster_saves m where m.player = who
$$;
revoke execute on function public.monster_quest_counts(uuid), public.monster_alien_counts(jsonb), public.monster_alien_families()
from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Achievements, trophies and the Space Ranger title
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('monster_landed'), ('monster_star_badges'), ('monster_aliens'), ('monster_glitch'), ('monster_cosmic'),
  ('monster_space_giants'), ('monster_comets'), ('monster_star_keeper');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('mm-lift-off', 'monsters', 'Lift-off', '🚀', 'monster_landed', 1, 14, 'Build the rocket and land on Planet Numora in Maths Monsters.', 2),
  ('mm-first-contact', 'monsters', 'First contact', '👽', 'monster_aliens', 1, 15, 'Catch or hatch your first alien monster in Maths Monsters.', 1),
  ('mm-star-badge', 'monsters', 'Star trainer', '⭐', 'monster_star_badges', 1, 16, 'Win a Star badge in a Star Dome on Planet Numora in Maths Monsters.', 1),
  ('mm-three-stars', 'monsters', 'Halfway to the moons', '🌗', 'monster_star_badges', 3, 17, 'Win 3 Star badges on Planet Numora in Maths Monsters.', 2),
  ('mm-six-stars', 'monsters', 'Star Champion', '🌟', 'monster_star_badges', 6, 18, 'Win all 6 Star badges on Planet Numora in Maths Monsters.', 3),
  ('mm-space-giant', 'monsters', 'Space wake-up', '🛸', 'monster_space_giants', 1, 19, 'Wake a sleeping space giant on Planet Numora in Maths Monsters.', 2),
  ('mm-glitch', 'monsters', 'Glitch hunter', '📺', 'monster_glitch', 1, 20, 'Own a glitch shiny alien in Maths Monsters.', 3),
  ('mm-cosmic', 'monsters', 'Cosmic', '🌌', 'monster_cosmic', 1, 21, 'Grow an Earth monster into its Cosmic form on Planet Numora in Maths Monsters.', 2),
  ('mm-alien-25', 'monsters', 'Alien spotter', '🔭', 'monster_aliens', 25, 22, 'Have 25 alien monsters in your monster book in Maths Monsters.', 2),
  ('mm-alien-all', 'monsters', 'Alien Collector', '🪐', 'monster_aliens', 73, 23, 'Have all 73 alien monsters in your monster book in Maths Monsters.', 3),
  ('mm-comet', 'monsters', 'Comet chaser', '☄️', 'monster_comets', 10, 24, 'Beat or catch 10 comet visitors on Planet Numora in Maths Monsters.', 2),
  ('mm-star-keeper', 'monsters', 'Moon bringer', '🌕', 'monster_star_keeper', 1, 25, 'Beat or catch the Star Keeper and light up the moons in Maths Monsters.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('mm-space', 'monsters', 'Space Explorer', 'Land on Planet Numora in Maths Monsters.', 'trophy', 'once', null, 151),
  ('mm-stars', 'monsters', 'Star Champion', 'Win all 6 Star badges on Planet Numora in Maths Monsters.', 'trophy', 'once', null, 152),
  ('mm-aliens', 'monsters', 'Alien Collector', 'Have all 73 alien monsters in your monster book in Maths Monsters.', 'picture', 'once', null, 153),
  ('mm-two-worlds', 'monsters', 'Two-World Champion', 'Finish the whole Earth world and light up Numora''s moons in Maths Monsters.', 'trophy', 'once', null, 154);

create or replace function public.special_title_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'ultimate-dragon-slayer',
    'tess-the-best',
    'the-famous',
    'the-gem-lord',
    'sky-isle-queen',
    'century-hero',
    'century-climber',
    'century-ninja',
    'century-brain',
    'century-rung-runner',
    'century-unstoppable',
    'century-crusher',
    'century-speed-spark',
    'century-calm',
    'century-centurion',
    'xmas-elf',
    'xmas-snow-wizard',
    'xmas-reindeer',
    'xmas-legend',
    'ny-spark',
    'ny-legend',
    'waitangi-team',
    'waitangi-legend',
    'easter-hunter',
    'easter-legend',
    'anzac-planter',
    'anzac-keeper',
    'kings-helper',
    'kings-legend',
    'matariki-gazer',
    'matariki-legend',
    'labour-builder',
    'labour-legend',
    'space-ranger'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

alter table public.monster_saves add column landed_at timestamptz;
comment on column public.monster_saves.landed_at is 'When the pupil first landed on Planet Numora (the "First to land" board).';

-- Before each save row is written: the landing time, then the planet's trophies and the Space Ranger title (James's
-- vote, idea 38). A failure here never stops the save.
create function public.monster_alien_rewards()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb;
begin
  begin
    c := public.monster_alien_counts(new.world);
    if (c ->> 'monster_landed')::integer = 1 then
      if tg_op = 'INSERT' or old.landed_at is null then
        new.landed_at := now();
        perform public.award_trophy(new.player, 'mm-space');
      else
        new.landed_at := old.landed_at;
      end if;
    end if;
    if (c ->> 'monster_star_badges')::integer >= 6 then perform public.award_trophy(new.player, 'mm-stars'); end if;
    if (c ->> 'monster_aliens')::integer >= 73 then perform public.award_trophy(new.player, 'mm-aliens'); end if;
    if (c ->> 'monster_star_keeper')::integer = 1 then
      insert into public.owned_titles (player, title) values (new.player, 'space-ranger') on conflict do nothing;
      if (c ->> 'monster_earth_done')::integer = 1 then perform public.award_trophy(new.player, 'mm-two-worlds'); end if;
    end if;
  exception when others then
    raise warning 'a Maths Monsters alien reward failed (%)', sqlstate;
  end;
  return new;
end;
$$;

create trigger alien_rewards_when_saved
before insert or update of world on public.monster_saves
for each row
execute function public.monster_alien_rewards();

revoke execute on function public.monster_alien_rewards() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. The alien boards
-- ---------------------------------------------------------------------------

-- [{ place, name, avatar, aliens, landed_at, is_me }], the top 10 and the caller. which: 'aliens' (most alien monsters in
-- the book) or 'landed' (first to land on Planet Numora).
create function public.monster_alien_board(scope text default 'school', which text default 'aliens')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  if which not in ('aliens', 'landed') then
    raise exception 'Unknown board' using errcode = '22023';
  end if;
  return coalesce((
    with pupils as (select * from public.board_pupils(scope)),
    placed as (
      select p.id, p.display_name, p.avatar, (public.monster_alien_counts(s.world) ->> 'monster_aliens')::integer as aliens,
             s.landed_at
      from pupils p join public.monster_saves s on s.player = p.id),
    ranked as (
      select r.*,
             case when which = 'aliens' then rank() over (order by r.aliens desc)
                  else rank() over (order by r.landed_at) end::integer as place,
             case when which = 'aliens' then row_number() over (order by r.aliens desc, r.landed_at nulls last, r.display_name)
                  else row_number() over (order by r.landed_at, r.display_name) end::integer as n
      from placed r where (which = 'aliens' and r.aliens > 0) or (which = 'landed' and r.landed_at is not null))
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'aliens', r.aliens,
                                        'landed_at', r.landed_at, 'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()), '[]'::jsonb);
end;
$$;

revoke execute on function public.monster_alien_board(text, text) from public, anon, authenticated;
grant execute on function public.monster_alien_board(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. The teacher's class view
-- ---------------------------------------------------------------------------

-- [{ name, realName, earthDone, landed, starBadges, aliens, comets, keeper }] for each student of the class who has a save.
create function public.teacher_monster_aliens(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if target_class is null then
    raise exception 'Choose a class first.' using errcode = '22023';
  end if;
  if not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'name', p.display_name, 'realName', split_part(u.email, '@', 1),
      'earthDone', (c ->> 'monster_earth_done')::integer = 1, 'landed', (c ->> 'monster_landed')::integer = 1,
      'starBadges', (c ->> 'monster_star_badges')::integer, 'aliens', (c ->> 'monster_aliens')::integer,
      'comets', (c ->> 'monster_comets')::integer, 'keeper', (c ->> 'monster_star_keeper')::integer = 1)
      order by p.display_name)
    from public.my_students() st(id)
    join public.class_members cm on cm.student_id = st.id and cm.class_id = target_class
    join public.monster_saves m on m.player = st.id
    join public.profiles p on p.id = st.id
    left join auth.users u on u.id = p.id
    cross join lateral public.monster_alien_counts(m.world) c), '[]'::jsonb);
end;
$$;

revoke execute on function public.teacher_monster_aliens(uuid) from public, anon, authenticated;
grant execute on function public.teacher_monster_aliens(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. The "Alien world" switch
-- ---------------------------------------------------------------------------

alter table public.app_settings add column monsters_alien boolean not null default true;
comment on column public.app_settings.monsters_alien is 'Maths Monsters: off keeps the class on Earth (the rocket stays on its pad).';

create function public.teacher_set_monsters_alien(enabled boolean, target_class uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher();
  if enabled is null then
    raise exception 'Unknown Maths Monsters setting' using errcode = '22023';
  end if;
  perform public.require_settings_target(target_class);
  update public.app_settings s
  set monsters_alien = teacher_set_monsters_alien.enabled
  where s.id in (select public.settings_to_change(target_class));
end;
$$;

revoke execute on function public.teacher_set_monsters_alien(boolean, uuid) from public, anon, authenticated;
grant execute on function public.teacher_set_monsters_alien(boolean, uuid) to authenticated;

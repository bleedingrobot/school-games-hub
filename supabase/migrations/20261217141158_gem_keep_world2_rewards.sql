-- Gem Keep World 2 rewards (docs/plans/gem-keep-world2/PLAN.md, W.8): 10 achievements through the game hooks (a Gem Keep
-- counts function in hub_games.counts_fn, so the shared progress_counts is not re-created; the 7 older gk-* achievements stay
-- where they are) and 4 trophies: Deep Crown, Heart Gem, Prism Collection and Endless Keeper (bronze, silver, gold).

-- A pupil's World 2 counts. World 2 = levels 11-20.
create function public.gem_keep_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with deep as (
    select * from public.gem_keep_progress g where g.player = who and g.level_id ~ '^level-(1[1-9]|20)$'
  ), ex as (
    select e.book, e.endless_best, e.heroic from public.gem_keep_extras e where e.player = who
  )
  select jsonb_build_object(
    'gk_w2_wins', (select count(*) from deep where deep.wins > 0),
    'gk_w2_keys', (select count(*) from deep where deep.key_passed),
    'gk_rockjaw', (select count(*) from deep where deep.level_id = 'level-15' and deep.wins > 0),
    'gk_thief', (select count(*) from deep where deep.level_id = 'level-20' and deep.wins > 0),
    'gk_book', coalesce((select cardinality(ex.book) from ex), 0),
    'gk_purple', coalesce((select count(*) from ex, unnest(ex.book) k where k like '%purple%'), 0),
    'gk_prisms', coalesce((select count(*) from ex, unnest(ex.book) k where k like 'red+blue+green+yellow%'), 0),
    'gk_grade7', coalesce((select count(*) from ex, unnest(ex.book) k where k like '%:7'), 0),
    'gk_endless', coalesce((select ex.endless_best from ex), 0),
    'gk_heroic', coalesce((select cardinality(ex.heroic) from ex), 0))
$$;
revoke execute on function public.gem_keep_counts(uuid) from public, anon, authenticated;

update public.hub_games set counts_fn = 'public.gem_keep_counts(uuid)' where id = 'gem-keep';

insert into public.achievement_measures (measure) values
  ('gk_w2_wins'), ('gk_w2_keys'), ('gk_rockjaw'), ('gk_thief'), ('gk_book'), ('gk_purple'), ('gk_prisms'), ('gk_grade7'),
  ('gk_endless'), ('gk_heroic');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('gk-cave-opener', 'gem-keep', 'Cave Opener', '🕳️', 'gk_w2_wins', 1, 8, 'Win a World 2 level in Gem Keep.', 1),
  ('gk-lightning', 'gem-keep', 'Lightning Hands: 10 purple gems', '⚡', 'gk_purple', 10, 9, 'Make 10 different purple gems for your Gem Book in Gem Keep.', 2),
  ('gk-rainbow', 'gem-keep', 'Rainbow Maker', '🌈', 'gk_prisms', 1, 10, 'Make a Rainbow Prism gem (red, blue, green and yellow together) in Gem Keep.', 2),
  ('gk-legendary', 'gem-keep', 'Legendary: a grade 7 gem', '✨', 'gk_grade7', 1, 11, 'Make a grade 7 Legendary gem in Gem Keep.', 3),
  ('gk-mole-bopper', 'gem-keep', 'Mole Bopper', '🦔', 'gk_rockjaw', 1, 12, 'Beat Rockjaw the Mole King on level 15 of Gem Keep.', 2),
  ('gk-thief-catcher', 'gem-keep', 'Thief Catcher', '🦹', 'gk_thief', 1, 13, 'Beat the Gem Thief on level 20 of Gem Keep.', 3),
  ('gk-deep-keys', 'gem-keep', 'Deep Keys: all 10', '🗝️', 'gk_w2_keys', 10, 14, 'Pass all 10 World 2 Level Keys in Gem Keep.', 3),
  ('gk-collector', 'gem-keep', 'Gem Collector: 50 gems', '📖', 'gk_book', 50, 15, 'Fill 50 pages of the Gem Book in Gem Keep.', 2),
  ('gk-endless-20', 'gem-keep', 'Endless 20', '🌀', 'gk_endless', 20, 16, 'Reach wave 20 in the Endless Depths in Gem Keep.', 3),
  ('gk-heroic-hero', 'gem-keep', 'Heroic Hero', '⚔️', 'gk_heroic', 1, 17, 'Win a level on Heroic in Gem Keep.', 2);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('gk-deep-crown', 'gem-keep', 'Deep Crown', 'Get all 30 World 2 stars and pass all 10 World 2 Level Keys in Gem Keep.', 'trophy', 'once', null, 161),
  ('gk-heart-gem', 'gem-keep', 'Heart Gem', 'Beat the Gem Thief and win back the Heart Gem on level 20 of Gem Keep.', 'trophy', 'once', null, 162),
  ('gk-prisms', 'gem-keep', 'Prism Collection', 'Make a Rainbow Prism at every grade from 3 to 7 in Gem Keep.', 'trophy', 'once', null, 163),
  ('gk-endless', 'gem-keep', 'Endless Keeper', 'Reach wave 10, 20 or 30 in the Endless Depths in Gem Keep.', 'trophy', 'steps', null, 164);

-- World 1's Gem Crown (as 20261217135855) and now World 2's Deep Crown and Heart Gem, when a level is saved.
create or replace function public.gem_keep_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  stars integer;
  keys integer;
  stars_before integer;
  keys_before integer;
begin
  if new.level_id ~ '^level-([1-9]|10)$' then
    select coalesce(sum(p.best_stars), 0)::integer, count(*) filter (where p.key_passed)::integer into stars, keys
    from public.gem_keep_progress p where p.player = new.player and p.level_id ~ '^level-([1-9]|10)$';
    stars_before := stars - new.best_stars + case when tg_op = 'UPDATE' then old.best_stars else 0 end;
    keys_before := keys - (case when new.key_passed then 1 else 0 end)
                   + (case when tg_op = 'UPDATE' and old.key_passed then 1 else 0 end);
    if stars >= 30 and keys >= 10 and (stars_before < 30 or keys_before < 10) then
      perform public.award_trophy(new.player, 'gem-crown');
    end if;
  elsif new.level_id ~ '^level-(1[1-9]|20)$' then
    select coalesce(sum(p.best_stars), 0)::integer, count(*) filter (where p.key_passed)::integer into stars, keys
    from public.gem_keep_progress p where p.player = new.player and p.level_id ~ '^level-(1[1-9]|20)$';
    if stars >= 30 and keys >= 10 then
      perform public.award_trophy(new.player, 'gk-deep-crown');
    end if;
    if new.level_id = 'level-20' and new.wins > 0 then
      perform public.award_trophy(new.player, 'gk-heart-gem');
    end if;
  end if;
  return null;
exception when others then
  raise warning 'a Gem Keep trophy failed (%)', sqlstate;
  return null;
end;
$$;

drop trigger if exists trophies_when_saved on public.gem_keep_progress;
create trigger trophies_when_saved
after insert or update of best_stars, key_passed, wins on public.gem_keep_progress
for each row
execute function public.gem_keep_trophies();

-- Prism Collection and Endless Keeper, when the extras are saved (award_trophy keeps each one once, each step once).
create function public.gem_keep_extra_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  step integer;
begin
  if (select count(distinct k) from unnest(new.book) k
      where k in ('red+blue+green+yellow:3', 'red+blue+green+yellow:4', 'red+blue+green+yellow:5',
                  'red+blue+green+yellow:6', 'red+blue+green+yellow:7')) = 5 then
    perform public.award_trophy(new.player, 'gk-prisms');
  end if;
  for step in 1 .. 3 loop
    if new.endless_best >= step * 10 then
      perform public.award_trophy(new.player, 'gk-endless', jsonb_build_object('step', step));
    end if;
  end loop;
  return null;
exception when others then
  raise warning 'a Gem Keep trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of book, endless_best on public.gem_keep_extras
for each row
execute function public.gem_keep_extra_trophies();

revoke execute on function public.gem_keep_trophies(), public.gem_keep_extra_trophies() from public, anon, authenticated;

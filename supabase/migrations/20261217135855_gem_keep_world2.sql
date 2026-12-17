-- Gem Keep World 2, the Underdeep (docs/plans/gem-keep-world2/PLAN.md, W.5): levels 11-20 join the campaign
-- (gem_keep_progress already allows their ids). The Gem Crown stays a World 1 trophy: all 30 stars and all 10 Level
-- Keys of levels 1-10, so stars won underground don't count towards it.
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
  if new.level_id !~ '^level-([1-9]|10)$' then
    return null;
  end if;
  select coalesce(sum(p.best_stars), 0)::integer, count(*) filter (where p.key_passed)::integer into stars, keys
  from public.gem_keep_progress p where p.player = new.player and p.level_id ~ '^level-([1-9]|10)$';
  stars_before := stars - new.best_stars + case when tg_op = 'UPDATE' then old.best_stars else 0 end;
  keys_before := keys - (case when new.key_passed then 1 else 0 end)
                 + (case when tg_op = 'UPDATE' and old.key_passed then 1 else 0 end);
  if stars >= 30 and keys >= 10 and (stars_before < 30 or keys_before < 10) then
    perform public.award_trophy(new.player, 'gem-crown');
  end if;
  return null;
exception when others then
  raise warning 'a Gem Keep trophy failed (%)', sqlstate;
  return null;
end;
$$;

revoke execute on function public.gem_keep_trophies() from public, anon, authenticated;

-- Cozy Island part 2 (docs/COZY-PLAN.md): its trophy, the Cozy Island Cup, for visiting the island on 20 different
-- NZ days (cozy_saves.days, which counts a day once a visit is finished on it, right or wrong). Never for maths results.
-- Painted in bronze, silver and gold (docs/cozy-trophies-art/config.json, src/avatar/paintedArt.ts TROPHY_ART).

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('cozy-island-cup', 'cozy', 'Cozy Island Cup', 'Finish a Cozy Island visit on 20 different days.', 'trophy', 'once', null, 471);

create function public.cozy_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'cozy-island-cup', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Cozy Island trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger trophies_when_saved
after insert or update of days on public.cozy_saves
for each row
execute function public.cozy_save_trophies();

revoke execute on function public.cozy_save_trophies() from public, anon, authenticated;

-- Anyone already there (the game went live today, so nobody yet, but kept like every trophy).
do $$
declare r record;
begin
  for r in select player from public.cozy_saves where days >= 20 loop
    perform public.award_trophy(r.player, 'cozy-island-cup', '{}'::jsonb);
  end loop;
end;
$$;

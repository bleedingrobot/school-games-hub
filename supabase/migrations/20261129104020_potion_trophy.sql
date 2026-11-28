-- Potion Shop (id potion): the Potion Shop Trophy, won for opening new shops (docs/POTION-PLAN.md).
-- Steps: a 1st, 3rd and 6th new shop (the simulator's typical pupil opens the first in their 6th go). The trophy comes
-- from a small watcher on potion_shops, so the server function's save doesn't change; a trophy that fails never stops
-- a save. Trophies give no points (docs/game-guide/5-server-and-saving.md).

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('potion-shops', 'potion', 'Potion Shop Trophy', 'Open a 1st, 3rd or 6th new potion shop with your moonstones.', 'trophy', 'steps', null, 370);

-- What a pupil's shop has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.potion_rewards(who uuid, data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  shops integer := coalesce((data -> 'shop' ->> 'shops')::int, 0);
  step integer;
begin
  for step in 1..3 loop
    if shops >= (array[1, 3, 6])[step] then
      perform public.award_trophy(who, 'potion-shops', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

create function public.potion_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.potion_rewards(new.player, new.data);
  exception when others then
    raise warning 'potion rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

create trigger potion_rewards_after_save
after insert or update of data on public.potion_shops
for each row execute function public.potion_after_save();

revoke execute on function public.potion_rewards(uuid, jsonb), public.potion_after_save() from public, anon, authenticated;

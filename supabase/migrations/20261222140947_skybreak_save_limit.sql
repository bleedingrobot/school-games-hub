-- Skybreak Protocol: a save may be as big as the server allows (60,000 characters, MAX_STASH_BYTES in
-- shared/skybreak/config.ts). 20261222062809_skybreak.sql said 20,000, so a pupil with several big saved planes could
-- stop being able to save. Nothing else in the function changes. scripts/save-limits.test.ts keeps the two in step.
create or replace function public.skybreak_save(player uuid, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 60000 or jsonb_typeof(stash -> 'text') is distinct from 'string' then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.skybreak_saves (player, stash) values (player, stash)
    on conflict on constraint skybreak_saves_pkey do nothing;
  else
    update public.skybreak_saves t
    set stash = skybreak_save.stash, version = t.version + 1, updated_at = now()
    where t.player = skybreak_save.player and t.version = skybreak_save.version;
  end if;
  return found;
end;
$$;
create or replace function public.skybreak_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.days >= 20 and (tg_op = 'INSERT' or old.days < 20) then
    perform public.award_trophy(new.player, 'skybreak-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Skybreak Protocol trophy failed (%)', sqlstate;
  return null;
end;
$$;

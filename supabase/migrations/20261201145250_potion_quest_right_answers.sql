-- Potion Shop's class quests (Daily Brew, Master Brewer) count right answers only (James, 1 Dec 2026 NZ). Before, any
-- answer moved them on, wrong ones too, so a pupil could pass 101 "questions" while the game itself stops at 100 right.
-- Now the watcher counts what the game's own day count counts: `rightToday` going up (a right answer that wasn't too
-- quick, shared/potion/server.ts). A new NZ day starts that count again from 0; a teacher's "Reset my turns" setting it
-- back to 0 adds nothing. Tallies already made stay. A watcher error never loses a save.
create or replace function public.potion_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  new_right integer := coalesce((new.data ->> 'rightToday')::integer, 0);
  old_right integer := case when old.data ->> 'day' is not distinct from new.data ->> 'day'
                            then coalesce((old.data ->> 'rightToday')::integer, 0) else 0 end;
begin
  if new_right > old_right then
    perform public.quest_add(new.player, 'potion_answers', new_right - old_right);
  end if;
  return null;
exception when others then
  raise warning 'a Potion Shop quest tally failed (%)', sqlstate;
  return null;
end;
$$;
revoke execute on function public.potion_quest_tally() from public, anon, authenticated;

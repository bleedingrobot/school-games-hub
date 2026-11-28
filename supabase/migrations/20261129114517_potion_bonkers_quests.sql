-- Potion Shop and Smash Quest (id bonkers): a daily and a weekly class quest each (James, 29 Nov 2026 NZ).
-- Same pattern as Goblin Storm's (20261120000400): rows in quest_kinds (shared/quests/kinds.ts has the same list) and a small
-- watcher on each game's own table. A watcher error never loses a save. Quests reward playing, never right answers.
--
--   potion-daily   answer 10 questions on 5 of 7 days      potion-total   answer 40 questions in the week
--   bonkers-daily  finish 1 adventure on 5 of 7 days       bonkers-total  finish 4 adventures in the week
--
-- Potion Shop: a question was answered when a save moves `slot` on by one in the same batch, or swaps in a new batch right
-- after the batch's last question (the `potion` function does that in the same save). Loads and bubble pops don't count.
-- Smash Quest: an adventure counts when bonkers_finish closes it with a result (won or lost); the New Season tidy-up closes
-- open ones without a result, which doesn't count. 1 adventure a day (up to 3 saved up), so 4 in a week leaves room.

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('potion-daily', 'potion_enabled', 170, 'days', 'potion_answers', 10),
  ('potion-total', 'potion_enabled', 171, 'total', 'potion_answers', 40),
  ('bonkers-daily', 'bonkers_enabled', 180, 'days', 'bonkers_adventures', 1),
  ('bonkers-total', 'bonkers_enabled', 181, 'total', 'bonkers_adventures', 4);

create function public.potion_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  old_seed text := old.data -> 'batch' ->> 'seed';
  new_seed text := new.data -> 'batch' ->> 'seed';
  old_slot integer := (old.data ->> 'slot')::integer;
  new_slot integer := (new.data ->> 'slot')::integer;
  old_len integer := case when jsonb_typeof(old.data -> 'batch' -> 'list') = 'array'
                          then jsonb_array_length(old.data -> 'batch' -> 'list') end;
begin
  if old_seed is not null and (
       (new_seed = old_seed and new_slot = old_slot + 1)
       or (new_seed is distinct from old_seed and new_slot = 0 and old_slot + 1 = old_len)) then
    perform public.quest_add(new.player, 'potion_answers', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Potion Shop quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of data on public.potion_shops
for each row execute function public.potion_quest_tally();

create function public.bonkers_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.result is not null then
    perform public.quest_add(new.player, 'bonkers_adventures', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Smash Quest quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.bonkers_adventures
for each row execute function public.bonkers_quest_tally();

revoke execute on function public.potion_quest_tally(), public.bonkers_quest_tally() from public, anon, authenticated;

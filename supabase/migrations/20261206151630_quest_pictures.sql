-- School quest profile pictures (James 6 Dec 2026 NZ: "create and add a profile picture reward for all of the school quests").
--
-- Every whole-school quest (Christmas Spirit and the seven holiday quests) gives a profile picture the pupil can wear in
-- place of their built avatar. It comes with the quest's bronze trophy, and its ring follows the trophy: silver at the
-- silver step, gold for finishing every challenge. Each picture is a 'steps' picture trophy named after its quest's
-- trophy plus '-pic'; a trigger on trophies gives the same step of the picture whenever a step of the quest trophy is won,
-- so xmas_awards() and holiday_awards() stay as they are. Paintings: docs/profile-art/config.json (quest-*), Matariki's
-- drawn by scripts/matariki-sky.py from the real star positions.

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('xmas-spirit-pic', 'quests', 'Christmas Reindeer', 'Profile picture: finish Christmas challenges in December. 3 for bronze, 6 for silver, all 10 for gold.', 'picture', 'steps', null, 400),
  ('holiday-new-year-pic', 'quests', 'New Year Kiwi', 'Profile picture: finish New Year challenges in January. 2 for bronze, 4 for silver, all 6 for gold.', 'picture', 'steps', null, 401),
  ('holiday-waitangi-pic', 'quests', 'Tūī', 'Profile picture: finish Waitangi Day challenges in February. 2 for bronze, 4 for silver, all 6 for gold.', 'picture', 'steps', null, 402),
  ('holiday-easter-pic', 'quests', 'Easter Bunny', 'Profile picture: find Easter eggs in Easter challenges. 3 for bronze, 5 for silver, all 8 for gold.', 'picture', 'steps', null, 403),
  ('holiday-anzac-pic', 'quests', 'Dawn Poppy', 'Profile picture: lay poppies in ANZAC Day challenges. 2 for bronze, 4 for silver, all 6 for gold.', 'picture', 'steps', null, 404),
  ('holiday-kings-pic', 'quests', 'Royal Corgi', 'Profile picture: win crown jewels in King''s Birthday challenges. 2 for bronze, 4 for silver, all 6 for gold.', 'picture', 'steps', null, 405),
  ('holiday-matariki-pic', 'quests', 'Matariki at Dawn', 'Profile picture: light the stars of Matariki in its challenges. 3 for bronze, 6 for silver, all 9 for gold.', 'picture', 'steps', null, 406),
  ('holiday-labour-pic', 'quests', 'Builder Kea', 'Profile picture: finish Labour Day challenges in October. 3 for bronze, 5 for silver, all 8 for gold.', 'picture', 'steps', null, 407)
on conflict (id) do update set name = excluded.name, how = excluded.how, kind = excluded.kind, repeat = excluded.repeat, sort = excluded.sort;

-- A step of a school quest trophy gives the same step of its picture.
create function public.quest_picture_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.trophy = 'xmas-spirit' or new.trophy like 'holiday-%') and new.trophy not like '%-pic'
     and new.season between 1 and 3
     and exists (select 1 from public.trophy_types t where t.id = new.trophy || '-pic') then
    perform public.award_trophy(new.player, new.trophy || '-pic', jsonb_build_object('step', new.season));
  end if;
  return null;
end;
$$;

create trigger trophies_quest_picture
after insert on public.trophies
for each row execute function public.quest_picture_trigger();

revoke execute on function public.quest_picture_trigger() from public, anon, authenticated;

-- Pupils who already won Christmas Spirit steps this December get their picture now.
do $$
declare
  r record;
begin
  for r in
    select w.player, w.trophy, w.season from public.trophies w
    where (w.trophy = 'xmas-spirit' or w.trophy like 'holiday-%') and w.trophy not like '%-pic' and w.season between 1 and 3
    order by w.season
  loop
    perform public.award_trophy(r.player, r.trophy || '-pic', jsonb_build_object('step', r.season));
  end loop;
end;
$$;

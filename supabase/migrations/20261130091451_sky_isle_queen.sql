-- A third hand-given special title: 👸 Sky Isle Queen for Zappy Bear 22 (Madeleine G).

-- Mirrors SPECIAL_TITLES in shared/quests/titles.ts (shared/quests/titles.test.ts checks they match).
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
    'sky-isle-queen'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- Give it to Zappy Bear 22 and put it on straight away (she can change it in My titles).
-- Skipped on any copy of the database without her account.
insert into public.owned_titles (player, title)
select p.id, 'sky-isle-queen' from public.profiles p where p.id = 'c02d1fc3-8f82-48a4-82fa-2228dfdd599e'
on conflict do nothing;

update public.profiles p set avatar = coalesce(p.avatar, '{}'::jsonb) || jsonb_build_object('title', 'sky-isle-queen')
where p.id = 'c02d1fc3-8f82-48a4-82fa-2228dfdd599e';

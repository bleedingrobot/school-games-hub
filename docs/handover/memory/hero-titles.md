---
name: hero-titles
description: Hero Title quest rewards: 52 pickable titles (20 silly ones added 30 Nov 2026 NZ, PR #1031) + 4 gold special titles; where the list lives
metadata:
  type: project
  modified: 2026-11-29T17:23:48.959Z
---

Hero Titles = a class quest reward; the pupil picks one title from a fixed list and wears it under their name.

- List: `HERO_TITLES` in shared/quests/titles.ts, mirrored in `hero_title_ids()`; newest version in supabase/migrations/20261130060949_silly_titles.sql (shared/quests/titles.test.ts checks they match; point it at the newest migration when adding more).
- 30 Nov 2026 NZ (James: "add some more silly ones"): 20 silly titles LIVE (PR #1031), e.g. Captain Noodle, the Wobbly, Sock Wizard, Cheese Goblin, Disco Penguin. 52 pickable in all.
- Special gold titles (never on the pick list, `special_title_ids()`): Ultimate Dragon Slayer, a pupil's own-name title, The Famous, The Gem Lord, Sky Isle Queen.
- Newest special_title_ids() is in 20261218112603_new_games_far_rewards.sql (18 Dec 2026 NZ, PR #1413).
- Far-point rewards (James 18 Dec 2026 NZ): a game's far trophy also gives a gold picture + special title via ONE watcher on public.trophies (far_rewards() table: source trophy, step, picture, title). 9 games: Cinderwatch, Reel Bay, Tiny Town, Harvest Hollow, Cozy Island, Deepglow, Bolt Brawlers, Boost Ball, Falcon Flight. To add another game: new migration re-making far_rewards() + special_title_ids() and a picture trophy type ('steps', given at step 3 = gold ring); art in docs/far-rewards-art/ (a "bright" style fixed card frames/kids in the sunburst).
- Hand-given titles (James asks "give X a special title"): copy 20261121000300_<pupil-name>_title.sql (special_title_ids + owned_titles insert + set avatar title by profile id) and add to SPECIAL_TITLES with how "Given by Mr Riley."; point titles.test.ts at the new migration. Find the pupil via auth.users raw_user_meta_data full_name (spelling may differ, e.g. one pupil's full name was spelt two ways; a Sky Isle Queen title was given this way, PR #1043, 30 Nov 2026 NZ).

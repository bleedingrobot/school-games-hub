# The avatar maker

James, 24 Dec 2026: "Can you do a big update of the avatar builder please, things can be unlocked through achievements etc, paint what you need." Opened from My profile, "Change my look" (`/profile#look`).

## What a pupil can do

- **Drawn heads** (10, all free): pick colour, eyes, mouth, hair and extras. Drawn in code (`src/avatar/AvatarImage.tsx`), listed in `src/avatar/avatarParts.ts`.
- **Painted characters** (22): ready-made faces. Eyes, hair and colour don't apply to them.
- **Painted pieces** over either: hats, glasses, neck wear, pets and scenes. A hat and a pet stick out over the edge of the circle. Pets are left out below 30 px.
- **Locked pieces** can be tried on in the picture, with what unlocks them and how far along the pupil is. They can't be saved.
- Earned trophy pictures and Quest Frames work as before.

## Unlocking

`shared/avatar/items.ts` is the one list: 101 pieces, 18 free and 83 locked. Each needs a number of achievements, games with an achievement, or trophies, or one named trophy or achievement. Only game feats count, never maths results. The numbers were set from live totals on 24 Dec 2026: half the pupils had 5 or more achievements, one in ten had 47 or more.

- The database (`public.avatar_items`) holds a copy. After changing the list: `node scripts/avatar-items-sql.mjs`, and put the rows in a **new migration** that updates the table, between the `-- avatar-items:start` and `-- avatar-items:end` lines. `src/avatar/avatarParts.test.ts` fails until it matches.
- `avatar_sync(player)` gives what has been earned when the avatar maker opens, when a "New achievement!" or "New trophy!" pop-up shows, and when a look with a locked piece is saved. Nothing runs during games.
- Unlocks are kept for ever: a New Season clears achievements but not `avatar_unlocks`.
- `save_my_avatar` refuses a locked piece. Teachers can wear everything.
- Never change or delete a piece's id: pupils' saved looks hold it.

## Rewards

Nine achievements in their own "My avatar" group (first look, looks on 5 and 20 days, dressed up, and 5, 15, 30, 50 and 70 unlocked) and the **Style Star** trophy (10, 30 and 55 unlocked: bronze, silver, gold).

## Art

`docs/avatar-art/config.json`, painted with `python scripts/game_art.py avatar paint`, then `tidy`. Files land in `src/avatar/art/{heads,hats,face,neck,buddies,scenes}` with a `-small` copy for 80 px and under. A new piece is found by its id; until it is painted it isn't drawn.

Where pieces sit on each head is in `src/avatar/fit.ts`. Check every change on the sheet page: `PREVIEW=avatar npx vite --config vite.game-preview.config.ts` (`?part=hat`, `?part=dressed&hat=wizard&face=shades`, `?size=44`).

## Privacy

Stored: which pieces a pupil unlocked, and on how many days they saved a new look. Only the pupil can read it. Everyone in the school sees the avatar itself, as before.

Cut-outs: after any `tidy --force`, run `docs/avatar-art/cut_flood.py`, which clears the background left inside hoops and chains. How each hat and necklace sits is in `src/avatar/fit.ts`; look at them all with `PREVIEW=avatar npx vite --config vite.game-preview.config.ts` (`?part=hat&on=kid,owl`).

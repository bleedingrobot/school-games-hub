# Booster Draft (id `booster`): plan

**Status (23 Dec 2026 NZ):** live and switched on for every class, with all its paintings and music. Not yet played by signed-in pupils, nor on a real iPad or Chromebook.

James picked it on 23 Dec 2026 from three card game ideas ("Do 1, 2 and 3"): "The whole class opens packs, keeps one card and passes the rest on, then the little armies battle." Our own idea, rules, creatures, words and art: no open source behind it, and nothing from Magic: The Gathering.

## The short version

- **Four rounds.** In each: open a pack of 5, keep one, pass the rest on (left, then right), until you have kept 3. Then **two of your own ladder questions** win snacks (one right 2, both 3), snacks make a creature +1/+1 for keeps, you set your line of 6, and it **battles somebody else's by itself**. Winning is worth 1, 2, 3 then 4 crowns; a draw 1.
- 6 teams of 8 creatures. 2 or 4 of a team in the line wake its cheer. Two the same join into level two, three into level three. Two snacks buy two cards from one pack.
- **Class draft:** every class has its own standing table for up to 32. The teacher starts it (or, with no teacher there, the first pupil), and can put it on the **big screen**. Computer players make up six and an even number, take over for anyone whose wifi drops, and hand the seat to latecomers. Nobody is knocked out. The final list shows the top five only. About 10 minutes.
- **The Tour (one pupil):** 20 tables with a twist each, against computer players, no clocks. Three open, then one new one a NZ day (more on a Double Turns Day, all on Unlimited today): **18 school days of new play**. Stars: top half, second, first. A miss makes that table easier. Stars win 10 pack wrappers.
- **Long Parade:** one team, three hearts, each line a little stronger. Two questions before every second line. Sticker album: 48, and 48 gold ones for level three.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## How it is put together

At home the rules (`shared/booster/table.ts`) run in the page. In class they run in the class's Cloudflare room (`ClassTable`, in the two-player Worker), named by the class's id. The `booster` function lets a pupil into their own class's room only (a teacher into the classes they teach), says how many are there, and counts the room's signed result once. Questions, marking, points and saves are the shared `duo` function's; its signed answer notes carry match `TABLE_MATCH`.

## Beatable and fair

`node scripts/booster-sim.mjs` plays pretend pupils on the real rules. 23 Dec 2026: a beginner clears the first table about half the time first go, a good player about 9 in 10; after three misses a beginner clears any table 25 to 70% of the time. Every team and card is in 40 to 65% winning lines. Battles last 11 to 26 seconds (45 at most). Good Parades reach 15 to 30.

## Two or more devices

`preview/booster/main.tsx` says how to sit several browsers and a teacher at one table on this computer, and `scripts/slow-wifi.mjs` puts them on slow wifi.

## Achievements, trophy, quests, boards

Migration `20261223210841_booster.sql`. Nine achievements (First Pack, Class Act, Snack Time, Parade Leader, Bump Boss, Top of the Table, Pack Ripper, Card Regular, Master Drafter), the Golden Booster Trophy (20 different days), quests Draft Day and Draft Week. All count the server's own tallies. Boards: class drafts won, longest Parade, Tour tables, stickers (`far`, `beaten`, `stickers` in the save: keep those names).

## Next ideas

A seventh team for a season; a class ladder over a term; a draft between two classes.

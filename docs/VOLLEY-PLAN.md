# Blobby Beach Volley (id `volley`): plan

**Status (22 Dec 2026 NZ):** live, switched on for every class (PR 1696), with all its paintings. On the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions.

## Where it comes from (licence)

[blobby-beach-volley](https://github.com/ctbot000/blobby-beach-volley) by CTBot000, **MIT** (copy in `shared/volley/LICENSE`, credited in How to play). Kept: the feel of the blobs, the ball and three touches. Ours: everything drawn, the rules on a room, the rivals, beaches, looks, powers and every screen.

## The short version

- **A match:** move, jump and bump the ball over the net. Every rally wins a point for somebody. Three touches a side; a fourth gives the point away. A ring shows where the ball will land. Each pupil always sees themselves on the left.
- **Star break** after 3 points, then every 5: both answer two of their own ladder questions at once. One right: two stars, both right: three. A star buys a **Super Smash** (the next touch flies at their sand) or a **Big Blob** (bigger for 8 seconds). Never longer than 45 seconds; against the computer it ends once the pupil has finished.
- **Friends:** pick a beach, challenge from the game or the Lobby, first to 7, two ahead. Set cheers only. If one drops out, the computer plays for them until they are back.
- **Beach Tour:** 24 rivals, six on each beach, the last a boss. A star for winning, a second for winning by three, a gold one for a right answer afterwards. Losing makes that rival gentler next time.
- **King of the Beach:** play until 3 points are lost; the challenger gets better with each point.
- **Looks:** 21 to win (colours, hats, balls) with shells and a right answer each.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap. Maths activities: `stars`, `gold`, `double` (double shells), `look`.

## Beaches

Sunny Bay (plain), Windy Point (the wind pushes the ball), Big Ball Cove (a giant ball), Moon Beach (everything floats).

## Days of new play

Three rivals are open on day one, then one new rival a NZ day (two on a Double Turns Day, all on Unlimited today): about 21 school days. Looks take about as long; the trophy needs 20 days.

## Beatable

22 Dec 2026: pretend pupils played every rival 30 times on the real rules. A weak one (skill 0.2) won 77% of first goes against the first rival, and between 33% and 93% against every rival once it had become gentler; a steady one (skill 0.6) 47% to 97%. The hardest first goes are Big Bongo (3 to 10% for the weak one) and the Moon Blob (10 to 30%). Matches last 1 to 3 minutes. Equal players win about half each from either side.

## Slow wifi

The room decides; the page runs the same rules ahead from the newest picture and its own moves (`predict.ts`), so a blob answers a thumb at once, and wrong guesses slide away. Two real browsers played whole matches with 40 to 100 ms each way (long, even rallies, no freezing), and with 250 to 450 ms each way plus 6 seconds of no wifi and a 7 second stall: the computer stepped in, the seat came straight back, and both ended on the same score. At that second speed the slow side sees the other's hits late and usually loses; nothing freezes. That test also found the shared rooms sending a slow device one picture a second (fixed for every two-player game, PR 1688). How to repeat it: `preview/volley/main.tsx`.

## Class quests

Beach Day (`volley-daily`: finish 2 matches a day on 5 of 7 days) and Beach Week (`volley-total`: 12 matches each). Any result counts.

## Achievements, trophy, boards

Nine achievements (First Serve, Beach Buddies, Star Catcher, Beach Style, Golden Touch, Sandy Toes, Beach Every Day, Tour Champion, Best Dressed Blob) and the Golden Beach Ball Trophy (20 different days). The same list is in `src/games/volley/Goals.tsx`: change both. Boards: wins against friends, best King of the Beach, longest rally, points won (`best` in the save: keep those names).

## Next ideas

Doubles (two against two) once a room can hold four; a class beach cup; seasonal beaches and hats.

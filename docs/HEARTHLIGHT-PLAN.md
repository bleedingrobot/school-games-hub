# Hearthlight solo (id `hearthlight`)

**Status (18 Dec 2026 NZ):** LIVE and on for pupils (PR #1433): game, maths moments, painted home card, Hearth Trophy and quest pictures (first tries, docs/hearthlight-art), What's new.

## What it is

Hearthlight's own **solo story**, unchanged: a cozy life in Marigold Cove (farm, fish, forage, friends, town projects, the shop), then the wild lands (hero classes, gloom camps, chests, dungeons, guardians). The same copy of the game the Class Live version uses (`public/hearthlight/`, MIT, credit on How to play). It runs full window in a frame on the game's page. Keyboard (WASD/arrows, E, Shift, Tab) on laptops, the original's touch stick and buttons on iPads, or a gamepad.

Hub mode `solo` (config.js `HEARTHLIGHT.hub === 'solo'`): straight into the solo story (Continue, or Create your character the first time), with no title links, no Saves & backups, no Play with your phone, no typed chat (Chat fixed to quick lines), English only.

## Where the maths fits (way A, from the pupil's focus, marked on the server)

The game asks the hub page (`postMessage {hl:'ask', id, kind}`); the page pauses the game, shows the shared question pop-up (Help me, Hear it), marks the answer on the server and answers `{hl:'asked', id, right}`.

| Moment | Pop-up | Right | Wrong |
|---|---|---|---|
| **Shop buy** (Rosa's shop, every coin buy) | "Pay with maths!" | the buy goes through | right answer shown; a new question (no buy until right) |
| **Chest** (wild chests, sealed chests, the cove's treasure chest) | "Open it with maths!" | the chest's loot **plus a bonus** (+50% coins, extra stardust) | the chest opens with its normal loot |
| **Town project** (fund a project at the board) | "Count it out!" | funded | right answer shown, try again |
| **A new day** (wake up in the morning, once a day) | "Morning maths" (3 questions) | +15 coins each | right answer shown |

Questions come in **lanterns** of `LANTERN_QUESTIONS` (8). The 8th answer finishes a lantern: 2 points + 1 per right answer, inside the hub's 40-a-day cap. No daily limit. Answers go to `recordMathsAnswers(…, 'hearthlight')`.

## Saves

The game keeps its save in its own `localStorage` key `hearthlight.save.v1`. The hub page owns it: before the frame loads it writes the pupil's server save into that key (or clears it, so a shared iPad never shows another pupil's story); every 15 s and when the page hides it uploads the key if it changed. Server: `hearthlight_saves` (one row per pupil, the save text, at most `MAX_SAVE_BYTES` 400 KB). The save decides nothing that counts.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the story (Marigold Cove's chapters, town projects, the wild lands' guardians). Every lantern is 8 questions.
2. **Season game?** No. 3. **Play a day:** no limit; points stop at 40.
4. **Progress:** the game's own quest card, journal and map; lantern dots on the hub's top bar.
5. **Achievements:** First Lantern (1 lantern), Shopkeeper's Friend (25 shop buys), Treasure Hunter (20 chests right), Town Builder (5 projects), Early Bird (10 morning maths), Lamplighter Solo (10 lanterns), Cove Keeper (30 lanterns), Cozy Days (10 days). **Trophy:** Hearth Trophy, lanterns on 20 different days (bronze/silver/gold painted).
6. **Home card:** painted (cozy pixel cove, lighthouse, a little hero with a lantern).
7. **Guide:** the game's own opening (Nana's cottage, tips), plus How to play (controls, maths moments, credit).
8. **Learning design:** maths at natural spend/reward moments; Help me / Hear it; wrong answers show the right one; no timer; never ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "lanterns" column. **Card group:** `complex-maths`. **Quests:** `hearthlight-daily` (1 lantern on 5 of 7 days), `hearthlight-total` (5 lanterns a week).

## Stages

1. Server: config, rules, server steps, migration (tables, switch, achievements, trophy, quests, Progress), function, tests (copy Citty).
2. Game: hub `solo` mode in public/hearthlight (straight in, hidden options, `hubAsk` hooks at shop, chests, projects, morning), page with frame, saves, question pop-up, lantern bar, How to play, Bella lines.
3. Go live, check on iPad, phone and laptop, switch on, What's new.
4. Paint home card, trophy, 2 quest pictures (JamesGaming, one try each).

**3 new days a day** (James, 21 Dec 2026): a pupil can start at most `NEW_DAYS_A_DAY` (3) new game days (sleeping to the next
morning) each NZ day. The game counts them in its save (`daysToday {date, n}`, kept by a new game); the server's `load` sends
`newDays` (3, 6 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the page passes to the frame in
the hash. Used up: the bed says to come back tomorrow, and the clock waits at the edge of the night. Hearthlight is in
`UNLIMITED_GAMES` (label "new days").

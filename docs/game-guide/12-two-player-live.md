# 12. Two pupils, two devices: live matches

For a two-player or co-op game played live by two pupils, each on their own device with their own ladder questions (lists 18 and 19). All of it is shared: a game writes its rules and its screen, and gets the challenge, the live room, rejoining, the computer player, the questions, the save and the counting for free. **Don't build your own room, invite, questions or save.**

The smallest whole game is a tug of war: rules in `shared/duo/example.ts`, screen in `preview/duo/main.tsx`. Capy Duel (`shared/capy/duo.ts`, `src/games/capy/`) is the first full one, once it is live.

## How it works

- **Challenge.** A friend is picked inside the game (`DuoFriends`) or from its Lobby tile. The challenge pops up anywhere in the hub. It is the board games' invite, so every "who may play whom" rule is already checked. Yes makes the match and takes both to `/<id>?match=<number>`.
- **Room.** Each friends' match runs in its own Cloudflare room (`cloudflare/duo-rooms`), which runs your rules and decides everything. Devices send moves and draw what they are sent.
- **Computer.** A match with the computer runs the same rules in the page: no internet lag, and no cost. If a friend's wifi drops, the computer takes their seat after about 3 seconds and gives it back the moment they return. If a friend leaves, it plays on to the end.
- **Questions.** Each pupil gets questions from their own ladder, made and marked by the `duo` server function. The marked answer comes back signed, the device hands it to the room, and the room tells your rules `boost`. A device can't make one up.
- **Counting.** The room signs each round's result. `duo` counts it once per pupil (finishes, wins, your own numbers) if they played at least half of it themselves.

| File | What it is |
|---|---|
| `shared/duo/types.ts` | `DuoRules`, what your game must say. **Start here.** |
| `shared/duo/room.ts` | the room itself: waiting, drops, computer seats, rematches, cheers |
| `shared/duo/break.ts` | the question break between rounds, ready made |
| `shared/duo/server.ts`, `supabase/functions/duo/` | questions, saves, joining, counting, for every game |
| `src/duo/useDuoMatch.ts` | the hook your screen uses |
| `src/duo/DuoBits.tsx`, `DuoFriends.tsx`, `DuoQuestion.tsx` | waiting screen, wifi notice, cheers, play again; friend picker; the question box |
| `src/data/duo.ts` | `liveDuo('<id>')`, the real server; `src/duo/trial.ts` is the pretend one for previews |

## Design rules (James, lists 18 and 19)

1. **Nobody waits while the other answers.** Either both answer at the same time (a question break), or answering is something you choose to do while play goes on. Never a turn where one pupil sits and watches the other think.
2. **Fair for every year.** Questions come from each pupil's own ladder, so never race on who answers first, never show who got more right, and make the first right answer worth the most (`BREAK.worth` is 0, 2, 3).
3. **No typing to each other.** Only the set cheers in `CHEERS`.
4. **Losing is quick and kind:** short rounds, a rematch button, something earned either way. No blood, no weapons that look real.
5. **It must be fun alone.** Often no friend is here: give the computer several levels or rivals and a path of its own, paced as in [1-design.md](1-design.md). Nothing needed to finish the game may need a friend.
6. A co-op game has one shared goal: `winner: null`, and how it went in `add` and `best`.

## Build one

1. **Rules:** `shared/<id>/duo.ts`, default-exporting a `DuoRules`. The rooms find it by folder. It must be pure (no page, no `Date.now()`, no `Math.random()`: keep a random number in the state, seeded from `start`), import nothing from `src/`, and never import your `hub.ts`.
   - The state is **plain JSON**. The room saves it and carries on from it after a restart. Keep it under about 100 KB.
   - `input` gets whatever a device sends: check every field. `readPick` and `setup` (the inviter's choice) too.
   - `view` is sent every tick it changes, so keep it small: round positions to whole numbers, leave out what hasn't changed since the start (send it as a number and look it up in the page). Aim for under 600 letters. Hide from one seat what it shouldn't see (a hidden ship): it has the seat for this.
   - `computer(seat, on)` and `tick`: your rules play the computer's seats. The same computer plays solo rivals and steps in for a friend, at a middling level.
   - `tickMs` 50 for action. For a fast game run finer steps inside `tick` (`for (left = ms; …)`), and in the page draw between the last two pictures. Your own fighter can move at once in the page and be corrected gently.
2. **Hub file:** as usual ([3-files-and-clashes.md](3-files-and-clashes.md)) plus `duo: { emoji, blurb }`. That puts it in the Lobby and lets challenges name it.
3. **Migration:** [templates/duo-migration.sql](templates/duo-migration.sql): the switch, a view of the shared saves, achievements, board, quests and trophy. No tables, no server functions, **no `supabase/functions/<id>/`**.
4. **Screen:** in `src/games/<id>/`:

   ```tsx
   const backend = liveDuo('<id>');                       // once, outside the component
   const match = useMatchInAddress();                     // a friend's match, or null
   const duo = useDuoMatch({ backend, rules, match, solo: match ? null : rival, onView: (v) => (picture.current = v as View) });
   ```

   - Draw from `onView` in your own `requestAnimationFrame` loop, not from React state (it comes 20 times a second).
   - `duo.input(move)`: send a change when it happens, and a held stick at most 15 times a second. Over 45 messages a second are dropped.
   - `<DuoWait>` before the first round, `<DuoNotice>` always, `<DuoCheers>` in a friends' match, `<DuoAgain>` after a round, `<DuoFriends>` for "Play a friend" (also opened by `?open=friends`, the Lobby's tile). They sit inside your full-window wrapper (`position: relative`), coloured by the variables at the top of `duo.css`.
   - A question: `<DuoQuestion key={…} duo={duo} activity="snack" …/>`, with a new `key` each time. Call `duo.warm()` a few seconds before. It never holds up the room.
   - The game's own save (unlocks, bests against the computer): `backend.load()` and `backend.save(version, stash)`, any JSON object up to 40,000 letters. On `ok: false` take the kept `version` and `stash`, put your bests into it and save again.
   - On the way out: `duo.leave()`, then drop `?match=` from the address.
5. **Teacher parts, voice, art, achievements, quests, privacy note:** as for any game. Tallies for the teacher: `teacher_<id>_student`.

Numbers your rules put in `over()`'s `add`, `best` and `least` land in `duo_players.sums` and `bests` for friends' rounds, so achievements can use them (`(t.sums ->> 'koala')::int`). Rounds with the computer count as finishes, at most one every 30 seconds; what happened in them lives in the save and decides only looks, unlocks and boards.

## Test it

- `shared/<id>/duo.test.ts`: play whole rounds with two computers from many seeds. They must always end, in a sensible time, with each seat winning about half. Check `JSON.parse(JSON.stringify(state))` carries on to the same result.
- **Two real browsers on bad wifi**, before the PR:

  ```bash
  npm run duo:rooms                                        # the real room code, on this computer (port 8787)
  node scripts/slow-wifi.mjs 8788 8787 250 200 150         # a slow, uneven pipe to it (port 8788)
  PREVIEW=<id> npx vite --config vite.game-preview.config.ts
  ```

  Open the preview with `?match=1&seat=0` in one browser and `?match=1&seat=1&rooms=http://localhost:8788` in the other (`trialDuo` in the preview reads these; copy `preview/duo/main.tsx`). Cut the wifi with `curl 'localhost:9788/__wifi?off=6000'` and `?stall=7000`, and check: the computer takes over, the pupil comes back to the same game, and both screens end with the same result. Script it with Playwright; Chrome's own throttling doesn't slow a live connection.
- Database: `scripts/plain-db.sh up`, then `scripts/plain-db.sh test supabase/tests/database/<id>.test.sql` works in a cloud container with no Docker.

## Going live

A PR with only the game's own files merges as in [8-going-live.md](8-going-live.md). "Test and publish" sees the new `shared/<id>/duo.ts` and puts the rooms live again by itself. Matches being played carry on after a second or two. Changing anything in `shared/duo/`, `src/duo/`, `cloudflare/duo-rooms/` or `supabase/functions/duo/` changes **every** two-player game: that is a shared-code PR of its own.

If friends can't connect: Admin → Site health shows `duo` errors; the rooms' own log is in Cloudflare under Workers, `duo-rooms`. The server function needs `DUO_EDGE_URL` and `DUO_EDGE_SECRET`, set by the publish. Without them `load` says `friends: false`, and the game is computer only.

## Found while building Capy Duel

- **Restart `npm run duo:rooms` after adding `shared/<id>/duo.ts`.** The games are listed when it starts; until then both browsers sit on "Joining the game…".
- **Keys that wait for a question to close:** look for a `[role="dialog"]` that *shows* (`getClientRects().length > 0`). The "turn your phone" card is always on the page, hidden, so a plain search for a dialog turns every control off.
- **When two browsers play, check that the players really moved and the match ended with a winner.** Two screens showing the same still picture look perfectly in step.
- **Your page's text rule goes in `:where(.your-window) p`**, or it recolours the shared notices.
- **Against a computer player, bring its break answers forward** once the pupil has finished (`shared/capy/duo.ts`, `tick`), so nobody waits.

## Co-op games: found while building Magnet Mates

- **The device owns its own body; the room owns everything shared.** Running and jumping happen at once in the page (`src/games/mates/run.ts`) and the place is sent to the room. Doors, buttons, moving platforms, pickups and the finish are decided only by the rules. With 400 ms of lag it still feels instant.
- **Moving things come from the clock, not from messages.** A platform's place is a sum of the level's time, and the page keeps its clock in step with the room's, so both pupils stand on the same platform.
- **Split jobs by colour and shape, so each pupil is needed.** Zip's things are orange with a triangle, Zap's blue with a circle. Swap who goes first from stage to stage.
- **Nobody may be locked out.** A stage that both have passed stays open, a friend who falls or drops out comes back at the newest flag, and a bubble floats a stuck pupil over. Ask of every stage: "what if one of them walks on, or leaves, right here?"
- **Give each stage a plan, and drive three things from it:** the computer helper, the simulator and the browser autopilot (`shared/mates/pilot.ts`). A level the helper can't finish in *both* seats isn't finished being built.
- **Test the helper with a clumsy partner too:** one that waits, falls and wanders (`scripts/mates-sim.mjs`). A perfect pair hides the stages where the helper stands waiting for ever.
- **While my own wifi is away my robot must stop**, because the computer has it. Otherwise the pupil plays on alone and is pulled back on return. `duo.state === 'back'` says so.
- **Friends' next level:** the first pupil picks it, or the other one if the first has gone. Say on both cards what comes next.
- **Two browsers on one cloud machine run slowly:** allow about 1.2 times the level's time before calling a level stuck, and look at whether both are still moving.
- **`npx vitest` says a game that was just merged is missing?** That is an old copy in this computer's test cache: delete `node_modules/.vitest-cache` and run it again.

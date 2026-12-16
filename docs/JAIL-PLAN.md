# Real-life Four Corners (Class Live `jail`)

**Status:** built 27 Nov 2026 NZ (thread "Build hybrid real-life Four Corners"). Live once its PR merges; see the bottom.

James's idea (27 Nov 2026 NZ): the class plays Four Corners for real in the room. A few iPads sit in the middle as jail stations. A pupil who is out runs to a station, taps their own name, answers questions, and when they get enough right the big screen flashes their name and Bella says they're back in.

## Agreed design (James picked "Build it as a Class Live game")

| Question | Answer |
|---|---|
| Who is on the stations? | Every pupil of the class (the class list, read when the room opens), not just pupils who joined. Tapping a name needs no sign-in. |
| Which iPads are stations? | Any device that joined the game as usual. Pupils sign in and join, then the iPads go in the middle. Or, since 16 Dec 2026, any iPad that types the station code (see "Start with my class" below). |
| Points and maths | Go to the pupil who tapped their name (they join the room on that station the first time). Answers are recorded to them. |
| How many right? | Teacher picks 3, 5 or 10 on the card (default 5). Not in a row. |
| Wrong tap | "Are you <name>?" first; "Not you?" on the question screen takes the name off the jail list. The teacher can tap a name on the big screen to let someone out (no flash). |
| Big screen | The classroom page James played with (artifact AsFYTDr4fBKNLQ2puJevxn, /mnt/project-files/four-corners-room/index.html), moved in nearly line for line: painted maps, te reo corners (Tahi Yellow 1, Rua Red 2, Toru Blue 3, Whā Green 4), countdown with te reo numbers, music turning hot at 5 s, FREEZE, dice, OUT stamp, twists and settings. Plus a jail list (names only, never scores), the late code, End, and a big green "<name> is back in!" flash with confetti and Bella. |
| Countdown and dice | Only on the big screen (nothing goes to the server). |
| Lobby games | No: the class list is the class's, so it's "My class" only. Not a set-time game (it needs a big screen and a teacher). |

## Files

- Rules `shared/classlive/jail.ts`; server steps `shared/classlive/jailServer.ts` (every pupil step carries `as`, the pupil on the class list); wired in `server.ts` (open reads `classPupils`, teacher action `jailfree`).
- Big screen `src/games/classlive/jailStage.ts` (the classroom page in a shadow root) and `JailScene.tsx`; station `JailPad.tsx`; card and lobby `JailCard.tsx`; styles `jail.css`.
- Migration `20261127173309_classlive_jail.sql`: the activity row, `classlive_class_pupils(class)` (server only), trophy Jailbreak (10 comebacks, measure `classlive_jail_backs`).
- Bella: `LINES.backIn` and `HOWTO.jail` in `voiceLines.ts` (clips recorded).
- Test: `shared/classlive/jail.test.ts` (one server test).
- Preview: `PREVIEW=classlive npx vite --config vite.game-preview.config.ts`, pick Real-life Four Corners; pretend pupils go to jail and answer their way out.

## "Start with my class": code stations, no sign-ins (James, 16 Dec 2026 NZ)

An extra way to start (the sign-in way stays the first choice). James: having pupils sign in just to make the shared iPads was annoying; he wanted to type a code on about 12 iPads instead.

- **Card:** "Jail station iPads": 👤 Pupils sign in and join (as before) or 🔢 Start with my class (no sign-ins), which opens with `stations: true`. "My class" only: in the lobby the class list is empty, so the server ignores it there.
- **Open:** the class list loads as before, plus `game.stations = { pin, key }` (crypto random: a 4-digit pin and a 42-hex key). Only the teacher's screen row has them (`ScreenView.game`); the room view pupils read says only `stations: true`.
- **Lobby (big screen):** `JailStationsLobby` in `JailCard.tsx`: the station code (room number then the pin, `stationCode`), a QR of `<site>/#/station/<code>`, and the class list to tap pupils away (teacher action `jailaway {pupil, away}`; away pupils leave the stations' list and jail, `setAway`, event `jail_away`). Tap again to put them back. The code stays in the top bar ("Stations 12345") during the game.
- **Station page** `/#/station` (and `/#/station/<code>` from the QR), outside sign-in: `StationPage.tsx` + `stationLink.ts`. Types the code (`station {code}` → room + key, kept in this browser), then asks `look` every 2 s and shows the usual `JailPad`. Its steps go to the `classlive` function with no token and `station: true`; `handler.ts` sends them to `classLiveStationStep` (server.ts) → `jailStationStep` (jailServer.ts). Limits: 20 code tries a minute per internet address, 1500 station requests a minute per address (a school's stations share one), 60 a minute per pupil.
- **Ends with the game:** once the room is over the code is refused and the key only gets the finished view; the station shows "Type a new code".
- **No pop-up:** pupils' own devices get no "Join now?" for such a game (migration `20261216200104_classlive_jail_stations.sql`, `classlive_open_for` skips rooms whose view has `game.stations`), and a pupil's `join` is refused (`stations`).
- Points, maths, trophies, the big screen and Bella are unchanged: everything still goes to the pupil who tapped their name.
- Test: `shared/classlive/jail.test.ts` ("Start with my class"). Preview: the corner button cycles Big screen → Be a pupil → 🔒 Code station.

## Art

Uses Four Corners' maps, backdrops and dice on the big screen. Picker tile `pick/jail.webp` painted 27 Nov 2026 on JamesGaming (repainted with four clear quarters, try 3).

Its own (27 Nov 2026, second batch, `docs/jail-art/config.json`):
- `jail/station-<map>.webp`: a full-screen backdrop for the jail station iPads, one per map (calm empty middle for the names). The station falls back to Four Corners' `jail-<map>` strip.
- Music `src/games/classlive/music/jail-<map>.mp3` and `jail-<map>-hot.mp3` (hot plays from 5 s left in the countdown). A real-room game-show feel for each map, so it isn't the same as on-screen Four Corners. Made with ACE-Step like the other Class Live tracks, takes kept in `music/MAKING.json`. A missing track borrows Four Corners'.
  - `jail-snow`: "cheerful winter game show countdown, jingling sleigh bells, bouncy pizzicato, glockenspiel, ticking clock percussion, playful brass, 124 bpm"
  - `jail-jungle`: "cheerful jungle game show countdown, bongos and congas, marimba, ticking woodblock, playful whistles, bouncy bass, 124 bpm"
  - `jail-castle`: "cheerful spooky-cute castle game show countdown, harpsichord, pizzicato, ticking clock, playful bassoon, tubular bells, 120 bpm"
  - `jail-space`: "cheerful space game show countdown, bouncy synth arpeggios, retro synth bass, ticking electronic hi-hats, sparkly bells, 124 bpm"
  - each `-hot`: the same instruments, "very energetic, faster, urgent final seconds, pounding drums, starts immediately at full volume, 156 bpm"
  - every prompt ends ", instrumental, no vocals, video game soundtrack, kids game music, bright, friendly, loopable, steady tempo".

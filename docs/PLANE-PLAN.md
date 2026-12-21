# Paper Plane (id `plane`)

**Status (22 Dec 2026 NZ):** checkpoints every 200 m added (migration 20261222073100_plane_checkpoints.sql). **Earlier (21 Dec 2026 NZ):** built and switched on for pupils in one PR (see the git log for the number); art painted in the same PR.

James, 21 Dec 2026 NZ: "Build all five" (list 8 in `docs/handover/open-source-games.md`, game 2). Name kept: **Paper Plane**.
Maths only from the pupil's ladder, added on top (no maths designed into the play).

## Where it comes from (licence)

Paper Plane by Pratyush Shivam, https://github.com/pratyushshivam/paper-plane (commit d825bd7), **MIT licence**. No runtime
libraries: the glider physics, the hand-drawn town and every sound are made in code (WebAudio). Font Geist (SIL Open Font
Licence). Licence files travel in `public/plane/`; credited in How to play. Same author as Doodle Drive, built the same way.

## How it fits together

- **Engine:** TypeScript with its own Vite, so not copied into `src/`. `vendor/paper-plane/` holds the pinned commit,
  `hub.patch` (the hub's changes, listed in its README) and `build.sh`, which builds the game into `public/plane/`
  (committed, about 0.15 MB). Like Doodle Drive it runs in a full-window iframe; `PlaneGame.tsx` owns the bar (⌂ Hub, Goals,
  How to play, sound, the maths dots), the question pop-up, the guide and saving.
- **Save:** the original's one save (best distance, today's best flight as a ghost line, papers won and the one in use,
  rounds logged) lives in `HUB.data.save`, sent by the hub at start (`init`), so a shared iPad never mixes two pupils' planes.
  The hub sends it to the server as `stash = { text }` at most every 20 s, straight away after a reward or a round, and when
  the page is left.
- Messages (same origin only, key `pp`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`; hub to
  frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`.
- Nothing is shared out: the original's share card and Share button are gone.
- The daily sky is the original's: one sky per day, the same for everyone; Free flight gives a random sky. Three throws a
  round, rounds without limit.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Log book** (`log`) | the end card's "📒 Log book" button after the last throw of a round | the round is stamped in the log book; the server counts it | not stamped; the next round starts anyway |
| **Tail wind** (`wind`) | the big gold glowing button at the bottom middle before a throw (bottom right on a phone on its side; James, 22 Dec 2026), blue once won | the next throw gets a tail wind (1.5 to 2 times as far on average) | normal throw |
| **Bonus throw** (`extra`) | the big gold glowing button on the last card of a round, once a round | a fourth throw this round | the round ends as normal |
| **New paper** (`paper`) | tapping one of the 6 starred papers (3 are free) | the paper is yours for good | nothing |
| **Checkpoint** (`gate`) | every 200 m of a flight (James, 22 Dec 2026): a gold dashed line with a 🏁 flag; the plane hangs still for the question | a gust that lasts the rest of the flight (`Flight.gust()`: +1.0 m/s tail wind, +1.5 m/s up); the flag turns green ⭐; counted (`plane_saves.gates`) for Checkpoint! (1), Long Hauler (25) and the Checkpoint Cup trophy (100) | it flies on with no gust and 50 m comes off the distance (James, 22 Dec 2026; `GATE_MISS` in main.ts), the flag turns red; no loss if the question couldn't be fetched |

The game waits while a question is open. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer
(inside the 40 a day). Numbers in `shared/plane/config.ts`. A right log book answer counts a round on the server (in
`plane_claim`, at most one every 20 s); distances are never sent, so nothing that counts depends on them.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** fly further than ever on each day's sky, stamp the log book, win all nine papers, the hub's achievements and
the Golden Wings Trophy. 2. **Season game?** No. 3. **Play a day:** no limit. 4. **Progress:** best distance and today's best
(ghost line), the log book count on the save, the maths dots on the bar. 5. **Achievements:** First Flight (1 logged round),
Tail Wind, One More Go (3 bonus throws), Paper Box (4 papers), Frequent Flyer (25 logged rounds), Wind Rider (25 tail winds),
Plane Scholar (25 sets), Sky Days (10 days). Trophy **Golden Wings Trophy** (`plane-trophy`), a logged round on 20 days.
6. **Home card:** an orange paper plane gliding out of an open window over a sketched town (`docs/plane-art/config.json`).
7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play; the original's own hand demonstration and
"Hold to lift the nose" hint stay. 8. **Learning design:** maths sits at stops (before a throw, the end card, the paper
box), never mid-flight; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "rounds logged" column. **Class quests:** Flying Day (1 maths set on 5
of 7 days), Flying Week (5 maths sets). Migration `20261221202528_plane.sql` (copied from Doodle Drive's), function
`supabase/functions/plane/` (rules `shared/plane/server.ts`). Like Doodle Drive it is not in `pulse_plays` (no
`scored_games` rows).

Preview: `PREVIEW=plane npx vite --config vite.game-preview.config.ts`; the game alone: `public/plane/index.html` (every
maths moment says yes, saves on the device).

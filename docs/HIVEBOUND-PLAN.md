# Hivebound (id `hivebound`)

**Status (22 Dec 2026 NZ):** built and switched on for every class in one PR (#1530); art painted on JamesGaming.

James, 20 Dec 2026 NZ: "Build all five" (list 7 in `docs/handover/open-source-games.md`, game 2). Name kept: **Hivebound**.
Maths only from the pupil's ladder, added on top (no maths designed into the play).

## Where it comes from (licence)

Hivebound by zernonia, https://github.com/zernonia/hivebound (commit be10166), **MIT licence**. Nuxt, TresJS, three.js and
Pinia (all MIT); every model, sound and the music made in code. Fonts Fredoka and Patrick Hand (SIL Open Font Licence),
bundled from @fontsource instead of Google Fonts. Licence files travel in `public/hivebound/`; credited in How to play.

## How it fits together

- **Engine:** Nuxt with its own build, so not copied into `src/`. `vendor/hivebound/` holds the pinned commit, `hub.patch`
  (the hub's changes, listed in its README) and `build.sh`, which builds the game into `public/hivebound/` (committed, about
  1.6 MB, asset paths made relative). Like Doodle Drive it runs in a full-window iframe; `HiveboundGame.tsx` owns the bar
  (⌂ Hub, Goals, How to play, sound, the maths dots), the question pop-up, the guide and saving.
- **Removed from the original:** PostHog analytics (`plugins/posthog.client.ts`; `track()` now only talks to the hub), the
  service worker and web manifest (they would claim the hub's address), Google Fonts, share tags.
- **Save:** the original keeps six localStorage keys (map and journal, hive, colony, Queen, settings, last seen). In the hub
  the frame waits for the pupil's save before any store loads (`plugins/0.hub.client.ts`), writes it into those keys
  (clearing the rest, so a shared iPad never mixes two pupils' hives), and sends every write back gzipped and base64'd as
  `{ z }` (a browser without CompressionStream sends the keys as they are). The hub keeps it as `stash = { text }` (60 KB cap)
  at most every 20 s, straight away after a reward, and when the page is left.
- **Leaderboard** (`game_measures`): Island explorer (hexes uncovered), Biggest bee family, Furthest flown, Pouches flown home
  (the server's own count). The save is packed, so the frame sends the first three in plain sight with every save and the hub
  page keeps the highest of each in `stash.bests`; "start again" in the game doesn't wipe them.
- Messages (same origin only, key `hb`): frame to hub `hello`, `save {data, now, bests}`, `ask {id, what, name}`, `finish`; hub to
  frame `init {data, mute, newRequests, today}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Busy Buzz** (`buzz`) | the ⚡ Busy Buzz button on the HUD (outside) | wings 1.6x faster, gathering in half the time, for 90 s | nothing |
| **A shy bee** (`shy`) | the befriending dance's third miss | the wild bee comes back and becomes a friend | it flies off, as in the original |
| **Golden pollen** (`golden`) | picking up golden pollen (far from home) | 2 more golden pollen into the store | just the 1 found |

The question pop-up sits over the frame. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside
the 40 a day). Numbers in `shared/hivebound/config.ts`. A pouch flown home (`hive.deposit()` with something in it) is counted
by the server (`finish`, at most one every 20 s).

## Days of new play (James, 21 Dec 2026: a few weeks out of each game)

| What there is | How many | Opens | Lasts |
|---|---|---|---|
| The Queen's story requests (`utils/requests.ts` STORY) | 16 | the first (a short how-to) free, then `NEW_REQUESTS_A_DAY` (1) each NZ day | 15 school days |
| Land beyond the mist, 5 places to find, the ribbon and star keepsakes | with requests 8 to 16 | come with the story | days 8 to 15 |
| Golden Honeycomb Trophy | 1 | a pouch home on 20 days | 20 school days |

Flying, gathering, building, upgrades and befriending are never stopped. Once today's request is handed in the Queen has a
small honey wish (`restingWish`, honey only so it can always be done) titled "More story tomorrow"; after the story her own
little wishes go on for ever. The game counts requests in its save (`day {date, n}` in `hivebound:queen:v1`); the server's
`load` sends `newRequests` (1, 2 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and
`today`. In `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the Queen's story (requests, lifting the mist, the old honeycomb), the hub's achievements and the Golden
Honeycomb Trophy. 2. **Season game?** No. 3. **Play a day:** the Queen's story is paced (below); play itself never stops. 4. **Progress:** the original's Queen tracker,
journal and hive; the maths dots on the bar. 5. **Achievements:** First Delivery (1 pouch home), Busy Buzz, Bee Whisperer
(3 shy bees), Golden Finder (4), Honey Runner (50 pouches), Buzz Champion (25), Hive Scholar (25 sets), Hive Days (10
days). Trophy **Golden Honeycomb Trophy** (`hivebound-trophy`), a pouch home on 20 days. 6. **Home card:** a chubby bee over
a floating hex island with a golden hive (`docs/hivebound-art/config.json`). 7. **Guide:** 4-card welcome (Bella), Skip,
"Replay the guide" in How to play; the original's own tips stay. 8. **Learning design:** maths sits at pauses (a button, the
end of a dance, a find), never mid-flight; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "pouches flown home" column. **Class quests:** Hive Day (5 pouches home
on 5 of 7 days), Hive Week (20). Migration `20261222112544_hivebound.sql` (copied from Doodle Drive's), function
`supabase/functions/hivebound/` (rules `shared/hivebound/server.ts`). `kind: 'build'`.

Preview: `PREVIEW=hivebound npx vite --config vite.game-preview.config.ts`; the game alone: `public/hivebound/index.html`
(every maths moment says yes, saves on the device).

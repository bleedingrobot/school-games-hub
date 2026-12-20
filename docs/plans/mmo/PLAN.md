# Number Valley (maths MMO): plan

**Status (20 Dec 2026 NZ):** planning plus one prototype room. Nothing on the live site. Our own design on RPG-JS v5 (James, 19 Dec 2026: "design our own game, with rpg js").

- Resources research: https://claude.ai/artifact/4ukcD5LadLAzWE312fCZZH
- Concept: [CONCEPT.md](CONCEPT.md)
- Zones against the Year 5 ladder: [ZONES-YEAR5.md](ZONES-YEAR5.md)
- Stand-in art choice (Ninja Adventure): [ART-KIT.md](ART-KIT.md)
- Prototype: [`mmo/`](../../../mmo/README.md)

## Prototype: the Number Line Gate (Village Plaza)

Eleven stones from 0 to 1 000 000. Rua the guide holds up a puzzle ("Start at 400 000. Go back 300 000. Where do you stop?"). Pupils answer by **walking to the stone**. The gate opens only when **everyone in the room** stands on the right stone; then a new puzzle comes after 8 seconds.

| Waiting for a classmate | Everyone on 600 000: gate open |
|---|---|
| ![waiting](pictures/prototype-waiting.png) | ![open](pictures/prototype-gate-open.png) |

Checked 20 Dec 2026: runs locally on the Cloudflare set-up (Wrangler Durable Object room + Vite client), two browsers see each other move, the gate stayed shut while the second player stood off the stones and opened once they left and the first stood on the right stone. 4 tests (`cd mmo && npm test`).

## What we learned about RPG-JS v5

1. **Works well:** MMO rooms on Durable Objects, Tiled maps, shared events, server-side position checks (`onMove`), text labels above events, styled notifications with `@rpgjs/ui-css`.
2. **Players left behind after a restart:** after the Worker restarts, RPG-JS brings back saved players with nobody connected (they still show on the map). The prototype only counts players who joined since the room started (`here` set). The real build must clear these on start (or raise it upstream).
3. **Test kit:** `@rpgjs/testing` gives one player per test (a second `createClient` reuses the same session), so multi-player rules are tested as pure functions.
4. **Install:** npm needs `legacy-peer-deps` (in `mmo/.npmrc`) and the CSS imports are `@rpgjs/ui-css/index.css` etc.
5. **Pin versions:** packages ship every few weeks.

## Stages (when James says go)

1. **P1 Sign-in and saving:** `auth()` hook reading the site's pupil session; save adapter to Supabase (progress, hut, achievements). Rooms per class (`map-plaza-<class>`), teacher switch.
2. **P2 Maths from the ladder:** the server asks `shared/maths` for the pupil's skill and makes each puzzle's numbers from it (no home-made questions); answers recorded like other games (`question_log`), Help me available.
3. **P3 Plaza done properly:** preset-phrase chat, generated names, painted plaza, Bella reading Rua's lines, achievements and trophies, home-time bell.
4. **P4 Harvest Fields and Market Lane** (most Year 5 skills).
5. **P5 Teacher view, pulse, quests** (game guide go-live list) and a class trial.
6. **P6 More zones** (River Crossing, Paddock Builders, then the rest).

Hosting: own Worker next to Class Live (`cloudflare/`), deployed by "Test and publish" once it goes live. Until then `mmo/` is outside the site build, typecheck and tests.

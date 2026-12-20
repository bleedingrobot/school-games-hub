# Number Valley (maths MMO): plan

**Status (20 Dec 2026 NZ):** planning plus one prototype room. Nothing on the live site. Our own design on RPG-JS v5 (James, 19 Dec 2026: "design our own game, with rpg js").

- Resources research: https://claude.ai/artifact/4ukcD5LadLAzWE312fCZZH
- Concept: [CONCEPT.md](CONCEPT.md)
- Zones (places for fun): [ZONES.md](ZONES.md)
- **Maths rule (James, 20 Dec 2026): every question comes from the pupil's own ladder place.** The world never makes its own maths and zones aren't tied to topics.
- Stand-in art choice (Ninja Adventure): [ART-KIT.md](ART-KIT.md)
- Prototype: [`mmo/`](../../../mmo/README.md)

## Prototype: the class gate (Village Plaza)

Four gate stones stand in front of the gate. Walk into one and it asks **your own ladder question** (choices for now; the real game uses the site's question box with Help me). A right answer puts a ✓ by your name. When **everyone in the room** is ready, the gate opens for 20 seconds, then closes and everyone is asked again. Rua's sign shows "Gate: 1 of 3 ready".

| Gate stones and the class count | A ladder question at a stone |
|---|---|
| ![gate stones](pictures/prototype-gate-stones.png) | ![question](pictures/prototype-question.png) |

Checked 20 Dec 2026: runs locally on the Cloudflare set-up (Wrangler Durable Object room + Vite client) with two browsers; the sign counted both players and a stone asked a real ladder question (`shared/maths/ladder.ts` `questionForKey`). Without sign-in yet, each player gets a random ladder skill as a stand-in place. 4 tests (`cd mmo && npm test`): every ladder skill the prototype uses gives a question with its answer among the choices; the gate opens only after a right answer; the "everyone" rule.

(First version 20 Dec 2026 used a walk-to-the-number-line puzzle; replaced the same day by James's rule above.)

## What we learned about RPG-JS v5

1. **Works well:** MMO rooms on Durable Objects, Tiled maps, shared events, `onPlayerTouch` (walk into a stone to be asked, no button needed on phones), choice dialogs, text labels above events, styled notifications with `@rpgjs/ui-css`, and importing `shared/maths` straight into the Worker.
2. **Players left behind after a restart:** after the Worker restarts, RPG-JS brings back saved players with nobody connected (they still show on the map). The prototype only counts players who joined since the room started (`here` set). The real build must clear these on start (or raise it upstream).
3. **Test kit:** `@rpgjs/testing` gives one player per test (a second `createClient` reuses the same session), so multi-player rules are tested as pure functions.
4. **Install:** npm needs `legacy-peer-deps` (in `mmo/.npmrc`) and the CSS imports are `@rpgjs/ui-css/index.css` etc.
5. **Pin versions:** packages ship every few weeks.

## Single player first (James, 20 Dec 2026)

The game must play well for one pupil on their own before anything social is added: every job, zone and reward works solo, and a class gate counts only the pupils in the room right now (one pupil alone opens it with their own right answer, as the prototype already does). Multiplayer is a bonus on top, never needed to make progress.

## Stages (when James says go)

1. **P1 Sign-in and saving:** `auth()` hook reading the site's pupil session; save adapter to Supabase (progress, hut, achievements). Rooms per class (`map-plaza-<class>`), teacher switch.
2. **P2 Ladder questions properly:** the pupil's real ladder place and review (`makeRunQuestions` / focus pack on the server), the site's question box with pictures and Help me in the client, answers recorded like other games (`question_log`, `recordMathsAnswers`). Picture questions (such as the hundred frame) need the picture, so the prototype's text-only choices are a stand-in.
3. **P3 Plaza done properly, single player first:** a solo pupil can do everything; preset-phrase chat, generated names, painted plaza, Bella reading Rua's lines, achievements and trophies, home-time bell.
4. **P4 Harvest Fields and Market Lane** (easiest to draw, most jobs).
5. **P5 Teacher view, pulse, quests** (game guide go-live list) and a class trial.
6. **P6 More zones** (River Crossing, Whispering Woods, then the rest).
7. **P7 Groups (later, James is keen once single player works well):** groups of 2 to 4 within the class only (teacher sets them, or tap a classmate and they tap Yes), a shared group job bar filled by everyone's own ladder answers, a private copy of a zone for the group, preset phrases only. RPG-JS has no group feature, so the server keeps the groups.

Hosting: own Worker next to Class Live (`cloudflare/`), deployed by "Test and publish" once it goes live. Until then `mmo/` is outside the site build, typecheck and tests.

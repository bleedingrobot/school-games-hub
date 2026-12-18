# Hearthlight (Class Live activity `hearth`)

**Status: LIVE 18 Dec 2026 NZ for every teacher on Class Live (PR #1430), in What's new.** Migration `20261218185635_classlive_hearth` (check again before merging: `node scripts/migration-numbers.mjs`). Art: docs/HEARTH-ART-PLAN.md. Single-player Hearthlight on the home page comes next (James "Yeah", 18 Dec 2026).

James asked (18 Dec 2026 NZ, from the reusable games shortlist): bring in Hearthlight as a Class Live game, because it already uses phones as controllers. Keep it as close to the original as possible, put the maths where it fits the play, and take it right through to live.

Source: github.com/Hearthlight/hearthlight.github.io, MIT, © the Hearthlight authors. It is copied whole into `public/hearthlight/` with its LICENSE. `public/hearthlight/README-HUB.md` lists every change. The credit sits on the picker card and in How it works.

## The big idea: crews (James's card, 18 Dec 2026)

Hearthlight has 8 seats. A class has about 30 pupils. **Crews of 3 or 4 each share one hero** (8 crews at most, made on Start, `dealHearth`). One crewmate **steers** with Hearthlight's own pad (the original controller, full screen on their iPad or phone). The rest **answer maths to power the hero**. Steering passes to the next crewmate every **3 minutes** (`DRIVE_MS`), so everyone gets a turn.

## Where the maths fits (not a pop-up wall)

- A crewmate who isn't steering sees the **spark pad** (`HearthPad.tsx`). Each right answer is a **spark** (at most 6 held, 1 s between answers). The usual hub question box is used: Help me, Hear it, ladder questions, and the server marks every answer.
- Sparks buy **boons** for the crew's hero on the big screen:

| Boon | Sparks | In a fight | Out of a fight / festival |
|---|---|---|---|
| Heal | 1 | +40% health, or back up if knocked down | +5 stardust / +1 point |
| Shield | 2 | absorbs 40% of max health for 15 s | +5 stardust / +1 point |
| Power up | 2 | +30% damage for 45 s, faster for 8 s | +5 stardust / +1 point |
| Lantern blast | 3 | blast round the hero, back up if down, +35 special charge | +10 stardust / +2 points |
| Stardust | 1 | +5 stardust (the upgrade money) | the same |

- Limits: each pupil waits 4 s between boons; a hero takes at most 4 boons in 20 s (`BOON_STACK`, so one crew can't flatten a boss alone).
- So the steerer plays the real game, and the crew's maths decides how well the hero does. A crew that answers well keeps its hero alive in the arena and buys upgrades faster.

## How it fits together

- **Server** (`shared/classlive/hearth.ts` rules, `hearthServer.ts` steps, wired into `server.ts`): crews, sparks, boons, answers, points. Rewards: 3 points if a pupil got anything right (`rewards.ts`), extra `hearth_sparks` and `hearth_boons` feed the achievements **Lamplighter** (50 sparks) and **Hero Helper** (25 boons).
- **Cloudflare room** (`cloudflare/classlive-edge`, same `GhostRoom`): the big screen's game frame connects with `&role=host`, the steerer's pad frame with `&role=pad`. `HearthRelay` (`shared/classlive/hearthRelay.ts`) speaks Hearthlight's relay protocol: each crew is the stable pad `crew-<n>`, so the hero, its look and its saved progress stay when the steerer changes. Only the steerer's pad is let in (others are closed with 4003). The room's sync carries the crews (`hl` in `EdgeSync`). Hearthlight only runs on Cloudflare (the room refuses to open otherwise).
- **Safety**: a pad may only send the message kinds in `PAD_KINDS` (no typed chat, no names, no remote video, no host menu); its name is always the crew name; the chat and host buttons are hidden on hub pads. Hearthlight's own online relay, counters, saves and links are all left out (`config.js`).
- **Big screen** (`HearthScene.tsx`): the game frame, a crew strip (health from the game's state messages), the timer, and boon toasts. Boons go into the frame by `postMessage` (`public/hearthlight/src/hub/hub.js`, `applyBoon`). The teacher plays the host's keyboard part (Esc menu); the class's adventure is saved in that computer's browser.
- The vote on the pads picks the activity, as in the original: The Adventure, The Starfall Festival, gloom waves, brawl, king of the ring.
- Music and sound come from Hearthlight itself (the hub's music is off while it runs). Bella reads the hub's lines (`hearthLines.ts`).

## Tested

- `shared/classlive/hearth.test.ts`: server (crews of 3-4, sparks, boons, cool-down, stack limit, rewards) and relay (one steerer, swap, refused pads, only safe messages). Database: `supabase/tests/database/classlive_hearth.test.sql`.
- End to end on 18 Dec 2026 with the real Worker (`wrangler dev`) and real Hearthlight pages in Chromium: lobby, crews join under their names, a non-steerer's pad is refused, Start, vote, gloom waves, steering moves the hero, all five boons land (heal 122 → 150 health), the steerer swaps and the new steerer's iPad goes straight to the controls with the same hero. The hub screens checked in the Class Live preview at iPad and phone sizes.

## Later

- Single-player Hearthlight on the home page (next; server saves, maths at chests, upgrades and locked doors, quests).

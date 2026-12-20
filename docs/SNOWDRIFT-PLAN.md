# Snowdrift Valley (id `snowdrift`)

**Status (21 Dec 2026 NZ):** built and switched on for pupils (see the git log for the PR). Paintings owed
(docs/SNOWDRIFT-ART-PLAN.md).

James, 20 Dec 2026 NZ: "Build all five" (list 7 of `docs/handover/open-source-games.md`, game 5), maths only from the ladder
on top. Name kept: **Snowdrift Valley**. Side-menu type `build` (cozy wander, like Cozy Island).

## Where it comes from (licence)

Test Penguin Game, "Snowdrift Valley" by zaydm2, https://github.com/zaydm2/test-penguin-game, **MIT licence** (kept in
`public/snowdrift/LICENSE.txt`, credited in How to play). Every model, texture, sound and the music are made in code.
Three.js r170 (MIT) is bundled in `public/snowdrift/vendor/` (the minified build plus the few addons it imports) instead of
loading from jsDelivr; Fredoka and Nunito (SIL OFL, from Fontsource) are bundled in `public/snowdrift/fonts/` instead of
Google Fonts. The page makes no network calls.

## How it fits together

- **Valley:** the original's ES modules in `public/snowdrift/js/`, started by `boot.js` once `hub.js` has the save, served as
  `public/snowdrift/index.html` in a full-window iframe like Cranky Coop. `SnowdriftGame.tsx` owns the bar (⌂ Hub, Goals, How
  to play, sound, full screen, maths dots), the question pop-up, the guide and saving.
- **Changed from the original:** the chat box and typed penguin names are gone (the player is "You"; emotes stay, they are
  preset); touch controls added (`js/hubmaths.js`: a stick, Jump, Slide, Roll, Action and a Stop button while fishing,
  brewing or in photo mode; the action prompt can be tapped; fishing hints say Tap/Stop on touch screens); the in-game music
  button hides inside the hub (the hub's sound switch mutes the master volume); graphics start on Medium.
- **Save:** `snowdrift-save` (the original's whole save as JSON: coins, gifts, catches, outfits, quests, settings) in
  `HUB.data`, sent by the hub at start (`init`); each change goes back (`save`), and the hub sends it to the server as
  `stash = { text }` at most every 20 s, at once after a gift, a purchase or a maths reward. Messages (same origin only, key
  `sd`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`; hub to frame `init {data, mute, config}`,
  `answer {id, ok}`, `mute {on}`.
- **Testing hooks:** `window.penguinGame` (the original's: `tp`, `advance`, `G`; plus `gifts`) lets a Playwright script jump
  to a gift, land a fish (`G.fishing.S.prog = 2`) or buy at the Outfitter (`G.Shop.buy`).

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Gift bonus** (`gift`) | a moment after finding one of the 15 hidden gifts | +`GIFT_BONUS` (25) coins | just the gift's own 25 |
| **Double coins** (`fish`) | the "✖2 Double coins" button on a catch card | the catch's coins again | the normal coins |
| **Lucky snowflake** (`flake`) | a sparkly ❄️ button, first after 30 s of play, then `FLAKE_EVERY_S` (90 s) after each use | +`FLAKE_COINS` (20) coins | nothing; it comes back later |
| **Outfitter deal** (`shop`) | buying anything with a coin price at the Outfitter | half price | full price, if they have enough |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/snowdrift/config.ts`; the server is Cranky Coop's, copied (`shared/snowdrift/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** find all 15 gifts, fill the Stamp Book (16 fish), gold on the Peaks, the four quests, the whole wardrobe;
the hub's achievements and the Snowflake Trophy. 2. **Season game?** No. 3. **Play a day:** no limit (maths is optional).
4. **Progress:** coins, gifts, Stamp Book and Quests in the Field Guide; maths dots on the bar. 5. **Achievements:** First
Waddle, Gift Bonus, Lucky Snowflakes (5), Double Catch (10), Bargain Hunter (5), Gift Finder (10), Valley Champion (25 sets),
Cozy Days (10 days). Trophy **Snowflake Trophy** (`snowdrift-trophy`), sets on 20 days. 6. **Home card:** a penguin
belly-sliding into the Christmas town (`docs/snowdrift-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay
the guide" in How to play; the original's quest tracker, gift hints and villager tips. 8. **Learning design:** maths sits at
natural stops (a gift found, a catch card, the shop counter, a button the pupil chooses), never mid-slide; Help me and Hear it
come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Snow Day (1 set on 5 of 7 days),
Snow Week (5 sets). Migration `20261221053040_snowdrift.sql` (copied from Cranky Coop's), function
`supabase/functions/snowdrift/`.

Preview: `PREVIEW=snowdrift npx vite --config vite.game-preview.config.ts`.

# Potion Shop: moonstone decorations and shop fronts (plan)

**Status (1 Dec 2026): D.1 and D.2 live; D.3 and D.4 built (section 8). Spots are shared by every shop front, so in fronts without a mantel (lighthouse, observatory) the mantel things float a little. James answered section 9 on 1 Dec: looks only, fixed spots, dearer prices (doubled), his list for now.** This is the last missing piece of stage H.5 in
[POTION-PLAN.md](POTION-PLAN.md). Read that plan and [game-guide/README.md](game-guide/README.md) before building.

## The short version

- Pupils **spend moonstones on decorations** for their wizard's workshop (the Room A painting): a snoozing baby dragon by
  the fire, star lanterns on the beams, fireflies, a golden cauldron and more. 16 of them, each with its own place in the room.
- **Spending never slows the shop.** The speed bonus comes from **moonstones earned**, every moonstone a pupil has ever got,
  not from the moonstones they have left to spend (James, 1 Dec 2026: "moonstones earned speed up the shop, not currently
  owned moonstones"). Buying a decoration takes moonstones off the "to spend" number only.
- Decorations are **looks only**: no extra coins, no power. They are kept for good and come along into every new shop.
- Pupils can also **buy new shop fronts**: whole new paintings for the shop, from the starting wizard's workshop up to a
  star observatory floating in space, each more impressive than the last (James, 1 Dec 2026). Section 3.
- Nothing to buy until the first new shop, so the first one now also means "you can decorate".

## 1. Earned and to spend

Today `shop.stones` is the number of moonstones in all, and it already only ever goes up. It stays exactly as it is and means
**moonstones earned**:

- Speed: `stoneBoost(stones)` = `1 + 0.1 × stones`, unchanged.
- New shop: `stonesFor(allTime)` minus `stones`, unchanged.
- Most moonstones board (`potion_stones_board`): ranks by `stones`, so it stays a board of moonstones earned. Spending
  can't drop anyone down it.

New fields on the shop:

| Field | Meaning |
|---|---|
| `spent` | Moonstones spent on decorations, in all. Only goes up. |
| `decor` | Ids of the decorations owned, in the order bought. |
| `hidden` | Ids the pupil has chosen to hide (still owned, can be shown again). |
| `fronts` | Ids of the shop fronts owned (the workshop is always owned and isn't stored). |
| `front` | The shop front showing now (`workshop` when missing). |

- **Moonstones to spend** = `stones − spent`. Never below 0.
- Old saves have no `spent`, `decor`, `hidden`, `fronts` or `front`: read them as 0 and empty lists (the same way `parseShop` fills other
  missing fields), so no data change is needed in `potion_shops`.
- A new shop keeps `stones`, `spent`, `decor`, `hidden`, `fronts` and `front` (it already keeps `stones`).

**On screen** the moonstone panel shows both numbers, so the rule is clear:
"**81 moonstones earned**: everything 810% faster · **26 to spend** on decorations". The Decorate panel repeats it in
Pip's words: "Spending moonstones never slows your shop. Your speed comes from every moonstone you've earned."

## 2. The decorations

Prices go up so the first new shop (at least 10 moonstones) buys the first one, and something new is always a few shops away.
Prices are doubled from the first draft (James, 1 Dec: dearer), so the full set is a whole-year goal.
Simulator (`node scripts/potion-sim.mjs`, 35 sessions in a term), moonstones earned by the end of term:

| Pupil | Earned in a term | Decorations they could own (cheapest first) |
|---|---|---|
| Typical: 4 a minute, 80% right | about 1,600 | 11 of 16 |
| 2 a minute, 60% right | about 370 | 7 of 16 |
| Keen | several thousand | most or all |

All 16 together cost 5,340 moonstones, so a typical pupil finishes the set during the year (moonstones about double with each new shop).

| # | Id | Decoration | Costs | Where in the room | Moves? |
|---|---|---|---|---|---|
| 1 | `cushion` | Pip's cushion: a fat purple cushion; Pip naps on it between tips | 10 | floor by the hearth, left | Pip breathes |
| 2 | `lanterns` | Star lanterns strung along the beams | 20 | top, across the beams | gentle glow |
| 3 | `rug` | Moon-and-stars rug | 30 | middle of the floor, in front | no |
| 4 | `jelly` | Glowing jellyfish jar | 40 | top of the left cabinet | slow pulse |
| 5 | `owl` | Sleepy owl on a perch | 60 | left wall, above the door | blinks |
| 6 | `chandelier` | Crystal chandelier | 80 | top middle, in front of the chimney | sparkle |
| 7 | `clock` | Moon clock with turning moons | 100 | middle of the mantelpiece | moons turn |
| 8 | `fountain` | Little potion fountain | 150 | floor, right of the hearth | bubbles |
| 9 | `fireflies` | Fireflies (whole room) | 200 | drifting over the floor | drift |
| 10 | `starmap` | Star map on the wall | 250 | chimney wall, right | twinkle |
| 11 | `dragon` | Snoozing baby dragon | 300 | on the hearth stones | snores smoke |
| 12 | `broom` | Enchanted broom | 400 | floor, sweeping slowly | sweeps |
| 13 | `books` | Floating spell books | 500 | above the right shelves | bob |
| 14 | `rainbowfire` | Rainbow fire (the fireplace burns in colours) | 700 | the fireplace | colours shift |
| 15 | `nightsky` | Night-sky ceiling | 1000 | the ceiling, behind the beams | twinkle |
| 16 | `goldcauldron` | Golden cauldron (the big bubble cauldron turns gold) | 1500 | the big cauldron | gold bubbles |

- **Fixed places, no dragging.** Each decoration has one spot, like the makers' `SPOTS`: wide `x/y/h` and upright
  `px/py/ph`. The spots above avoid the makers' spots in `PotionGame.tsx` and the makers list that covers the right
  quarter of a wide screen. The exact numbers are set once the paintings exist.
- **Upright screens** show only the middle of the painting, so decorations whose spot falls outside it are left off there
  (the Decorate panel still shows them as owned).
- Numbers 14 to 16 change something already in the room (fire, ceiling, cauldron) instead of adding a cut-out.
- **Motion** is CSS only (glow, bob, blink, drift), and stops under reduced motion.
- **No selling back.** A pupil can hide and show any decoration they own, free.

## 3. Shop fronts

A shop front is the whole painting the game is played in (today `art/paint/back/workshop.webp`, "Room A"). Pupils buy new
ones with moonstones and choose which one shows. Each is grander than the last, so the dearest ones are something to aim for
across a whole year.

| # | Id | Shop front | Costs | The idea |
|---|---|---|---|---|
| 1 | `workshop` | Wizard's workshop | free | today's room: wooden floor, stone fireplace, two potion shelves |
| 2 | `cottage` | Mushroom cottage | 120 | a cosy shop inside a giant toadstool in the forest, round windows, glowing mushrooms |
| 3 | `lighthouse` | Lighthouse shop | 300 | a round room at the top of a seaside lighthouse, the lamp turning, waves through the windows |
| 4 | `lodge` | Snowy mountain lodge | 600 | a log lodge high in the mountains, snow falling outside, a roaring fire |
| 5 | `bazaar` | Crystal bazaar | 1000 | a desert market hall of glowing crystals and silk awnings, sunset through arches |
| 6 | `reef` | Bubble reef shop | 1600 | a glass dome on the sea floor, fish and whales swimming past, coral shelves |
| 7 | `castle` | Cloud castle | 2,400 | a grand hall in a castle on the clouds, golden pillars, a rainbow through tall windows |
| 8 | `observatory` | Star observatory | 4,000 | a crystal-domed shop floating in space, planets and a galaxy wheeling overhead |

- **Progressively more impressive:** each step adds size, light and magic: snug and wooden (1, 2), then big views (3, 4),
  then glowing and rare places (5, 6), then grand (7, 8). The two dearest get extra motion (clouds drifting, stars wheeling),
  done with CSS layers like the decorations.
- **Prices** sit alongside the decorations: 10,020 for all 7 to buy (doubled, James 1 Dec). A typical pupil (about 1,600
  earned in their first term, more each term after because moonstones double with each new shop) can have the cottage and
  some decorations in term 1, and the observatory is a whole-year goal. A keen pupil gets there in about two terms.
- **One layout for every front.** Every painting keeps the workshop's layout: the floor where the makers stand, a back wall
  with a hearth or centre-piece in the middle, shelves or alcoves left and right, a ceiling at the top. Then the makers'
  `SPOTS` and the decoration spots work in every front without a new table for each. Paint them with img2img or a depth
  ControlNet from `workshop.webp` so the floor and walls line up, at 1536x864 (16:9) with an 800 px copy, like today.
  Where a front has no fireplace (reef, observatory), the hearth spot becomes its centre-piece (a giant clam, a star globe)
  and the rainbow fire decoration recolours that instead.
- **Choosing:** a **Shop fronts** tab in the Decorate panel: a card for each front with a small picture, its price and
  "Buy" / "Need 140 more" / "Use this one" / "Showing". Tapping a card previews it behind the panel.
- **Moving in:** buying a front plays a short "moving in" moment: the old room fades to the new one while the makers and
  decorations hop into their places, and a toast: "Welcome to your Lighthouse shop!"
- **Leaderboards** stay as they are.

## 4. Screens

- **Decorate button** beside the moonstones (top-left panel on wide screens, the moonstone badge on phones), only once
  `stones > 0`. It shows a dot when there's something the pupil can afford and doesn't own.
- **Decorate panel**: a grid of 16 painted cards. Each card shows its picture, name and price, then one of:
  "Buy (50 moonstones)" · "Need 24 more" (greyed, says why, like the Isles upgrade button) · "Owned: Hide / Show".
  The top line shows earned and to spend (section 1). Tapping a card previews the decoration in the room behind the panel.
- **Buying**: a short sparkle where the decoration appears in the room, and a toast "The baby dragon has moved in!".
  No question needed (moonstones were already earned by answering).
- **How to play** gets a paragraph: what moonstones do, that spending never slows the shop, and that decorations stay for good.
- **Pip's tip**, once, after the first new shop: "You've got moonstones to spend! Tap Decorate to make the shop your own."
  Voiced by Bella like Pip's other lines (`public/voice/potion/`, `voiceLines.ts`).

## 5. Server and saving

- New action `{ decor: id }` in `ShopAction` (`shared/potion/engine.ts`) and `parseActions`. `applyAction` refuses an
  unknown id, one already owned, or one the pupil can't afford with `stones − spent`; otherwise it adds the price to `spent`
  and the id to `decor`. It goes in the same `act` request as other buys, so no new request type and no extra cost.
- New action `{ hide: id, on: boolean }` for Hide / Show, refused for an id not owned.
- New actions `{ front: id }` to buy a shop front (same checks as a decoration) and `{ show: id }` to choose an owned one.
- The decoration and shop front lists (`DECOR` and `FRONTS`: id, name, price) lives in `shared/potion/config.ts`, read by the server, the screen and the
  tests.
- No new table and no new server function. A migration is only needed for the achievement below.

## 6. Achievements, points, teacher

| Name | For (pupil words) | Measure | Number | Who gets it | Kept at New Season |
|---|---|---|---|---|---|
| Home sweet shop | Put 5 decorations in your shop | `potion_decor` | 5 | many, weeks 3 to 5 | yes |
| Grand workshop | Own every decoration | `potion_decor` | 16 | few, second term | yes |
| On the move | Buy your first new shop front | `potion_fronts` | 1 | many, weeks 3 to 6 | yes |
| Shop among the stars | Buy every shop front | `potion_fronts` | 7 | few, later in the year | yes |

- Measures `potion_decor` = decorations owned and `potion_fronts` = shop fronts bought (the free workshop doesn't count), added to `countsOf` in `shared/potion/server.ts` and to the
  migration's measures the same way as `potion_kinds` and `potion_shops`.
- **No hub points** for decorations or shop fronts: moonstones already earned points when the new shop opened.
- Teacher: nothing new. (Decorations and shop fronts are looks only, so they say nothing about the maths.)

## 7. Art

- 13 cut-outs (numbers 1 to 13) painted on JamesGaming with ComfyUI, in the same style and light as the makers, cut out
  with rembg, as in [POTION-ART-PLAN.md](POTION-ART-PLAN.md). 3 room changes (rainbow fire, night-sky ceiling, golden
  cauldron) done as painted overlays cut to the workshop painting, or with CSS colour shifts where that looks right.
- One small card picture per decoration for the Decorate panel (the cut-out on a soft background).
- 7 new shop front paintings (section 3), each 1536x864 plus an 800 px copy, plus a small card picture each. Painted from
  `workshop.webp` so the layout lines up; check every maker spot on each before it goes in. Prompts go in POTION-ART-PLAN.md.
- Drawn SVG stand-ins first, as with the makers, so the rules and screens can ship before the paintings.

## 8. Stages

| Stage | What | Live? |
|---|---|---|
| D.1 | `spent`, `decor`, `hidden`, `DECOR` config, `decor` and `hide` actions, server checks, rules tests | LIVE 1 Dec (PR #1090) |
| D.2 | Decorate button and panel, earned / to spend wording, decorations in the room (with the paintings, cut out), How to play | LIVE 1 Dec (PR #1092) |
| D.3 | Paintings and spots, motion, Pip's tip and Bella clip, achievements migration, What's new line | built 1 Dec |
| D.4 | Shop fronts: `fronts`/`front`, `front` and `show` actions, Shop fronts tab, moving-in moment, 7 paintings, 2 achievements | built 1 Dec |

## 9. James's answers (1 Dec 2026)

1. **Looks only.** No perks: decorations and shop fronts never change speed or coins.
2. **Fixed spots.** No dragging.
3. **Dearer.** Every price doubled from the first draft: decorations 10 to 1,500 (5,340 for all 16), shop fronts 120 to
   4,000 (10,020 for all 7).
4. **His list for now.** Build the 16 decorations and 8 shop fronts above; pupils' ideas can come later.

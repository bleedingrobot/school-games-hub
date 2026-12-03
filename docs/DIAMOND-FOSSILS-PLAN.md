# Diamond Drop: Fossil Dig (expansion plan)

*Asked for by James on 4 Dec 2026 (NZ). He picked "Fossil Dig" from a list of 10 expansion ideas: "dig up dinosaur bones and fill a Fossil Museum; each bone is a fraction of a skeleton". It's the third part of Diamond Drop, after the Levels and [Monster Dig](DIAMOND-MONSTERS-PLAN.md). Built on [DIAMOND-PLAN.md](DIAMOND-PLAN.md) and [DIAMOND-RULES.md](DIAMOND-RULES.md).*

**Status: being built from 4 Dec 2026 (James: "You can start fossil dig").** Rules as built: [DIAMOND-RULES.md](DIAMOND-RULES.md#the-fossil-dig-levels-21-to-30). Changes from this plan while building: duplicates pay full coins (the replay can't know what a pupil already has); the Golden Ammonite is a Museum showpiece and an achievement (no gold frame); Fit the bone results are not added to the maths records or the Progress tab. *(rec)* marks a recommended choice James hasn't confirmed yet. Next free migration number when written: check with `node scripts/migration-numbers.mjs`.

## The short version

- Passing **cavern 20 (The Monster Heart)** at any time, kept for good, opens a third tab on the depth gauge: **Fossil Dig**. It has 10 fossil beds, levels 21 to 30. (James chose this unlock, 4 Dec 2026.)
- It's the same claw and the same button. **Fossil bones** are buried like gems. Grab one and it may **crack**, which is a Hold on! question from the pupil's own maths focus, the same as gems and monsters. Right means the bone comes up. Wrong means it drops deeper.
- **Every bone is a fraction of a skeleton.** The Moa has 2 bones (halves), the T. rex has 8 (eighths), and Brachiosaurus has 10 (tenths). The **Fossil Museum** shows each skeleton filling up: "3/8 of the T. rex". A skeleton is finished when its fractions make **one whole**.
- **Fraction maths in the Museum** (James chose to keep these, 4 Dec 2026): the first time a new bone goes on a skeleton, a short **Fit the bone** question about that skeleton comes up, for example "You had 2/6 of the Mosasaur. This bone is 1/6. How much now?" It only happens once per bone kind, so it's about 70 questions over the whole expansion, and they never use time on the clock.
- New painting: 12 skeletons (each painted once, then cut into its bones by the code), 10 fossil-bed backgrounds, the Museum hall, and a trophy. The bones in the ground use 4 generic painted bone and fossil sprites.

## The skeletons (fractions from halves to twelfths)

| # | Skeleton | Bones (fraction) | Found in beds | Rarity |
|---|---|---|---|---|
| 1 | Moa (NZ) | 2 (halves) | 21+ | common |
| 2 | Haast's eagle (NZ) | 3 (thirds) | 21+ | common |
| 3 | Giant penguin, Kumimanu (NZ) | 4 (quarters) | 22+ | common |
| 4 | Triceratops | 4 (quarters) | 23+ | common |
| 5 | Stegosaurus | 5 (fifths) | 24+ | uncommon |
| 6 | Sabre-tooth cat | 5 (fifths) | 25+ | uncommon |
| 7 | Mosasaur, Taniwhasaurus (NZ) | 6 (sixths) | 25+ | uncommon |
| 8 | Plesiosaur | 6 (sixths) | 26+ | uncommon |
| 9 | Woolly mammoth | 8 (eighths) | 27+ | rare |
| 10 | T. rex | 8 (eighths) | 28+ | rare |
| 11 | Brachiosaurus | 10 (tenths) | 29+ | rare |
| 12 | Megalodon | 12 (twelfths) | 30 only | super rare |

That makes 73 bones in all. A **Golden Ammonite** (1 in 80 per fossil spot) is the shiny: it gives a gold frame on any skeleton the pupil picks.

**Duplicate bones** pay coins and fill a **Bone Box**. Trading 2 copies of the same bone for a random bone the pupil doesn't have yet *(rec)* stops the last missing bone of a 12-bone skeleton from taking forever.

## Fraction maths (the new learning)

- **Hold on!** doesn't change: it's the pupil's own maths focus, with the same cap of 6 a go (8 in bed 30), shared with gems.
- **Fit the bone** (in the Museum, the first time each bone is placed; kept, James 4 Dec 2026). The questions come from the pupil's year:
  - Years 3-4: "How many sixths of the Mosasaur do you have now?" (counting unit fractions, with a picture).
  - Years 5-6: "2/6 + 1/6 = ?", and when it applies, "4/8 of the T. rex is the same as what fraction?" (equivalence: 1/2).
  - Years 7-8: compare across skeletons, for example "Which is more: 3/5 of the Stegosaurus or 4/6 of the Plesiosaur?"
  - A right answer adds a ⭐ to the bone's label. A wrong answer still places the bone, and Help me shows the fraction bar. Nobody ever loses a bone because of maths.
- **Museum labels** always show the fraction and its simplest form when they're different ("4/8 = 1/2 of the T. rex").
- Questions are made and marked on the server, the same as Hold on! (way A).

## The fossil beds

| Level | Bed | Time | Goal (simulator to tune) |
|---|---|---|---|
| 21 | Moa Swamp | 70 s | dig up 3 bones |
| 22 | Penguin Cliffs | 70 s | 4 bones |
| 23 | Tar Pits | 75 s | 4 bones |
| 24 | Amber Forest | 75 s | 5 bones |
| 25 | Sea Reptile Reef | 80 s | 5 bones, 1 uncommon |
| 26 | Ice Age Cave | 80 s | 5 bones, 2 different skeletons |
| 27 | Mammoth Steppe | 80 s | 6 bones |
| 28 | Dino Valley | 85 s | 6 bones, 1 rare |
| 29 | Volcanic Ash Layer | 85 s | 7 bones |
| 30 | The Bone Heart | 90 s | bring up the Megalodon jaw (sits deep, like the Heart Diamond) |

- Gems still pay coins, and there are rocks, sacks and crabs. Bones pay coins by rarity (5, 10, 20, 40), and a duplicate pays half.
- Stars: 1 for passing, 2 for passing with 15 s left, 3 for also getting every skeleton's bone that's buried in the bed.
- One new bed a day, with its own date apart from the levels and caverns. Tries are unlimited and replays can happen any time. The anti-reroll rule (PRs #887, #1121) applies: the field stays the same until a go passes or catches a rare.
- **New Season** sends the beds back to bed 21. The way in and the Museum are kept for good.

Next add-on, planned 4 Dec 2026: [the Rare Bone Book](DIAMOND-BONE-BOOK-PLAN.md), 24 rare single finds to collect alongside the skeletons.

## Shop (boosts, beds only) *(rec)*

| Boost | What it does | Price |
|---|---|---|
| Fossil Brush | the first crack each go comes up anyway | 25 + 5 × bed |
| Dig Map | shows which skeletons' bones are buried this go | 20 + 5 × bed |

A bone can never be bought outright.

## Rewards *(rec)*

- Achievements: First Fossil, Half a Dino (any skeleton at 1/2), Whole Skeleton, Five Skeletons, Golden Ammonite, Megalodon, Full Museum (all 12).
- **Fossil Museum trophy**: bronze for 3 skeletons, silver for 8, gold for 12.
- Fossil claw looks earned at 3, 6 and 9 skeletons: Raptor Claw head, Vertebra rope, Amber trail.
- A picture for a full Museum.

## Server and data

- Same `diamond` function and replay. Levels 21 to 30 are accepted, and `canStart` checks the way in (`caves` best is 20 ever, kept in `lifetime`).
- Save: `beds` (this season: deepest, date, stars), `lifetime.fossils` (bone id → count, first date, ⭐ fit right), `lifetime.ammonites`, `boneBox`.
- Fossils spawn from their own random stream (`STREAM.fossil`), so the gem and monster parts of the fields don't change.
- Migration: the measures in `diamond_counts`, 7 achievements (each with `how` and `tier`), the trophy and the picture. Watch the `diamond_levels` level check: it must allow 21-30 (Monster Dig hit this, PR #833). Remember to update the row count in `progress_access.test.sql`.
- Teacher: no new switch, because it follows Diamond Drop's switch and the unlimited switch covers beds. The Fit-the-bone results show in the Progress tab under the fractions skill *(rec)*.

## Art

- Paint 12 full skeletons side-on on a plain background. The code cuts each one into its N bones (as vertical slices or mask regions set in config), so the bones fill in left to right. One painting per skeleton is enough.
- Paint 4 in-ground sprites (small bone, big bone, skull, ammonite), 10 bed backgrounds (they use the full-screen mirrored background from PR #1158), the Museum hall, and the trophy.
- Follow the prompt lesson in Monster Dig: say what IS in the picture, never what to leave out.

## Stages

1. Rules and simulator: `fossils.ts`, fossils in the field, cracks, Brush, Dig Map, Bone Box swap, tests.
2. Screens: the Fossil Dig tab and gate, beds, bones drawn, crack pop-up, the Museum with fraction bars and labels.
3. Fit the bone: fraction question maker by year (server), Help me fraction bar, Progress tab link.
4. Server and migration: function, achievements, trophy, DB test.
5. Hub fit: Shop, earned claw looks, How to play, What's new, Nugget lines.
6. Art: painted on the gaming PC straight away (Remote Control), then go live.

## Open questions for James

1. ~~Unlock~~ Decided 4 Dec 2026: pass cavern 20.
2. ~~Fit-the-bone questions~~ Decided 4 Dec 2026: keep them, once per new bone.
3. ~~Bone Box swap~~ Built as recommended: 2 spare copies for a missing bone of a skeleton already started.

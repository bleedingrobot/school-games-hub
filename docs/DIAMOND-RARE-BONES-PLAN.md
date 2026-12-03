# Diamond Drop: the Rare Bone Book (plan)

*Asked for by James on 4 Dec 2026 (NZ): "Plan a book of rare bones to be collected". It's an add-on to the [Fossil Dig](DIAMOND-FOSSILS-PLAN.md) (beds 21-30), built the same way as the rare gems (`RARE_GEMS` in `shared/diamond/config.ts`, the Gem Book's rare pages).*

**Status: plan only, nothing built.** *(rec)* marks a recommended choice.

## The short version

- In the fossil beds, a go sometimes buries one **rare find**. It isn't a skeleton bone. It's a one-off specimen like a Moa Egg or a Raptor Claw. A go has at most one, or none, and about 1 go in 4 has one (the same rate as rare gems). Each find has its own real chance, shown on its page.
- It's buried deep and clear of everything else, and it cracks like a rare bone, asking a Hold on! ladder question. Wrong means it drops deeper and can be dug again.
- The **Rare Bone Book** is a fourth tab in the Books, with one page per find. Each page has its picture, a fun fact, how many have been found, the first date, and its chance. It's kept for good and never cleared by New Season.
- **Maths on every page** *(rec)*: the chance is shown three ways, for example "8% = 8/100 ≈ 1 in 12 goes". The page also says how many bed goes the pupil has dug and how many finds they'd expect by now ("You've dug 30 goes: about 2 or 3 Moa Eggs would be normal"). It's percentages and fractions in a form that means something to them. No extra questions.
- The anti-reroll rule (PRs #887, #1121) covers it: the field only changes after a pass or after catching the go's rare find, so pressing Leave can't fish for one.

## The finds (8)

| # | Find | Tier | Chance a go | 1 in about | Coins | Cracks | Fun fact |
|---|---|---|---|---|---|---|---|
| 1 | Moa Egg | uncommon | 8% | 12 | 20 | 30% | A moa egg was as big as a rugby ball. |
| 2 | Dino Footprint | uncommon | 6% | 17 | 25 | 30% | A footprint in stone, from a dinosaur walking in mud. |
| 3 | Trilobite | rare | 4% | 25 | 35 | 35% | A sea bug older than the dinosaurs, with 3 parts to its body. |
| 4 | Amber Mosquito | rare | 3% | 33 | 50 | 35% | A tiny insect stuck in tree sap for millions of years. |
| 5 | Raptor Claw | epic | 2% | 50 | 75 | 40% | A curved killing claw, as long as your finger. |
| 6 | Pterosaur Skull | epic | 1.5% | 67 | 120 | 40% | From a flying reptile with a head bigger than its body. |
| 7 | Crystal Fern | epic | 1% | 100 | 150 | 45% | A fern leaf turned to sparkling crystal. |
| 8 | Lily White Bone | legendary | 0.5% | 200 | 250 | 45% | A bone so pure white it glows in the dark of the dig. Only the luckiest diggers ever see one. |

That adds up to 26% of goes having a find, so about 1 in 4. The legendary one is rarer than the Fablet Rose (1%), on purpose: it's the big chase for pupils who've finished the beds. *(rec)*

**Where they turn up** *(rec)*: finds 1-4 in any bed. Finds 5-7 only from bed 5 (Sea Reptile Reef) down. The Lily White Bone only in beds 8-10. The chances above are for the deepest beds. Shallower beds roll the same numbers, but a find that can't appear there means no find that go, so the shallow beds have fewer.

## Rules (for `shared/diamond/fossils.ts` and `config.ts`)

- `RARE_FINDS` (id, name, tier, chance, value, crack, r, minY, from, about), `rareFindFor(seed, level)`: one roll from its own stream (`STREAM.rareFind`, new), so the rest of the field is exactly as before.
- The find is buried by `addRareFind` after the fossils, deep (minY 480-560 by tier), clear of other things.
- Engine: a new thing kind `'find'` (or `fossil.find`). It cracks with its own chance (the Fossil Brush and Lucky Charm work on it too) and banks coins. It counts towards a bed's "dig up N fossils" goal and the third star *(rec)*.
- `newFieldAfter`: also true when the go caught its rare find.
- Save: `lifetime.finds: { [id]: { count, first } }`, kept through New Season.

## The book

- A new **Rare Bone Book** tab beside the Gem Book, Monster Book and Fossil Museum. It shows once the Fossil Dig is open.
- Unfound pages show a dark outline, the tier, the chance in all three forms, and "Found from bed N".
- Found pages show the painted picture, the count, the first date, and the "you'd expect about …" line.
- A big celebration when a find comes up, like the rare gem and rare monster fanfare. Epic and legendary finds get the full show.

## Rewards *(rec)*

- Achievements: Lucky Dig (first find), Rare Bone Hunter (4 kinds), Full Rare Bone Book (all 8), Lily White Finder (the legendary).
- The **Rare Bone Book trophy**: bronze for 3 kinds, silver for 6, gold for 8.
- A picture for the Lily White Bone.
- Migration: 4 achievements (each with `how` and `tier`), the trophy, the picture, and new `diamond_counts` measures. Update the counts in `diamond.test.sql` and `progress_access.test.sql`.

## Art

- 8 painted finds as cut-outs (the same style as the fossil sprites), the trophy in 3 metals, and the Lily White Bone picture. They're painted on the gaming PC straight away (Remote Control). Describe only what IS in each picture.

## Stages

1. Rules and simulator: finds in the field, cracks, chances test, anti-reroll.
2. Screens: drawing in the ground, the fanfare, the Rare Bone Book tab, level end lines, preview tool.
3. Server and migration: achievements, trophy, picture, DB tests.
4. Hub fit: How to play, What's new, rule sheet.
5. Art, then go live.

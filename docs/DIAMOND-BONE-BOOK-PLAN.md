# Diamond Drop: the Rare Bone Book (Fossil Dig add-on plan)

*Asked for by James on 4 Dec 2026 (NZ): "Plan a book of rare bones to be collected". It adds to the [Fossil Dig](DIAMOND-FOSSILS-PLAN.md) (beds 21 to 30) and uses the same claw, cracks and Museum. Built on [DIAMOND-RULES.md](DIAMOND-RULES.md#the-fossil-dig-levels-21-to-30).*

**Status: plan only, nothing built.** Build it after the Fossil Dig is live. *(rec)* marks a recommended choice James hasn't confirmed yet.

## The short version

- The Museum skeletons are made of everyday bones. The **Rare Bone Book** is a second collection of **24 special finds**, things like a dinosaur egg, a raptor claw, a mosquito in amber, a T. rex tooth and fossil poo. Each one is a single treasure with its own painting and a page in the book. The rarest of all is the **Lily White Bone** (James, 4 Dec 2026).
- Rare finds are buried in the beds with the skeleton bones. They sit **deeper** and **glint** now and then, so pupils learn to look for them. Grabbing one gives the usual **Hold on!** crack question from the pupil's ladder (nothing new for the server to mark). Right brings it up and opens its page with a big reveal.
- Every page has the painting, the find's **name**, its **rarity**, the **bed** it comes from, the date it was first found, how many copies the pupil has, and a **one-line true fact** that is read aloud ("Some T. rex teeth were as long as a banana").
- The book is **kept for good** (New Season doesn't touch it), the same as the Museum and the Monster Book.
- A **Bone Book trophy**, achievements and a gold **Bone Hunter** title (like Gem Lord) reward filling it.

## Where the book lives *(rec)*

- Inside the **Fossil Museum**: a book on a stand in the corner of the hall, with its own tab button "Rare Bone Book (7/24)". Pupils who haven't reached the Fossil Dig never see it.
- Pages are in rarity order, 6 to a spread. A page not yet found shows a dark outline, the rarity and the bed name ("Found in: Tar Pits"), so pupils know where to hunt. **Legendary pages stay hidden** ("???") until found. The Lily White Bone page is the last page of the book, shown only as a faint white glow until it's found.

## The 24 finds

Each bed has **2 or 3 home finds** that are 3 times as likely there, and any find can turn up in any bed from its first bed on.

| Rarity | Find | Home bed | Fact (draft, to check) |
|---|---|---|---|
| Rare | Trilobite | 25 Sea Reptile Reef | Trilobites lived in the sea before the dinosaurs, for nearly 300 million years. |
| Rare | Fossil fern | 24 Amber Forest | Ferns were around before the dinosaurs and still grow in NZ bush today. |
| Rare | Dinosaur footprint | 28 Dino Valley | Footprints tell us how fast a dinosaur walked. |
| Rare | Fossil poo (coprolite) | 23 Tar Pits | Fossil poo shows scientists what an animal ate. |
| Rare | Belemnite | 22 Penguin Cliffs | A belemnite was a squid-like animal; the fossil is its bullet-shaped inside. |
| Rare | Sea lily stem | 25 Sea Reptile Reef | Sea lilies are animals, not plants, and they're related to starfish. |
| Rare | Fossil fish | 21 Moa Swamp | Fish were the first animals with backbones. |
| Rare | Moa eggshell | 21 Moa Swamp | A moa egg was as big as a rugby ball. |
| Rare | Fossil sea urchin | 22 Penguin Cliffs | Old sea urchin fossils were once called "fairy loaves". |
| Rare | Shark tooth | 30 The Bone Heart | Sharks lose and regrow thousands of teeth in a lifetime. |
| Very rare | Dinosaur egg | 28 Dino Valley | Some dinosaurs sat on their nests like birds do. |
| Very rare | Raptor claw | 28 Dino Valley | A raptor's big claw was held up off the ground when it walked. |
| Very rare | Mosquito in amber | 24 Amber Forest | Amber is old tree sap that went hard like glass. |
| Very rare | Sabre fang | 23 Tar Pits | A sabre-tooth cat's fang could be longer than your hand. |
| Very rare | Pterosaur wing bone | 22 Penguin Cliffs | Pterosaurs flew on wings of skin stretched from one long finger. |
| Very rare | Mammoth tusk tip | 27 Mammoth Steppe | Mammoth tusks could grow over 4 metres long. |
| Very rare | Ichthyosaur eye ring | 25 Sea Reptile Reef | Ichthyosaurs had some of the biggest eyes of any animal. |
| Very rare | Haast's eagle talon | 21 Moa Swamp | Haast's eagle hunted moa and was the biggest eagle ever. |
| Super rare | T. rex tooth | 28 Dino Valley | Some T. rex teeth were as long as a banana. |
| Super rare | Stegosaurus spike | 24 Amber Forest | The spikes on a Stegosaurus tail are called a thagomizer. |
| Super rare | Triceratops horn | 29 Volcanic Ash Layer | Triceratops' horns could be a metre long. |
| Legendary | Opal plesiosaur skull | 26 Ice Age Cave | In Australia some fossils turned into shining opal. |
| Legendary | Feathered dino in amber | 29 Volcanic Ash Layer | Many dinosaurs had feathers. |
| **Rarest of all** | **The Lily White Bone** (named by James) | 30 The Bone Heart only | A made-up legend, not a real fossil: "Diggers say one bone in the Bone Heart is as white as a lily and glows in the dark." |

Every find except the Lily White Bone is a real kind of fossil. The facts are drafts. They need checking against a trusted source before they go in, and they're kept to one sentence at a Year 3-4 reading level.

## How finds turn up *(rec)*

- **Spawning:** after the bed's skeleton bones are placed, each bed buries **0 or 1 rare find** (bed 30: up to 2) from its own new random stream (`STREAM.book`), so the gem, monster and bone parts of every field stay exactly as they are and replays still match. Chance of a find in a go: 35% in beds 21-25, 45% in 26-29, 60% in bed 30.
- **Which rarity:** rare 62%, very rare 28%, super rare 8%, legendary 2%, then a find of that rarity (home finds 3× as likely). The **Lily White Bone** is separate: only in bed 30, 1 go in 150 *(rec)*, about once a school year for a pupil who digs bed 30 most days. It always comes with a white glow and its own crack question.
- **Depth and glint:** finds sit in the bottom third of the field and glint every few seconds. The **Dig Map** boost also labels them.
- **Crack:** the usual Hold on! ladder question, using the same cap as gems and bones. Wrong drops it deeper, and it can be grabbed again in the same go.
- **Lucky Find guarantee:** every 6 passed beds without a new page, the next go buries a find the pupil hasn't got yet (from the bed's home finds when there is one). It never gives the Lily White Bone, which has to be found by luck. This stops the last few pages from taking forever.
- **Duplicates:** coins by rarity (15, 30, 60, 120). There are no swaps, because the Lucky Find already helps.
- **Anti-reroll:** a field with a rare find counts as "caught a rare", the same rule as now (PRs #887, #1121), so walking out and back in doesn't re-roll the find away.

## Maths

- The crack question is the pupil's own ladder question (Hold on!), exactly as now. Nothing new for the server to make or mark.
- *(Option for James)* A **Measure it** question on the first find of each page, about the real size on the page ("This T. rex tooth is 30 cm. How many mm?"), chosen by year group like Fit the bone. It's once per page (24 questions in all), and a wrong answer still adds the page.

## Rewards *(rec)*

- **Achievements:** First Rare Find, Fossil Poo! (the coprolite), Egg Hunter (dinosaur egg + moa eggshell), Ten Pages, Legend (any legendary), Lily White (the Lily White Bone), Full Bone Book (all 24).
- **Bone Book trophy:** bronze for 8 pages, silver for 16, gold for 24.
- **Bone Hunter title:** gold, like Gem Lord, for both legendary finds plus the Lily White Bone. A pupil with the Lily White Bone gets a white shimmer on their name in the class Museum list *(rec)*.
- A **claw look** at 12 pages: the Amber Claw (a glowing amber claw head).

## Server and data

- Same `diamond` function and replay. A new `STREAM.book` spawn step comes after the fossils, so old fields don't change.
- Save: `lifetime.book` (find id → count, first date), `lifetime.bookDry` (passed beds since the last new page, for the Lucky Find).
- Migration: measures in `diamond_counts` (book pages, legendary pages), 6 achievements (each with `how` and `tier`), the trophy, the title and the claw look. Update the row counts in the Diamond DB test and in `progress_access.test.sql`.
- Teacher: no new switch, because it follows Diamond Drop's switch.

## Art

- The Lily White Bone can't be cut from a white background, so paint it on pure black as a `glow`-style picture or on a mid-blue background and cut it with rembg (test both).
- The other 23 find paintings: kind `cut`, on plain white, one item each, made for 512 px plus a small copy. Config: `docs/diamond-bone-book-art/config.json`.
- A book cover, and the open book backdrop for the Museum stand (a `scene`).
- The trophy (bronze, silver, gold) and the Amber Claw look.
- Prompt lessons from the Fossil Dig art (4 Dec 2026):
  - List only what is in the picture, never "no X".
  - Don't name a living animal for a bone-only find: "penguin", "shark" and "eagle" paint the whole animal with flesh and feathers.
  - "Shark tooth" painted a shark, but "a tooth like a flat arrowhead" worked.
  - The trophy style's "for children" adds a child, so say "an empty …" or pick a try without one.

## Stages

1. Rules and simulator: `bookFinds.ts`, spawning, Lucky Find, duplicates, tests (fold tests to stay in the test budget).
2. Screens: glint, find pop-up with the page reveal and spoken fact, the book in the Museum, preview tool `boneBook`.
3. Server and migration: function, achievements, trophy, title, DB test.
4. Hub fit: How to play, What's new, Nugget lines, claw look.
5. Art on the gaming PC, then go live.

## Open questions for James

1. Where the book lives: in the Fossil Museum *(rec)*, or as a new tab in the Gem Book beside the Monster Book?
2. How many pages: 24 *(rec)*, or 36 (more NZ finds, slower to fill)?
3. Maths on pages: ladder crack question only *(rec)*, or also a once-a-page Measure it question?
4. Lucky Find guarantee every 6 passed beds *(rec)*, every 10, or none?

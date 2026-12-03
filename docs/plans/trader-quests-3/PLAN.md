# Star Trader quests 11 to 15: plan

1 Dec 2026. James asked for a third set of five Star Trader quests that open once all ten are done, built the same way as quests 6 to 10 (plan, then stages R.1 to R.4, each one live). His picks (pop-up questions, 1 Dec 2026) are in section 8.

**3 Dec 2026 rewrite (James):** "I don't like the way that extra maths has been added in to the quests, can they be rewritten to take it out." So the quests no longer teach their own maths (no remainders, profit sums, coordinates, ratio or hop sums, and no Work it out buttons). They are story and gameplay goals played with the game's normal trading, flying and fights, like quests 1 to 10. The game's usual maths moments (fuel, trades, laser rounds) carry on as everywhere else. Characters, paintings and rewards are unchanged; nine story pages were reworded (stories.json).

**Status:** plan, stories, paintings and voice samples (#1105). R.1 and R.2 done together (3 Dec 2026), so the rules never go live without their screens: the five quests on the server (`load`, `profit`, witness checkpoints, the forge order, `escort` and `wave` steps, the new quest state) and the Quests tab's "🌟 Hero quests" with crate and profit meters, witness lines, the float's place and Bolt's next hop (a hop route always exists: the parade planet is only picked where the float can reach it in hops of 8). R.3 done in the same PR: the five stories in the game with each giver's Kokoro voice (Marlo, Hoot and Queen Coralia read en-gb), on the 📖 shelf. Overview page: https://claude.ai/artifact/UCQhwJv3uAsPfkWeW9gcHJ Review page with the paintings and voices: https://claude.ai/artifact/PdpTAh68kR5sLBt5YRMdRh (first voice button is my pick). R.4 done in the same PR: the five keepsakes, the quest log and points take all 15 ids, the Star Quest Hero achievement and season trophy (migration `20261203124720_trader_quest_hero.sql`), the Golden Comet (`SystemDesign.golden`, set only by the server when all 15 are finished, drawn as a gold comet and shown in the Forge comets step), the Hero moment on the last quest, and a What's new line.

The first two sets are in [../trader-quests/PLAN.md](../trader-quests/PLAN.md) and [../trader-quests-2/PLAN.md](../trader-quests-2/PLAN.md). Everything there still holds (fixed planets per school, one quest at a time, gold rings, Bolt's next stop, gentle fights with the Navy laser lent, drop any time, today's jobs never open with a quest). This plan only says what is new.

## 1. The short version

- **Five more quests**, numbered 11 to 15, on the Quests tab under a third heading, **"🌟 Hero quests"**.
- **Quest 11 opens the day after quest 10 (Captain Sable) is finished**, then one a day, in order, as before. A teacher can still take any quest in any order.
- **Every quest plays differently**, and each brings one new gameplay rule: carrying loads over several trips, a trading challenge, a witness trail, a shopping order for the forge, and escorting a slow ship followed by three fights back to back.
- **No new maths** (James, 3 Dec 2026). The game's normal maths moments carry on as in quests 1 to 10; the quests never ask a sum of their own.
- **Two stories join up:** Inspector Hoot finds Queen Coralia's stolen crown (quest 13), and the Queen then asks you to guard her Star Parade (quest 15), where Rust-Beard comes back for revenge.
- **Rewards 1,600 to 2,500** (about 10,100 for all five), a keepsake each and 2 hub points each.
- **Star Quest Hero** for all fifteen: an achievement, a season trophy, and a **Golden Comet** for your Star Forge system that can't be bought.

## 2. The five quests

| # | Quest | Giver (voice) | New rule | What you do | Reward |
|---|---|---|---|---|---|
| 11 | Ma Burrow's Big Move | Ma Burrow, space-mole mum (Kokoro `af_sarah`) | **Loads**: more crates than your hold | Ferry the family's crates from their flooding home to a dry new home one jump away, a hold-full at a time, until a counter shows every crate moved | 1,600 |
| 12 | Merchant Marlo's Trading Test | Merchant Marlo, blue alien trader (`bm_lewis`) | **Trading challenge** | Trade as normal until Marlo's counter says you've made 500 credits of profit (350 on a ship under 15 holds), then report to Marlo | 1,800 + the profit you keep |
| 13 | Inspector Hoot and the Missing Crown | Inspector Hoot, owl detective (`bm_fable`) | **Witness trail** | At each stop a witness says where the thief flew next, by planet name; follow three witnesses to the magpie-bot's nest | 2,000 |
| 14 | Ember the Star-smith | Ember, young star-smith (`af_kore`) | **Forge order** | Buy 9 Ore and 3 Water (6 and 2 on a small ship) at any market and bring them to Ember's forge | about 2,200 (1,300 + the goods) |
| 15 | Queen Coralia's Star Parade | Queen Coralia, sea-alien queen (`bf_alice`) | **Escort + waves** | Guard her slow parade float (it can only jump 8 squares) from the palace to the parade planet, then beat Rust-Beard and two raiders back to back | 2,500 |

The stories (5 pages each) are in [stories.json](stories.json). Pages 1 to 3 play when you take the quest, 4 and 5 when you finish.

### Why these numbers (checked on 300 galaxies, 1 Dec 2026)

- **Marlo's 500:** the best one-jump trade from a planet makes a median 130 credits profit with 10 holds, 175 with 15, 225 with 25 and 260 with 50. So 500 is 2 to 4 good trips, and 350 on a small ship is about 3. Trading pays its own way, so Marlo's reward is on top of the profit kept.
- **Ember's mix:** Ore costs 38 to 55 a crate (median 43) and Water 4 to 6. She pays 90 an Ore and 20 a Water, so the goods earn about 450 over what they cost (300 on a small ship) and the set reward is 1,300: about 2,170 in all (1,880 small). No good is ever banned, and Ore is sold at tech 2 and up, so every galaxy has plenty of sellers.
- **Ma Burrow's crates:** the number of crates is set when you take the quest, from your free holds: two full loads and a bit (2 × free holds + 1 to free holds − 1) (from your own quest seed), so it is always 3 trips. Old home and new home are 3 to 8 fuel apart, so the 3 round trips (5 jumps) fit one day's 10 jumps.
- **Coralia's route:** every one of the 300 galaxies has two planets at least 14 squares apart joined by 3 to 5 hops of 8 or less (median 5 hops, and every galaxy also works with hops of 7). The palace and the parade planet are picked 14 to 20 apart, so the float always needs at least 2 stops on the way.
- **Hoot's trail:** the three witness planets and the nest are picked spread across the chart (no two closer than 5 squares), so the trail crosses the map.

## 3. What's new in the rules

1. **Order.** Five more `QUESTS` entries after Sable: `burrow`, `marlo`, `hoot`, `ember`, `coralia`. A `SECOND_SET` of ids (quests 6 to 10) keeps Star Quest Legend as it is; jobs stay on `FIRST_SET`.
2. **Quest 11, loads (new):** a step kind `load`: a pick-up of `crates` boxes, set when the quest is taken (`QuestState.crates`), carried as quest cargo. At the old home, "Load" fills your free holds (or what's left); at the new home "Unload" ticks them off (`QuestState.moved`). The step is done when `moved` reaches `crates`; Ma Burrow waits at the new home (`same`). The step line just counts: "22 of 37 crates moved" and a "Trip 2" badge. No sum to work out. Goods in the hold take free holds as usual, so carrying a cargo makes more trips (the line says so).
3. **Quest 12, trading challenge (new):** a step kind `profit` with a `target`. While the quest is open, every sale adds (sale credits − its share of `paid`) to `QuestState.profit` (goods whose cost isn't known count 0). Losses take it down; it never goes below −999. The step ticks when profit reaches the target, then you report to Marlo at a Merchant guild planet (or a high-tech one). The fuel and the maths-check discounts count, as they are part of the price. The profit stays yours; Marlo pays 1,800 on top. The counter just shows the running total ("Profit so far: 320 of 500"); there is no sum on screen and no question about it.
4. **Quest 13, witness trail (new):** `witness` steps: landing on a witness planet plays a one-line witness ("A shiny bird-robot? It zoomed off to Juno!") and the next planet gets its gold ring. No coordinates or directions to work out. The first witness is named on the quest card; the nest (the fourth stop) is named by the third witness; Hoot waits there (`same`). No fight: the magpie-bot hands the crown back.
5. **Quest 14, forge order (new):** two `buy-deliver` steps (Ore 9, Water 3; small ship 6 and 2) handed over at Ember's planet. The step lines say the amounts plainly ("Buy 9 Ore", "Buy 3 Water"); there is nothing hidden to work out. Ember prefers a mineral-rich planet, then a high-tech one.
6. **Quest 15, escort (new):** a `checkpoint` at the palace where the float joins (`QuestState.float` = the planet it's at), then an `escort` step at the parade planet. While escorting, a jump of more than 8 (`FLOAT_JUMP`) leaves the float behind where it was ("The float can only jump 8. Go back for it!"); it joins again when you land there. Normal encounters still happen on the way (a pirate win or loss never loses the float). The palace and the parade planet are 14 to 20 apart.
7. **Quest 15, waves (new):** at the parade planet three `pirate` steps on the same planet (`same`), `wave: true`: two Raiders (tier 1) then Rust-Beard (tier 2). Winning one starts the next straight away, with your hull as it is (a full mend between waves would make it too easy; a quick 20-hull patch from the Queen's crew keeps a Flea in it). Navy laser lent; a loss is gentle and puts you back to wave 1, with nothing taken. Then the Queen (`same`).
8. **Planets:** `questPlanets` takes every quest in order and counts earlier quests' planets against a set, so quests 11 to 15 get their own planets without moving quests 1 to 10's. A test checks quests 1 to 10's planets are the same before and after (as R.1 did for the second set).

## 4. Art, animation and voices

**Paintings (this PR):** 32 from the gaming PC ([docs/stories-art/trader-quests-3.json](../../stories-art/trader-quests-3.json)): 5 giver portraits, 25 story pages, the Star Quest Hero trophy and the Golden Comet. 2 tries each, the better one picked, checked for lookalikes of famous characters (no deerstalker on Hoot, no famous mole) and for writing or numbers. Same style words as the other sets. R.2 adds a cut-out of the parade float for the star map.

**Painted moments (flashy, R.2):**

| Quest | Moment |
|---|---|
| Ma Burrow | Each load: crates tumble into the hold over `burrow-3` with a "Trip 2 of 3" badge stamping in; the last load bursts into confetti over `burrow-4` |
| Marlo | Every sale's profit flies up as gold "+64" into Marlo's scales meter on the checklist; reaching the target fires a coin fountain over `marlo-4` |
| Hoot | Each witness pops up in a speech bubble, then a dotted line of glowing footprints draws to the next planet and it pulses; the magpie-bot banner on `hoot-4` |
| Ember | The crates fly into the crucible one by one, the glass glows orange then turquoise over `ember-4` |
| Coralia | The float follows your ship on the star map with a lantern trail; leaving it behind shows it waving from the old planet; each wave slams "Wave 2 of 3" with raiders sweeping in over `coralia-3`; the finish fills the window with fireworks over `coralia-4` |
| All 15 | **Star Quest Hero** moment: the Golden Comet sweeps across the window, the trophy spins in, the fifteen givers' faces orbit it and "Star Quest Hero!" slams down (less motion: one still picture) |

**Voices (R.3):** one Kokoro voice each, sampled on the review page (my pick first): Ma Burrow `af_sarah`, Marlo `bm_lewis` (en-gb), Hoot `bm_fable` (en-gb), Ember `af_kore`, Queen Coralia `bf_alice` (en-gb). None of these is used by quests 1 to 10.

**Keepsakes (R.4):** Digging spade (Ma Burrow), Golden scales (Marlo), Magnifying glass (Hoot), Star-glass gem (Ember), Coral star medal (Coralia): each giver's page 5 shows it on its own, cropped to the round badge, as before.

## 5. The capstone: Star Quest Hero

- **Achievement** `trader-quest-hero` (new measure `trader_quests_hero`: all fifteen, ever) and **season trophy** `trader-quest-hero` (all fifteen in one Star Trader season, gold then silver and bronze on later seasons, from the `trophy-quest-hero` painting).
- **The Golden Comet:** a comet for your Star Forge system with a gold head and a gold-and-turquoise tail. It can't be bought; finishing all fifteen adds it, built, to the pupil's design, and it doesn't count towards the 3 comets (`MAX_COMETS`). In 3D it is the Forge's comet with a gold tint and a brighter tail; in the Forge menu it uses the `forge-golden-comet` painting. A New Season keeps it with the system like other built pieces.
- Star Quest Master (first five) and Star Quest Legend (quests 1 to 10) stay as they are.

## 6. Stages

| Stage | What | Size |
|---|---|---|
| **R.1** | Rules and server: five config entries, `load`, `profit`, `witness`, `escort` and `wave` steps, the new quest state (`crates`, `moved`, `profit`, `float`), planet picks; tests folded into the quest test (the budget is full) | Large |
| **R.2** | Quests tab "🌟 Hero quests", step lines (crates moved, profit so far, witness lines, the forge order, float distance), Bolt lines, star map float and footprint trail, the painted moments above, preview tools to open each quest | Large |
| **R.3** | Stories with each giver's voice, the 📖 shelf, paintings into the game | Small |
| **R.4** | Five keepsakes, 2 hub points each, Star Quest Hero achievement and season trophy (migration), the Golden Comet in the Forge, the Hero moment, What's new line | Medium |

Each stage goes live on its own, with the publish run and the live files checked before it is called live.

## 7. Risks and checks

- **Marlo's counter must not be gamed** by buying and selling the same good on one planet: a sale on the planet where that good was bought today counts 0 profit. Trades in the shared school market move prices as usual.
- **Ma Burrow on a huge ship:** a Termite with pods has 70 holds, so up to 209 crates. That's fine (quest cargo is a number), but the crate counter must fit on a phone.
- **Escort and fuel:** the float's 8 limit is shorter than every tank, so it never strands a pupil; Bolt suggests the next hop of 8 or less towards the parade.
- **Waves on a Flea** (hull 25): the 20-hull patch between waves is checked in the test with a Flea losing and retrying.
- **Lookalikes:** checked again when picking the paintings (section 4).

## 8. James's answers (1 Dec 2026)

1. **Finale:** escort the Queen's float, then Rust-Beard and two raiders back to back.
2. **All fifteen:** Star Quest Hero achievement and season trophy, plus a Golden Comet for the Star Forge.
3. **Quest 14's maths:** the ratio recipe (3 Ore to 1 Water), with a Work it out hint. *Replaced 3 Dec 2026 by item 5.*
4. **Rewards:** 1,600, 1,800, 2,000, about 2,200, 2,500.
5. **No extra maths (3 Dec 2026):** take the maths that was added into quests 11 to 15 out. Ma Burrow's trips sum, Marlo's profit sum, Hoot's coordinates, Ember's ratio and the hop sums are gone; the quests use the game's normal play. Characters and rewards stay.

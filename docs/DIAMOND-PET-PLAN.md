# Diamond Drop: Dig Pet (expansion plan)

*James, 17 Dec 2026 NZ: "Do all these options". Built on [DIAMOND-RULES.md](DIAMOND-RULES.md). All maths from the pupil's ladder. (rec) = Claude's call.*

**Status (17 Dec 2026):** stages 1 to 4 built on branch `diamond-pet` (rules, screens, server, migration `20261217073845_diamond_pets.sql`, rule sheet); not merged yet. Art: drawn stand-ins; paint configs in [diamond-pet-art/](diamond-pet-art/) (not painted). Treat Time is kept as a level-1 row in `diamond_levels` (no table changes); each go keeps its gem perks (the pet's level, and a worn 3-sparkle jewel from the Jeweller's Bench) as `goPerks` so the replay matches.

## The short version

- Once a pupil has passed level 5, a **Pet Egg** appears on the menu. They pick one of **4 NZ pets** to hatch: a **kiwi**, a **tuatara**, a **weta** or a **little blue penguin**. The pet is kept for good (one pet; a second egg opens at Pet level 5 so they can have up to 2 and swap between them, rec).
- The pet rides on top of the claw in every level (old and new: levels, caverns, beds, asteroids).
- **Pet powers** grow with the pet's level (1-5):
  | Level | Power |
  |---|---|
  | 1 | **Sniff**: at the start of a go, one buried gem glows for 3 s |
  | 2 | Sniff shows 2 gems |
  | 3 | **Dig Buddy**: +3 seconds each go |
  | 4 | Sniff also shows the rare gem / monster / rare find if one is buried |
  | 5 | **Lucky Paw**: +10% coins on gems, and the pet gets a golden look |
  Powers never skip a maths question.
- **Growing the pet**: the pet earns **pet XP** from goes (10 XP for a passed go, 3 for any other, at most 60 XP from goes a day so replay farming doesn't help), and from **Treat Time**.
- **Treat Time** (once a day): 5 ladder questions from the pupil's own focus. Each right answer is a treat (+10 XP). Wrong answers show Help me as usual and give +2 XP. That's the only maths part, so the pet never makes the digging harder.
- XP for levels 2-5: 100, 250, 500, 900 (rec, roughly 2, 4, 8 and 14 school days of normal play + treats).
- The pet has a happy/sleepy face on the menu; if not played for 3 days it naps (no penalty).

## Rewards (rec)

- Achievements: Hatched!, Best Friends (pet level 3), Super Pet (level 5), Two Pets, Treat Time 10 days.
- **Pet trophy**: bronze level 3, silver level 5, gold two pets at level 5.

## Server and data

- Same `diamond` function and replay: the pet's sniff and extra seconds are applied in `levelStart` from the saved pet, so the replay matches.
- New actions `hatch` (pet kind), `treat` (answers marked on the server), `pickPet`.
- Save: `lifetime.pets` (kind -> { xp, hatched date }), `petActive`, `petXpDay` { date, xp }, `treatDate`.
- Migration: `diamond_counts` measures, achievements (`how`, `tier`), trophy. Row count in `progress_access.test.sql`.

## Art (painted on JamesGaming, one try per picture first)

- 4 pets x (baby, grown, golden) sprites small enough to sit on the claw, the egg, a pet nest page background, trophy.

## Stages

1. Rules: `pets.ts` (XP, levels, powers, daily caps), engine hooks (sniff glow, extra seconds, coin bonus), tests.
2. Screens: Egg + hatch, pet on claw, sniff glow, Pet page with Treat Time.
3. Server + migration.
4. Hub fit + rules doc.
5. Art, then live.

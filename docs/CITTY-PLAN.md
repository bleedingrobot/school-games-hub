# Citty (id `citty`)

**Status (18 Dec 2026 NZ):** LIVE and on for pupils (build PR #1425, switch-on PR follows). Painted art, trophy, quest pictures and music done on JamesGaming.

James, 18 Dec 2026 NZ (project chat): "Let's do citty and snack hole … Stick as close to original games as possible, improve it where possible by painting. Plan where to add maths." Then "Yes" to the sharper prompt: keep the gameplay, controls, levels and feel; keep the licence and credit; repaint plain art in the same style; plan maths into the game loop; build to live with server-checked answers, points, quests, a trophy, achievements, a painted home card and music.

## Where it comes from (licence)

Citty by Manuel Klimek: https://github.com/r4nt/citty (play it at https://r4nt.github.io/citty/). **MIT licence** ("Copyright (c) 2026 Manuel Klimek"); 3D models and textures by Kenney (**CC0**). The world is copied into `src/games/citty/world/` (its README and LICENSE-citty.txt say what changed); models in `public/citty/kenney/` with Kenney's licence files. Credit on How to play.

Kept: the lantern-lit town (Shadow Woods, North Hamlet, Citadel Square, Whispering Docks, West Old Town, Old Graveyard), Kitty and her controls (WASD/arrows, Space pounce, Shift sprint, M meow, touch joystick + Pounce/Sprint/Meow, drag to orbit, pinch zoom), Lumia the fairy, Ollie the owl and the six shopkeepers, the Training Dummy, 14 roaming monsters with Life badges, the Magic Collar, Starlight Sparks and Pip's Boutique (hats and looks), the golden compass, and the story: Prologue → Chapter 1 (3 Moon-Shard guardians, Lumia's study session, Bramble Shade) → Chapter 2 (Lumia caged: 3 rune code-locks, 3 shadow monsters, Lord Umbra). The original's combat rules: Spell Power must reach a monster's Life, overkill gives extra Sparks, bosses have HP with a turn limit and a mistake limit, and a boss's shield adapts to the last spell school used.

Taken out: the German/English switch (English only), the original's own Bavarian maths curriculum, its pacing engine and skull ratings, the spellbook/curriculum preview, telemetry and the auto-update checker. These clash with the hub's rule that maths comes from the pupil's own focus.

## How the maths gets in (the important part)

Older-pupil route, **way A** (copy of Cozy Island): the `citty` function makes every question from the pupil's maths focus and marks it; the browser never sees an answer. The question **is the spell**: casting means answering.

| Moment in Citty | Pop-up title | Right answer | Wrong answer |
|---|---|---|---|
| Learn a spell from a teacher: first cast on the Training Dummy | Try the spell! | spell learned, dummy flashes | "It fizzled", try again (new question) |
| Cast at a roaming monster | Cast Spark! (etc.) | power hits; Life reached → monster defeated, +1 Spark (+2 overkill) | fizzle, right answer shown, cast again |
| Shard guardian / Bramble Shade / Lord Umbra | Cast at the boss! | boss loses HP | a mistake is counted (2 mistakes or turns run out: the shadow re-forms, try again) |
| Rune code-lock (3 tumblers) | Turn the tumbler! | a tumbler clicks open | tumbler stays shut |
| Lumia's study session (fountain) | Help Lumia! | Lumia gets it, +2 Sparks | Lumia: "let's try another" |
| Walking, pouncing, meowing, chatting, Boutique | none | | |

- **Spell Power dial** (from the original's −/+ dial). Changed 19 Dec 2026 NZ (James: "too burdensome to be fun"): **Normal** = free, ×1; **Charged** = 1 question, ×3 and +2 sparks; **Overcharged** = 2 in a row, ×5 and +5 sparks (always an overkill on monsters). James: "make it really worth charging up". A wrong answer casts at Normal power (no fizzle, no boss mistakes). Learning a spell, lock tumblers and Lumia still ask one question each.
- **Spell schools** replace maths topics: Spark, Frost, Moon, Twin, Lantern, Storm (taught by Ollie, Barnaby, Grimelda, Morgana, Hollow Jack and Capt. Barnacle). Monsters are weak (×2) or immune (no effect) to schools, like the original's weak/immune tracks. Picking a school is strategy, not maths.
- Questions come in order in **adventures** of `ADVENTURE_QUESTIONS` (8). The last answer closes the adventure: 2 points + 1 per right answer, inside the hub's 40-a-day cap. 10 adventures a NZ day.
- Answers recorded with `recordMathsAnswers(…, 'citty')` (ladder, Skill map, focus results).
- The story (chapter, monsters beaten, shards, locks, sparks, looks) is the pupil's own save, kept on the server but deciding nothing that counts, as Cozy Island's island save. Points, achievements, quests and the trophy come only from marked answers.

**10 adventures a day** (21 Dec 2026): counted when a new adventure starts (`ADVENTURES_A_DAY`; finishing one already begun is free, and Normal spells, walking, chat and the Boutique need no adventure). The page keeps the count in the story save (`day {date, adventures}`, `shared/citty/rules.ts`); the server's `load` sends `adventures` (10, 20 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`. Out of adventures, a Charged cast, learning a spell, a lock tumbler or Lumia's study shows "come back tomorrow". Citty is in `UNLIMITED_GAMES`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** finish Chapter 2 and rescue Lumia; collect every Boutique look; collar to level 3. After that: monsters come back each new adventure for Sparks.
2. **Season game?** No.
3. **Play a day:** 10 adventures a NZ day (James, 21 Dec 2026, "a few weeks out of each game"); points stop at 40 a day.
4. **Progress:** the quest banner (original), adventure dots on the top bar, Collar level, Sparks.
5. **Achievements (server tallies):** First Spell (1 right cast), Monster Tamer (25 monster casts right), Lock Breaker (9 tumblers), Boss Buster (20 boss casts right), Study Buddy (5 Lumia sessions), Night Walker (10 adventures), Lantern Keeper (30 adventures), Collar Friend (10 days). **Trophy:** Moon-Lantern Trophy, adventures on 20 different days (bronze/silver/gold painted).
6. **Home card:** ginger kitty with a glowing collar on lantern-lit cobbles at night, Lumia beside her.
7. **Guide:** the original's Lumia prologue is the guide (Bella reads it), then the quest banner and compass point the way; first-time tips for the dial; "Replay the story start" in How to play.
8. **Learning design:** the maths is the move; Help me / Hear it from the shared pop-up; wrong answers show the right one; no timer (original rule: "no countdown timer, no HP damage to the kitten"); never ranks by maths.

**Lesson fit:** first 5 minutes: Lumia, Ollie, first spell on the dummy, first monster. **Who with:** solo. **Teacher:** on/off switch (starts on), Progress tab "adventures" column. **Card group:** `complex-maths` (story progress).

## Painting (improve the plain art, same style)

Docs: `docs/CITTY-ART-PLAN.md`, configs `docs/citty-art/config.json` (+ trophies, quests). One try each on JamesGaming, repaint only weak ones.
- Home card (+ small), loading cover.
- Dialogue portraits (the original uses emoji): Lumia, Ollie, Barnaby, Grimelda, Morgana, Mr Rattles, Capt. Barnacle, Hollow Jack, Pip, Kitty.
- Battle portraits: the 9 monster kinds, 3 shard guardians, Bramble Shade, Lord Umbra.
- The 6 tileable 64 px Kenney textures repainted at 512 px in a storybook style (cobblestone ×3, planks, roof, water); atlases (details, barrel, fence, tree) left as they are.
- A painted night sky ring behind the town (like Cozy Island's sky).
- Trophy (3 metals), 2 quest pictures, music `game-citty.mp3` (ACE-Step).

## Server, data and cost

Migration `<number>_citty.sql`: `citty_saves` (story save + tallies), `citty_adventures` (questions + marks; closed ones over 60 days deleted), `citty_enabled`, `teacher_set_citty`, hub hooks, achievements, Progress tab block, class quests (`citty-daily` 1 adventure on 5 of 7 days, `citty-total` 5 adventures a week). An adventure is ~10 calls; story saves are debounced 2 s.

## Stages

1. Port the 3D world (helper) ✓
2. Rules, server, migration, tests
3. Screens: full window, hub buttons, story and battles, dial, Boutique, guide, How to play, question pop-up, Bella clips
4. Go live with the code switch off, check, switch on
5. Paint everything above and the music (JamesGaming)

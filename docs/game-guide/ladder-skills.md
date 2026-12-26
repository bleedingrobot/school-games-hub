# Adding, changing or taking off maths ladder skills

For Claude. The one process for any change to `LADDER` (`shared/maths/ladder.ts`): new skills (a year's gaps, one skill),
new question types in a skill, a reworded or easier type, a skill moved, made untimed, or taken off. Written 4 Dec 2026 NZ after
reviewing the Year 7-8, 6 and 5 builds (PRs #802-#806, #876-#880, #899-#908) and the fixes that followed them.

How the cards themselves are written (families, keys, `roll`/`make`, picks, oracles) is in
[BUILD-SPEC.md](../plans/ladder-7-8/BUILD-SPEC.md). This file is everything around that, in order.

## Why it needs care

Every pupil's ladder lives in three things the ladder doesn't own:

- **Place** (placement and furthest place) is saved as a **skill id**. Everything before that id on today's `LADDER` counts as
  passed. So the order decides what each pupil has passed, and an id that vanishes loses the place.
- **What each type needs** before it is secure is in the database too (`fact_needs`), worked out from the ladder.
- **Mastery** is saved per **question key** (`gem_keep_facts`). A key dropped from a skill stops counting; a key added to a
  secure skill can push it under 70%: it becomes the current skill again only for a pupil who hasn't moved past it. A key reused with a new meaning keeps the
  old mastery for different maths.
- **Year tags** live in the database (`maths_content_years`, one row per key for Years 5 to 8), and Year 7-8 skills are off
  for a class until a teacher switches "Taught" on.

So a ladder change that looks local changes every pupil. The ladder guard (below) makes each such change visible and makes
the PR say what it does to pupils.

## How a skill ticks off

Rules of 23 and 24 Dec 2026 (James). `shared/maths/leitner.ts` `afterAnswer` and the database's `record_fact_answers` keep the same ones.

- Each question type (or fact) sits in box 0 to 4. A right answer moves it up one, **at any speed**, as far as box 2 ("secure"). Boxes 3
  and 4 ("fluent", on two different days) need quick answers. A wrong answer drops it to box 0, or to box 1 from box 3 or 4.
- A skill ticks off when 70% of its types are in box 2 or higher, and never on fewer than **8 right answers**: 8 for a skill's only
  type, 4 each for two types, 3 each for three or four (`shared/maths/needs.ts`).
- A **pick-one** type needs 3 right **in a row** (`PICK_ONE_KEYS`).
- **Testing out** (`testedOut`): after the warm-up, 8 different facts right and quick with none wrong tick a skill at once.
- A skill **behind** a pupil's furthest place is never their current skill again. It shows as passed over and gets a quick check: 4
  questions right with none wrong ticks it, otherwise it stays in review.
- **Timer:** recall is timed; a picture, a sentence to read, or working out is not (`shared/maths/untimed.ts`).

## What went wrong before (so the steps below catch it)

| After | What happened | Caught by | Check now |
|---|---|---|---|
| Year 6 (#878) | Two skills James didn't want once he saw them; taken off the same day (#880), needing hand-written place moves | James | Picks with examples first (step 1); `FORMER_SKILLS.place` + ladder guard |
| Year 6, 7-8 | DB year tags came in a separate PR (#876, #879) | review | `y78.test.ts` reads every `*maths_content_year*` migration |
| Year 5 (#899) | Help me for signs, angles, remainders, axes, units came in five follow-ups (#900-#908) | James | `help.test.ts`: every on-ladder key has a card whose steps don't give the answer, and a Show me that does |
| Help me review (#1204) | Cards stopped before the hard step; decimals compared with the whole-number digit rule; a card showed "?" in place of a number | James | Show me on every card; write steps with the question's real numbers (below) |
| Year 5-6 | Wording James had to ask about: "P(red) = ?" (#953), "Face north, half turn: ?" (#963), "which point is on the x-axis" (#901), carrying in the "easy" types (#901) | James, days later | The question sheet, read before merging (step 5) |
| Untimed skills | Pupils whose skills were all untimed got no question in Class Live games (#1045) | a class | Fixed in the games; a new untimed skill still gets a Class Live try (step 7) |
| PAT (#1224) | A pupil page opened before the publish got the new calendar questions from the server but had no Help me for them (the old page's code had no card) | James, same day | `help.test.ts` also checks the public question a server game sends; a question box whose page doesn't know the skill shows "Help me (update the page first)" (`isKnownSkill`) |
| PAT (#1224) | Questions James called "not kid friendly at all": "5 tubs of 4 = ?", a chance bag with no picture, sentences with no full stops, "Wednesday" out of its button. Fixed in #1226. The sheet was read as text; nobody looked at a phone; James saw only the plan's examples | James, same day | Kid-friendly rules (step 5) for every year; the phone check (`npm run ladder:shots`, step 5b); James sees the phone page before merge |
| Side skills | Century Club offered beside-the-ladder skills whose typed forms gave the answer away (#1142) | James | `PICTURE_ONLY_SKILLS`; read side skills on the sheet too |
| Every insert | `ladder-markers.json` rung numbers had to be renumbered by hand | — | Rungs now worked out from the row order |
| Year 5 tags | The year-tag test listed its three migrations by name, so a Year 4 migration would have failed it | this review | Reads the folder |

## The steps

### 1. Picks first: nothing is built until James says yes (his rule, 26 Nov 2026)

- Write `docs/plans/ladder-<name>/PLAN.md` from [templates/ladder-skills-plan.md](templates/ladder-skills-plan.md): what the
  ladder already covers, then the proposed skills, each with **two or three real example questions and answers**, tap or
  type, where it goes (`after`), and what isn't ladder material (long methods go to Activities, picture-heavy things to a
  game of their own).
- Put the list in front of James as a picks page (copy `docs/plans/ladder-y5/picker.html`: Yes / Maybe / No and a comment per
  skill), and a question card. Copy his answers and comments into the plan's "James's choices". Build only the yeses, at
  the difficulty his comments say ("only easy ones with nice tidy numbers").
- The fluency rule (BUILD-SPEC "The rule"): one typed number or one of four taps, about 8 s (12 s two-step), friendly numbers.

### 2. Branch and timing

It's a shared-code change (`shared/maths/`), so one ladder PR at a time across threads, updated from `main` right before
merging (CLAUDE.md). Merge outside NZ school hours: the test run calls the live server.

### 3. Build the skill

Per [BUILD-SPEC.md](../plans/ladder-7-8/BUILD-SPEC.md). Every skill needs all of these; the right column says what fails if you
forget.

| # | What | Where | Missed → |
|---|---|---|---|
| a | Card file, keys with a prefix of their own, `make` rebuilds from numbers | `shared/maths/skillPacks/y<N><Name>.ts` (Years 5-6) or `<name>Skills.ts` (7-8) | `ladder.test.ts`, `y78.test.ts` |
| b | Ladder row: `id` (never reuse one), `label` (plain words, never a year), `stage`, `year`, `tags`, `tiny` (≤ 20 letters), `after` (a run chains: each after the one before). `tags` are curriculum item codes: copy them from maths-alignment-tool's curriculum data (`lib/curriculum-data/year-*.ts`), never type them from memory | the card's `_LADDER` rows | import throws; `ladder.test.ts`; a made-up or far-year code fails `scripts/curriculum-ids.test.ts` |
| c | Oracle (answer from the screen text, plain arithmetic) and pick checks | `shared/maths/y<N>/<name>.oracle.ts`, `.picks.ts` | `y78.test.ts` |
| d | Two-step keys (12 s) | the card's `_SLOW_KEYS` | silently 8 s; shows in the guard's lines |
| e | Timed or untimed: untimed only for worked-out types (rounding, % of an amount), never recall | `shared/maths/untimed.ts` | silently timed; shows in the guard's lines |
| f | Year tag per key: a new migration `<number>_maths_content_year<N>[_what].sql`, rows `  ('key', 'skill', 'label', N),` | `supabase/migrations/` ([migration numbers](3-files-and-clashes.md)) | `y78.test.ts` |
| g | Help me card for every question shape (rules below) | `shared/maths/help/<topic>.ts` (signs/angles/units: `hint.ts` `helpKind`) | `help.test.ts` |
| h | Question picture where one helps (fractions, arrays, shapes) | `shared/maths/pictures/rules.ts` + the skill in `pictures.test.ts` `SKILLS` | only if listed |
| i | New figure kind (angle, clock …) | `shared/maths/figure.ts` `FIGURE_KINDS` + `src/maths/Figure.tsx` | figure silently dropped by the server |
| j | Progress markers row, in ladder order, label = the ladder label | `shared/report/ladder-markers.json` | `ladderMarkers.test.ts`; `src/markers/Markers.test.tsx` counts the steps on MA.Y4.3 (update it if a new row links there) |
| l | What the types need before they tick off: `PICK_ONE_KEYS` in `shared/maths/needs.ts` for a type that always has choices, and `fact_needs` rows in the skill's migration | the failing test prints both | `scripts/ladder-needs.test.ts` |
| k | Pupils' What's new line, 90 letters or fewer | `src/news/hubNews.ts` | `WhatsNew.test.tsx` checks the length only |

**A new year below Year 5** (Year 4 and Year 1 are built; Years 2 and 3 are next): widen `LadderSkill.year` in `ladder.ts`, and in the
tag migration check `maths_content_years`' year check (it takes 1-8 since the Year 1 build). The year-tag test already takes any year 1-8.

Everything else is worked out from `LADDER` and needs no edit: the games (way A, Maths Monsters, Century Club, Class Live),
the server's marking (`solveByNumbers`, `solveClaim`), Skill map, Set focus, Progress tab, Admin ladder timing, the Year 7-8
Taught page, the preview. A new **pack** (not just new keys in `generated`) is different: it needs the database's pack lists
updated (`focusPacksSql.test.ts` says which).

### 4. Run the ladder guard and say what it does to pupils

`npx vitest run --project logic scripts/ladder-guard.test.ts` compares `LADDER` with `shared/maths/ladder-lock.json` (the ladder
as it last went live) and lists every change in plain words:

- **NEW** skill, where, and how many skills sit above it: pupils placed past it get it as passed over (a 4-question quick
  check, then review) and everyone's "x of N" grows by one. A batch of low skills (Year 4) gives most pupils a run of quick
  checks: say so in the PR.
- **MOVED**, **KEYS GONE**, **CHANGED on/warmUp**: these move pupils or drop mastery. Only with James's OK on a question card.
- **KEYS ADDED** to an existing skill: pupils who had it secure may get it back as their current skill if they haven't moved past it.
- **CHANGED untimed / two-step / year**: check it's meant.

If every line is meant: paste them into the PR under "Ladder change", then `npm run ladder:lock` and commit the lock with the
change. Never edit the lock by hand. If the guard fails with no lines, it's a blocker (below).

New skills always go in with `inWarmUp: false` (the warm-up's ten questions must still reach as high as before).

### Help me rules (step g)

James's rule (4 Dec 2026): help may give the answer away to a stuck pupil, because opening Help me already stops the answer counting.

- **Order:** the card that matches the picture first, other strategies (a known fact, doubling, halving) next, skip counting always last (`helpCardsFor`).
- **Steps** (2 to 4, real numbers): do the hard step with the question's own numbers. Name the jump ("The jump is +10"), work the fact
  (9 × 6: 10 × 6 = 60, take away 6), test every choice ("3 + 7 = 10, not 9"), compare the actual digits. The last step still ends on "?".
- **`show`** (Show me, revealed by "Still stuck? Show me"): 1 to 3 lines finishing the working, the last exactly
  `answerLine(answer)` from `shared/maths/help/showMe.ts`: the number as typed, or the choice label exactly as `choiceLabels` has it.
  Work it out from the numbers the helper parsed: server games never send the answer.
- **Don't reuse a card across number kinds** without checking: a whole-number rule ("more digits is bigger") is wrong for decimals and negatives.
- **Materials (Years 1-3):** a classroom material (Base 10 blocks, sticks, place value house, hundreds board, number line jumps,
  bead string, counters in pairs, fraction wall, teaching clock, calendar, measuring tools) is drawn inside a Help me card
  (`HelpCard.material`, rules in `shared/maths/help/materials.ts`, drawn by `src/maths/MaterialPicture.tsx`). A new Year 1-3
  type that fits one adds it, and a line in the MATERIALS list in `help.test.ts`.
- **Materials (Years 4-6):** Base 10 to thousand cubes, place value counters, decimal squares, fraction wall for adding,
  rounding line, time line, protractor, cube layers, levelling towers, metre stick / ruler / scales / jug, month calendar,
  numbered shape sides, place value slide. Rules in `shared/maths/help/materials456.ts` (tried after the Years 1-3 rules;
  with a figure only protractor, time line and layers). Same rules: the question's numbers, the slot asked for shows '?'.
- `help.test.ts` fails for a key with no card or no correct Show me, and for a card that only works on the full question:
  server games (Potion Shop, Monsters, Class Live) send only `publicQuestion` (parts, prompt, choices, figure), so a helper
  must read those, never `factKey`, `kind` or `answer`. The question sheet prints each card's Show me.
- Pages left open (idle games stay open for hours) keep the old code after a publish while the server already sends the new
  skills. They show "Help me (update the page first)", which reloads. Step 7: open a new type in a server game from a fresh page.

### 5. Read the question sheet

`npm run ladder:sheet` writes `ladder-sheet.md`: every new skill's types (`LADDER_SHEET=id,id` for others), three rolls each, with
the choices, the read-aloud words, the picture and every Help me card. Read all of it as a Year 5 pupil would and fix:

- anything that reads like notation, not words (P(red), f(x)); a sum that doesn't say what to do (add a `prompt`);
- numbers that break James's difficulty comments (carrying in an "easy" type, untidy decimals);
- a choice that's a random number rather than a real slip; a Help me step that's odd or longer than the question;
- a Help me step that leaves the hard part undone, or a Show me that skips straight to the answer without the working;
- spoken words that don't match the screen.

Attach the sheet (or the interesting part) to the PR.

**Kid friendly, every year (James, 5 Dec 2026: "All questions should be kid friendly not just 1-3").** Every question, Year 1
to Year 8:

- Reads as a sentence. No word label then "= ?" ("Biggest = ?", "Change = ?"): give it an `IS_WORDS` entry or a
  `friendlyParts` rule in `src/maths/QuestionModal.tsx` ("The biggest is ?", "Your change is ?"). Sentences split over parts
  get their full stops. `QuestionModal.test.tsx` fails on any ladder question whose shown line still has a word label "= ?".
- Numbers need a story: say what the things are and what holds them ("4 tubs with 6 shells in each. All the shells: ?",
  "Share 12 cakes between 3 plates"), never "4 tubs of 6" or "4 groups of 3" (James, 5 Dec 2026: "4 runs of 6 what?"). Use
  `shared/maths/groupStories.ts` for equal groups; its picture draws the things in their holders.
- Countable things, colours and chance bags have a picture, and every colour has its own shape (colour-blind pupils).
- Every choice fits its button on one line on a 360px phone. `choicesSize` gives a long word or number list the whole row;
  the phone check below fails on anything that still runs out of its box.
- Turns, compass and direction questions: Help me draws the turn on a clock (`turn` material: clockwise and anticlockwise
  marked, each quarter step numbered) and lists the points starting where the pupil starts (James, 5 Dec 2026).
- Give a second way where a fair one exists (`HelpCard.also`): "how many $10 notes in $480" also gets "480 ÷ 10".
- Words in the question line are never below 18px; no letters or colour words standing in for pictures.

### 5b. Phone check: look at every new question on a phone screen, with Help me open

`LADDER_SHOTS=skill-a,skill-b npm run ladder:shots` (or `LADDER_SHOTS_KEYS=key1,key2`, or `LADDER_SHOTS=all`) draws every
question type of those skills (literacy ones as `lit:long-i` or `lit:all`) in the real question box at 360px wide, taps Help me and every Show me, and writes
`ladder-shots/index.html` with one picture each (about 1 s a question; `all` takes ~10 min). It lists, and exits 1 on, anything
that runs out of its box, a choice on two lines, or a type with no Help me button. Then:

1. Fix every problem it lists, and run it again.
2. Open every picture yourself (Read tool) and check it against the kid-friendly rules above. The text sheet doesn't show what
   a pupil sees: the PAT questions passed the sheet and failed James on his phone.
3. Publish the pictures as a page for James (copy `ladder-shots/` to an artifact, as the PAT "questions and Help me" page did;
   load images with fetch to blob URLs, the artifact's CSP blocks plain `img src`). Link it in the PR and in your reply, and
   merge once it's up. James may still not answer (he doesn't approve screenshots, memory), so don't wait on him, but fix
   anything he says straight away.

### 6. Tests and PR

`npx vitest run shared/maths shared/report scripts/ladder-guard.test.ts`, `npm run typecheck`, then the full suite once before
merging. PR body: the skills built (from James's picks), the guard's "Ladder change" lines, the sheet, the phone page link,
and the migration.

### 7. After it's live

- The "Test and publish" run on `main` is green (CLAUDE.md), and the tag migration ran.
- Try one new type in a way A game and in Maths Monsters as a test pupil; for an untimed skill, also a Class Live game.
- Year 7-8 skills: they stay off until a teacher switches Taught on (Maths > Year 7-8). Tell James.
- Update the plan's "Built" section, project memory, and the Prompts board.

## Changing a skill that's live

- **Rewording or easier numbers** for a type: keep its key (pupils' mastery stays). New numbers only from `roll`; `make` must
  still rebuild old saved numbers so old answers read back (#901 did this for "no carrying").
- **A type that's really new maths**: a new key, never the old key with a new meaning.
- **Moving a skill** is a MOVED line: James's OK first.

## Taking a skill off

1. Take its row out, and add it to `FORMER_SKILLS` in `ladder.ts`: `now: []` (or the skills it became) and `place:` the skill
   that came after it, so a saved place moves forward, never back.
2. Keep its `maths_content_years` rows (old answers keep their year); the year-tag test ignores `FORMER_SKILLS` ids.
3. Take its row out of `ladder-markers.json`.
4. The guard lists it as **REMOVED** and where places go; `npm run ladder:lock` keeps it in the lock's `removed` list, so its
   `FORMER_SKILLS` line can never be dropped later. Dropping it, or a `place` that isn't on the ladder, fails the guard.

## Blockers the guard reports

- A skill off the ladder with no `FORMER_SKILLS` line, or one whose `place`/`now` isn't a built skill on the ladder.
- An id both on the ladder and in `FORMER_SKILLS`.
- An `UNTIMED_SKILLS` id that isn't on the ladder (a typo leaves the real skill timed).

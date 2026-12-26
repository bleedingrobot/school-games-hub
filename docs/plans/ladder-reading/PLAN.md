# Reading ladders, Years 0 to 8

Planned from James's own file of the NZ reading curriculum (52 RA markers, 532 RS items). The plan page with all 108 steps, what
isn't suited and why: https://claude.ai/artifact/6xBGR81SuD4DD64fLDJhB5. James, 26 Dec 2026: "Do the 38, then the 72".

## Rules

- Years 0 to 8 only. Wording and ids stay exactly as in his file, never from memory or the web.
- Never force a match: 79 practices (reading aloud, expression, discussion and so on) have no step.
- A step is practice towards a marker, never proof that a student has met it. No report says otherwise.
- Every student starts at the very first step of each ladder (James, by card).
- Teachers only until James opens it to a class. Apart from maths, never timed, like the literacy ladder it sits beside.

## Built: the 38 that needed nothing new

Five reading ladders sit beside the 58 spelling and writing skills. A literacy player climbs all of them at once: the ladders
take turns (`LiteracyPack.nextLadder`), and each has its own current skill, review and next step.

- `shared/literacy/reading.ts`: the steps in climbing order, each with its ladder and practice id. `skills.ts` has the ladder names.
- `shared/literacy/bank/reading/`: the questions, one file a step (server only).
- `shared/report/reading-item-ids.json`: all 532 item ids. `shared/report/reading-markers.json`: the markers each step is
  practice towards, with the curriculum's own confidence, or why it has none. The progress marker report reads it (../literacy-markers/PLAN.md).
- `quiet: true` on a question type: reading the choices is the skill, or they are only marks, so Hear it leaves them out.

Adding a step: a file in `bank/reading/`, a line in its `index.ts`, a row in `reading.ts` and in `reading-markers.json`. Then
`npx vitest run shared/literacy` and `LADDER_SHOTS=lit:<id> npm run ladder:shots`.

## Built: 37 short-text steps

A step can carry `texts` (8 to 10 short texts, each used by 4 or 5 questions); its lines start with the name of their text. The
question box shows the text above the question (`literacy.passage`). Hear it reads the question and never the text, because
reading it is the skill. A text is at most 160 letters in Year 2, 200 in Year 3, 280 in Years 4 and 5, 340 in Year 6 and 420 in
Years 7 and 8, so it fits a phone with its question.

## Built: 18 steps to hear, and bold text

- `readTexts: true` on a step (Years 0 to 2 stories): Hear it reads the text as well as the question and choices.
- `hear: true` on a question type: the line's text is a word or a letter's name that is said and never shown. The box has a big
  Listen button, and says it once when it opens.
- `**bold**` and `*italic*` in a line are drawn that way and left out of what is said.

## Built: 9 picture steps

- `[a dog in a box]` in a line is a picture, named by what it shows: every choice of the line, or one at the start of the question
  to look at first. The file is `public/literacy/a-dog-in-a-box.webp`; the test fails on a missing or a spare one.
- `silent: true` on a question type: reading the line is the skill itself, so Hear it says only what to do.
- The things, story pictures and Year 2 and Year 7 pictures were painted on James's PC (`docs/reading-art/config.json`,
  `scripts/game_art.py`). Scenes such as "a hen on a log" and the Year 4 posters are put together from those by `compose.py` and
  `posters.mjs` in the project files, `reading-ladders/pics/`, with the cut-outs.

## Built: 11 steps a second check found

From "Build it all" (26 Dec 2026; the other 69 skills are in ../ladder-literacy/PLAN.md). Six come from knowledge items (K ids), which
the first plan never looked at; their markers are those of the practices the curriculum links them to (`alsoPractice`).

## Quality check

James, 26 Dec 2026: blind check every new question with Fable. It answers them all without the key, then lists anything weak.
Every set so far had it. A new step gets the same before it merges.

## Left out for now

Six steps (letter sounds, blending and kupu Māori: `letter-sounds`, `blend-3`, `digraph-sounds`, `blend-6`, `kupu-y2`,
`kupu-y3`) wait until James says (card, 26 Dec 2026).
Steps already built keep their place by id, so new ones can go in between without touching saved progress.

# Watch it with Pip

James, 24 Dec 2026: help that moves and talks, with a character who teaches. James liked the trial and asked for "all relevant ladder skills".

A gold **Watch it with Pip** button sits at the top of open Help me when the question has a lesson. Pip the gull works through *that* question on a moving picture, Bella reads each sentence, the pupil taps the last step, then goes back and types the answer. Opening Help me already means the answer doesn't count, and the lesson changes nothing about that. Teachers' records note that it was watched (`maths_help_uses.watched`, action `watch`).

## How it is built

- `shared/maths/watch/kit.ts`: the types. A lesson is a list of beats; each beat is one sentence and the whole picture at that moment, so Back and Next are always right.
- `lessons.ts`: `lessonFor(question)`, plus the first facts and the tables, where every sentence is recorded with its own numbers.
- A file for each kind of picture for the rest of the ladder. **Sentences there have no numbers in them**: the picture shows the numbers, and a number is only ever said as its own short clip ("Start here." "275."), so nothing sounds joined up.
- `said.ts`: every number-free sentence. `src/maths/watch/voiceLines.test.ts` checks the clips.
- `src/maths/watch/WatchIt.tsx`: the player.
- The answer and choices come from the question's own Show me line (`askOf`), which `help.test.ts` already proves right for every ladder question. The same test runs every ladder question's lesson: right answer, choices, recorded sentences, nothing off the board.

## Waves

| Wave | File | Skills |
| --- | --- | --- |
| 1 | `lessons.ts` | adding to 20, pairs to 10, doubles, halves, times tables, division |
| 1 | `line.ts` | adding and taking away any size, taking away on ten frames, missing numbers, tidy numbers, patterns and skip counting, before and after, 10/100/1000 more and less, rounding, negatives and temperature, time gone by, story sums |
| 2 | `blocks.ts` | place value, bundles, tens in a number, comparing, × and ÷ by 10, 100 and 1000, units that change by tens |
| 3 | `bars.ts` | fractions, decimals, percentages, ratio, sharing a whole |
| 4 | `grid.ts` | equal groups, sharing, area, cubes, remainders, 2-digit times, squares, odd and even |
| 5 | `steps.ts` | order of operations, equations and algebra, brackets, powers, factors and primes, true or false, see-saws, averages, angles and turns, compass points, clocks and calendars, money and story sums, points on a grid |

## Left out on purpose

Skills that are only a name or a fact to know have no moving idea to show: days, months, shape names, te reo numbers, which unit fits, how likely a word is, triangle and angle names, nets, line pairs, map squares, mirror pictures, reading a graph or a dot plot. Those get a Khan Academy video where a good one exists (`src/maths/LessonButton.tsx`).

So do the hands-on ones, where the question is already a thing to do: planting and cutting rows, counting out berries, placing a number on a line.

## Review, 24 Dec 2026 (NZ)
James: "review all of this carefully". 12,193 fresh questions, every step of every kind of lesson, and every recorded sentence (transcribed by a speech recogniser and compared; not listened to by a person). No wrong answer or sum was found. Fixed: wording that didn't match the picture, a sharing story worked as taking away, tenths that sounded like tens, small headings, overlaps, keys reaching the page behind after a wrong tap, and a lesson that hung when a clip wouldn't load. Question types whose neighbours had a lesson now have one too.

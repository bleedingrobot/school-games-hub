# Heads Up Numbers (Class Live `headsup`)

**Status:** built 29 Nov 2026 NZ (thread "Build Heads Up Numbers real-life game"). Live once its PR merges.

**New start and hand-over (James, 2 Dec 2026):** kids join, the teacher taps Make teams (teams of about 4 from whoever joined, fixed), each team's first holder keeps their device (the only one with numbers), the teacher taps Start. One number a turn, then "Time to swap! Pass to Leo" with 10 s, and the next number comes up by itself. Timer 2 to 5 minutes or End; every device shows the scores. A late joiner goes on the smallest team, last in its turn order.

James's fourth pick from the real-life games idea page (https://claude.ai/artifact/8RaUMdyJ1UbHgeF1kytrNo): a kid holds an iPad on their forehead showing a number; the team gives maths clues ("6 squared", "4 nines") until they say it. James's notes: the screen gives the clue-givers ladder clues to say, and says who to pass to next; kids can hold it to their chest as well as their forehead (28 Nov 2026).

## Agreed design

| Question | Answer |
|---|---|
| Devices | Every pupil joins on their own device. After Make teams, each team's first holder's device is the team's (`device`): only it may play for the team, sending steps `as` the holder so points and maths go to them. Everyone else's says "Put your device down". |
| Teams | The teacher's Make teams deals whoever joined into teams of about 4 (`teamCountFor`: sizes 1 apart, never a team of 1), at random. Fixed once made. A late joiner goes on the smallest team, just before the holder now, so last in the turn order. |
| A turn | One number: Got it or Pass ends the turn. Then `SWAP_MS` (10 s): "Time to swap! Pass to Leo" with a countdown; the next holder's number comes up by itself, with their name big for a moment. "Leo not here?" during the swap skips them. |
| The number | The answer to the holder's own ladder question (way A, `nextQuestion`); that question is the ⭐ first clue (`ladderClue`: "7 × 8", "? × 8 = 56"). A question that can't be a card (picking, a picture, a huge or long number) is put aside and a made-up number used (`madeNumber`). |
| Other clues | Made from the number (`cluesFor`): junior adds on, takes away, 1/10 more or less, doubles, halves, tens and ones; senior adds squares, cubes, "four nines", × and ÷, and drops 1 / 10 more or less (too easy, James 29 Nov 2026). Never the number on its own; the same × clue either way round only once; last a hint ("Even, between 30 and 40"). |
| Where clues show | The teacher's choice: on the iPad (it faces the team; default) or on the big screen (each team's panel; holders face away). The number is only ever on the team iPad. |
| Got it / Pass | A teammate taps. Got it: a point for the team, and the holder's question counts as right in their maths records. Pass: a new number, nothing recorded either way. |
| Big screen | Per team: score, holder and time bar, who's next ("Pass the iPad to …"), and the clues if they show there. Names follow the teacher's names switch. |
| End | The teacher's timer, 2, 3, 4 or 5 minutes (default 3), or End. Every device shows the team scores. Most numbers wins; a tie at the top has no winner. |
| Points | Same as other Class Live games: joined 1, held the device for a turn 3, the winning team +2. Trophies "Mind Reader" (20 numbers guessed) and "Heads Up Champs" (3 wins). |

## Files

- Rules `shared/classlive/headsup.ts` (pure): `newHeadsUp`, `startTurn`, `skipHolder`, `dealCard`, `tapCard`, `settleHeadsUp`, `headsUpWinner`, `cluesFor`, `ladderClue`.
- Server `shared/classlive/headsupServer.ts` (`headsUpStep`, `headsUpPublic`), wired in `server.ts` (turn ends in `mutate`, `headsUpDeadline` for `look`); rewards `extra.headsup_got`, `headsup_wins`. The public view has `cards` (a count) but never a number or clue.
- Big screen `src/games/classlive/HeadsUpScene.tsx`, team iPad `HeadsUpPad.tsx`, card and lobby `HeadsUpCard.tsx`, styles `headsup.css` (prefix `hu-`).
- Migration `20261129092440_classlive_headsup.sql`: activity row, 2 trophies.
- Bella: `LINES.huGot/huPass/huEnd`, `HOWTO.headsup` (clips recorded).
- Test `shared/classlive/headsup.test.ts`; pretend teams in `pretendClass.ts` (`headsUpBot`).
- Art: picker tile `pick/headsup` and game-show backdrop `headsup/back`, painted 29 Nov 2026 (`docs/headsup-art/config.json`, picks in `picks.json`). Music falls back to Stand Up If's (then Hill's) track until `headsup` and `headsup-hot` are made.
- Preview: `PREVIEW=classlive npx vite --config vite.game-preview.config.ts`, `?pretend=20&pick=headsup`.

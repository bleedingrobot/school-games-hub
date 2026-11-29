# Heads Up Numbers (Class Live `headsup`)

**Status:** built 29 Nov 2026 NZ (thread "Build Heads Up Numbers real-life game"). Live once its PR merges.

James's fourth pick from the real-life games idea page (https://claude.ai/artifact/8RaUMdyJ1UbHgeF1kytrNo): a kid holds an iPad on their forehead showing a number; the team gives maths clues ("6 squared", "4 nines") until they say it. James's notes: the screen gives the clue-givers ladder clues to say, and says who to pass to next; kids can hold it to their chest as well as their forehead (28 Nov 2026).

## Agreed design

| Question | Answer |
|---|---|
| Devices | One iPad a team: any device that joined the room, set to a team (kept in sessionStorage), like Rocket Relay. It sends steps `as` the holder, who joins the room when their turn starts, so points and maths go to them. "My class" only. |
| Teams | The site deals the class list into 2 to 6 teams (default 5), at random: every holder's numbers come from their own ladder level, so mixed teams are fair. |
| A turn | The iPad says who holds it next; a teammate taps Start; "3, 2, 1" (`READY_MS`), then the holder has 45, 60 or 90 s (default 60). Forehead or chest, screen to the team. "Not here today?" skips them. |
| The number | The answer to the holder's own ladder question (way A, `nextQuestion`); that question is the ⭐ first clue (`ladderClue`: "7 × 8", "? × 8 = 56"). A question that can't be a card (picking, a picture, a huge or long number) is put aside and a made-up number used (`madeNumber`). |
| Other clues | Made from the number (`cluesFor`): junior adds on, takes away, 1/10 more or less, doubles, halves, tens and ones; senior adds squares, cubes, "four nines", × and ÷, and drops 1 / 10 more or less (too easy, James 29 Nov 2026). Never the number on its own; the same × clue either way round only once; last a hint ("Even, between 30 and 40"). |
| Where clues show | The teacher's choice: on the iPad (it faces the team; default) or on the big screen (each team's panel; holders face away). The number is only ever on the team iPad. |
| Got it / Pass | A teammate taps. Got it: a point for the team, and the holder's question counts as right in their maths records. Pass: a new number, nothing recorded either way. |
| Big screen | Per team: score, holder and time bar, who's next ("Pass the iPad to …"), and the clues if they show there. Names follow the teacher's names switch. |
| End | The teacher's length (default 10 min) or End. Most numbers wins; a tie at the top has no winner. |
| Points | Same as other Class Live games: joined 1, held the iPad for a turn 3, the winning team +2. Trophies "Mind Reader" (20 numbers guessed) and "Heads Up Champs" (3 wins). |

## Files

- Rules `shared/classlive/headsup.ts` (pure): `newHeadsUp`, `startTurn`, `skipHolder`, `dealCard`, `tapCard`, `settleHeadsUp`, `headsUpWinner`, `cluesFor`, `ladderClue`.
- Server `shared/classlive/headsupServer.ts` (`headsUpStep`, `headsUpPublic`), wired in `server.ts` (turn ends in `mutate`, `headsUpDeadline` for `look`); rewards `extra.headsup_got`, `headsup_wins`. The public view has `cards` (a count) but never a number or clue.
- Big screen `src/games/classlive/HeadsUpScene.tsx`, team iPad `HeadsUpPad.tsx`, card and lobby `HeadsUpCard.tsx`, styles `headsup.css` (prefix `hu-`).
- Migration `20261129092440_classlive_headsup.sql`: activity row, 2 trophies.
- Bella: `LINES.huGot/huPass/huEnd`, `HOWTO.headsup` (clips recorded).
- Test `shared/classlive/headsup.test.ts`; pretend teams in `pretendClass.ts` (`headsUpBot`).
- Art: picker tile `pick/headsup` and game-show backdrop `headsup/back`, painted 29 Nov 2026 (`docs/headsup-art/config.json`, picks in `picks.json`). Music falls back to Stand Up If's (then Hill's) track until `headsup` and `headsup-hot` are made.
- Preview: `PREVIEW=classlive npx vite --config vite.game-preview.config.ts`, `?pretend=20&pick=headsup`.

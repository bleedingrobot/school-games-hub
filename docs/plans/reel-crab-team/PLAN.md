# Reel Bay: crab team and beat races

**Status (22 Dec 2026 NZ):** built; see the PR for this branch. Migration `20261222122154_reel_crab_team.sql`.

James, 22 Dec 2026 NZ: "crab races in reel bay are not very fun". The old race was decided before it started: four of the same emoji crab slid along and the winner was always in the top lane. From a card of four ideas he picked two: "Scuttle to the beat" and "Train your crab team". They are one game.

## How it plays

- **Crab races** is a red button on the dock from the second trip. Gus lends everyone the hermit crab, so nobody has to open the Rock Pools first; every crab in the catch book joins the team.
- **Beat race** (`shared/reel/beat.ts`, `src/games/reel/BeatRace.tsx`): shells slide to two rings, one for each claw; tap that claw (buttons, or arrow keys, A/D, F/J) in time. Hits build speed, a miss trips the crab. Ten hits in a row wins a treat: Snack (up arrow) speeds your crab up, Splash (down arrow) slows the leader. About 25 to 30 seconds. The band is made in the browser (`beatSong.ts`) and its tune is the taps, so it is always in time; it follows the music switch.
- **Cups:** five (88 to 120 beats a minute), three races each, points 5/3/2/1. 1st or 2nd opens the next cup. Winning a cup the first time gives coins, a pearl and its own hat.
- **Training:** Speed, Rhythm (more time for each tap) and Grit (a miss costs less), 5 levels each. Three trainings a crab a day, two more for a 10-coin snack.
- **Hats and names:** five hats from cups, five to buy; names come from a list (no typing).
- **Maths:** one ladder question for each training, bought hat and race. A race runs either way; a right answer starts it with a treat.
- **Coins:** the day's first three races pay 30/15/8/4, as before.

## Rules that must hold

- The server replays the taps (`finishRace` in `shared/reel/team.ts`), so `beat.ts` keeps to fixed steps, the seeded random numbers and + - * /. The browser never adds a tap to a step it has already run.
- A race sent back faster than it can be run is refused. Leaving one costs nothing.
- Everything is in `reel_saves.progress.team`; achievements, the Golden Claw trophy and the two boards read `races.wins` and `team.{stars,streak,coach,hats}` from there.

## Tuning

Win rates for pretend pupils (`botTaps`), untrained: hitting 82% of notes wins about 60% of races in cup 1 and 8% in cup 5; 91% wins 96% and 40%; three levels in each skill lifts that last one to about 83%.

## Art

17 pictures in `docs/reel-art/config.json` (`hat-*`, `race-*`) and the trophy in `docs/reel-trophies-art/config.json`. Hats sit on each crab by `crabArt.ts`.

Paintings: 20 pictures painted on JamesGaming 22 Dec 2026. The crown, training camp, bucket, shoe and three trophies were repainted with reworded prompts, so docs/reel-art/config.json does not reproduce those seven exactly.

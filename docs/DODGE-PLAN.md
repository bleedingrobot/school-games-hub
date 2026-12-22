# Dodgeball Duel (id `dodge`): plan

**Status (23 Dec 2026 NZ):** built and tested; going live switched on for every class, with drawn stand-ins for the home card, quest pictures and trophies until they are painted ([DODGE-ART-PLAN.md](DODGE-ART-PLAN.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 ([handover/open-source-games.md](handover/open-source-games.md), "List 18"). Each child plays on their own device with their own ladder questions, on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

[dodgeball-duel](https://github.com/multiplayeragent/dodgeball-duel) by Multiplayer Agent, commit `92c5cdf`, **MIT** (copy in `src/games/dodge/LICENSE`, credited in How to play). Kept: the idea of throw, dodge and catch over a middle line. Its online service is not used. Ours: teams, five courts, the League, animals, balls, shields and super throws, the drawing, sounds and every screen; the rules are rewritten for our rooms.

## The short version

- **A round:** each pupil leads a team of four (three computer team-mates). Hit someone and they're out. Catch a throw and the thrower is out, and one of yours comes back. When you're out you become your next team-mate, so nobody sits and watches. All out loses; after 60 seconds the team with more left wins. First to two rounds.
- **Team talk** before each round: both answer two of their own ladder questions at once. One right: a shield. Both right: a super throw as well. Never longer than 45 seconds; against a League team it ends the moment the pupil has finished.
- **Friends:** pick a court, challenge from the game or the Lobby. Set cheers only. If one drops out, the computer plays for them until they are back.
- **The League:** 20 animal teams, four on each court. Three stars each (win; lose no round; the team's own goal). Beat a team and you can play as them; stars win ten balls (looks only). Every loss in a row to a team softens it (three steps).
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## Courts

School Gym (plain), Sunny Beach (seven balls), Crate Park (crates to hide behind), Ice Rink (slippery), Space Dome (balls bounce off a wall and stay live).

## Slow wifi

A pupil's device moves its own player at once and says which moment of the match it is showing; a throw at that pupil is judged at that moment, up to 450 ms behind the room, so a dodge they see is a dodge. The room checks they haven't run faster than they can.

23 Dec 2026: two real browsers (computer size and phone size, the phone on 250 to 450 ms each way and 150 kbps, cut off for 6 seconds in the first round) played whole matches on the beach (2 to 0) and the ice (2 to 1). The computer stepped in, the phone got its seat straight back, both screens ended on the same score and tallies. How to repeat it: `preview/dodge/main.tsx`.

## Beatable

`node scripts/dodge-play.mjs` plays every team with three pretend pupils on the real rules (23 Dec 2026, 40 matches each). Steady (three questions in four right, average aim): 100% against the Puddle Ducks and Muddy Pigs, 53 to 95% in the middle, 30 to 48% against the last four. Learner (wild aim, after three losses to that team): 80 to 100% everywhere. Matches last one to two minutes of play. Friends' matches come out about even from both ends on every court.

## Days of new play

`NEW_TEAMS_A_DAY` in `shared/dodge/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first three teams are free.

| Day played | What's new |
|---|---|
| 1 | teams 1 to 3, their animals, a first new ball |
| 2 to 18 | one new team and animal a day; a new court on days 3, 7, 11 and 15; a new ball about every other day |
| 18 | Cosmic Unicorns, the last team |
| 20 | Golden Dodgeball Trophy |

About 3½ weeks of school days, then the leftover stars and friends' matches.

## Achievements, trophy, boards

Nine achievements (First Whistle, Team Talk, Friendly Rival, Sharp Shooter, Safe Hands, Court Regular, Ten Day Team, Court Crew, Dodgeball Legend) and the Golden Dodgeball Trophy (20 different days). Players out and catches only count in friends' matches, because the room vouches for those. Boards: wins against friends, teams beaten, most players out in a match, fastest match won (`board` in the save: keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "matches" column, Site Pulse "maths sets", Unlimited today ("new teams"). **Class quests:** Dodge Day (2 matches on 5 of 7 days), Dodge Week (12 matches).

## Next ideas

Two against two once a room can hold four; a class ladder of friendly wins; a team name from a set list.

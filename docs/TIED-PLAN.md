# Tied Together (id `tied`): plan

**Status (22 Dec 2026 NZ):** goes live with its first pull request, switched on for every class. The home card and music are in; the other pictures follow in a second pull request if they are not back in time (drawn stand-ins until then). A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

tied-together by jamesdam, **MIT** (copy in `shared/tied/LICENSE.txt`, credited in How to play). The original is two players on one keyboard and nine levels. Rebuilt for the hub: the characters, rooms, levels, rope, computer partner, live match, maths and every screen.

## The short version

- Two pupils, each on their own device, or one with a computer partner who can finish every level. If a friend's wifi drops, the computer plays for them until they are back.
- **Noodle** (tall, strong: pushes boxes, presses heavy buttons, holds the rope firm) and **Bean** (small, springy: fits low gaps, jumps higher), joined by one rope. They swap over as they like.
- **The rope is the game:** jump off your partner's head, pull them up a ledge, swing across a gap, let them down to a button.
- **30 levels** in five worlds, plus **Rope Rush**: up to 40 rooms against the clock.
- **3 golden beads and 3 stars** a level (finish, all the beads, inside the time). Twelve ropes are won by stars.
- A fall costs a team balloon, which carries you back to your partner. With no balloons, both go back to the last flag. After 4 falls in a room, or a minute, a lift is offered.
- No typing to each other: set cheers only.

## Levels (seconds for the fast star)

| World | Levels |
|---|---|
| Sunny Garden | 1. Hello, Rope (45), 2. Mind the Gap (45), 3. Heads Up (45), 4. Swing Time (45), 5. Knock Knock (45), 6. Garden Party (60) |
| Toy Workshop | 7. Heavy Boots (55), 8. Box Step (60), 9. Key Hole (60), 10. Bridge Buddies (55), 11. High Button (60), 12. The Big Machine (65) |
| Frosty Peak | 13. Slippy Slide (60), 14. Hold Tight (60), 15. Cold Shoulder (55), 16. Deep Freeze (70), 17. Snow Stairs (65), 18. Top of the Peak (75) |
| Windy Treetops | 19. Ferry Folk (60), 20. Boing! (60), 21. Crumble Tumble (65), 22. High and Low (80), 23. Leafy Leaps (60), 24. The Tall Tree (110) |
| Night Fair | 25. Lights On, Lights Off (70), 26. Fair Swap (75), 27. Prize Key (80), 28. Big Wheel (120), 29. Firework Run (90), 30. Tied for Ever (120) |

Rooms are drawn as text in `shared/tied/rooms.ts` (41 of them; a level is a list of rooms in `levels.ts`). `node scripts/tied-sim.mjs rooms` and `levels` have two computer partners play them all; `levels mess` does it with a clumsy one. **After any change to a room, the physics or the partner, run all three.**

## Live play

The room moves both bodies, in 1/60 second steps; a device sends only its buttons and works ahead of the room by the length of its own wifi delay (`src/games/tied/run.ts`), so your own jump is instant on slow wifi. Checked with two browsers at 150 and about 700 ms, and with the wifi off for 6 seconds.

## Maths

At the start and halfway both pupils answer two questions from their own ladder at the same time. One right gives the team 2 balloons, both right 3 (9 at most). One more question can be asked for at any time, for 1 balloon, while the partner plays on. Rope Rush asks every 5 rooms, and right answers there also add time. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three levels are open at first, then two new ones each NZ day once the open ones are finished. Replays and Rope Rush are free. That is about 15 school days for all 30.

## Class quests

Rope Day (finish 2 levels or rushes on 5 of 7 days) and Rope Week (10 in the week).

## Goals, trophy, boards

Ten achievements (First Knot, Tied Friends, Balloon Bunch, Bead Hunters, Star Knots, Rush Pair, Sure Feet, Bean Team, Rope Days, Rope Legends) and the Golden Knot Trophy (20 different days). Beads, stars and rushes there only count in friends' matches, because the room vouches for those. Boards: longest Rope Rush, most stars, golden beads, fastest level 1 (`board` in the save: keep those names).

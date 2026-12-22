# Magnet Mates (id `mates`): plan

**Status (22 Dec 2026 NZ):** live with its go-live pull request, switched on for every class. Painted and with its theme music, except the last two world banners (volcano and space), which are still plain colours. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

it-takes-two by YangLiu68, **MIT** (copy in `shared/mates/LICENSE.txt`, credited in How to play). Rebuilt for the hub: two chunky robots, Zip (orange, magnet) and Zap (blue), 3D levels, the helper, the rooms, the maths and every screen.

## The short version

- Two pupils, each on their own device, or one with a robot helper. If a friend's wifi drops, the computer plays for them.
- **Magnet powers:** swing from rings of your colour, pull your mate across gaps, and press the plates and buttons only your own robot can press.
- **30 levels** in five worlds (6 each, the 6th a big finale), plus **Mate Rush**: endless, seeded, 36 stages, against the clock.
- **3 golden bolts and 3 stars** a level (finish, all the bolts, inside the time). Ten hats are won by stars.
- A fall floats the robot back; a bubble saves it close to where it fell. After a few falls, or a long wait, a robot may float over the stage.
- No typing to each other: set cheers only.

## Levels

| World | Level (seconds for the fast star) |
|---|---|
| Toy Meadow | 1. First Steps (60), 2. Magnet School (60), 3. Take Turns (65), 4. Bounce House (70), 5. Reach for Me (60), 6. The Toy Tower (140) |
| Cloud Harbour | 7. Up, Up, Up (95), 8. Ferry Friends (125), 9. Cannon Coast (85), 10. Battery Bay (135), 11. Quick, Quick! (115), 12. Storm Pier (180) |
| Frost Works | 13. Slippery Sam (105), 14. Hidden Path (110), 15. Hammer Hall (90), 16. Crumble Creek (120), 17. Swap Shop (140), 18. The Ice Machine (120) |
| Lava Foundry | 19. Hot Feet (115), 20. Beat Street (135), 21. Piston Alley (145), 22. Secret Dance (175), 23. Spin Cycle (95), 24. Volcano Heart (140) |
| Moon Yard | 25. Moon Hop (205), 26. Magnet Highway (125), 27. Lights Out (200), 28. Robot Disco (150), 29. Mission Control (215), 30. Grand Finale (225) |

## Stage kinds (`shared/mates/build.ts`)

- `hops`: jump platform to platform, with a double jump.
- `slide`: platforms that slide.
- `crumble`: tiles that crumble and grow back.
- `beat`: blocks that come and go to a beat.
- `ice`: slippery platforms.
- `moon`: light gravity and giant jumps.
- `hammers`: swinging hammers to run past.
- `pistons`: punching pistons to wait for and dash past.
- `spinner`: a spinning bar to jump.
- `bridge`: your mate's plate raises your bridge, then you hold it from the far side.
- `belt`: a conveyor belt crossing your mate opens.
- `glow`: a hidden path that shows while your mate stands on their plate.
- `guard`: a crossing with hazards your mate's plate holds off.
- `leap`: two lanes, each robot's plate making the other's next bridge.
- `rafts`: two lanes, each robot's plate driving the other's raft.
- `door`: doors opened for each other with plates and buttons.
- `swing`: swing from rings of your own colour.
- `cannon`: cannons that fire a robot across.
- `saw`: a see-saw: land on one end to throw your mate up.
- `fan`: a fan that lifts.
- `sprint`: a timed button, then run.
- `swap`: the two take turns to open the way.
- `lava`: rising lava to climb ahead of.
- `battery`: carry your battery to its socket.
- `dance`: step on the plates in the order shown.
- `drums`: bouncy drums.
- `pull`: magnet your mate across a gap.

## Maths

At the start and halfway both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). One right gives 2 bubbles, both right 3 (6 at most). Mate Rush has a question stop every 4 stages, and right answers there also add time. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three levels are open at first, then two new ones each NZ day once the open ones are finished (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and Mate Rush are free. That is about 15 school days for all 30.

## Class quests

Mate Day (finish 2 levels or rushes on 5 of 7 days) and Mate Week (10 in the week).

## Goals, trophy, boards

Ten achievements (First Click, Magnet Pals, Bubble Blower, Bolt Hunters, Team Stars, Rush Crew, Robot Regular, Grand Finish, Mate Days, Magnet Legend) and the Golden Magnet Trophy (20 different days). Bolts, stars, finales and rushes only count in friends' matches, because the room vouches for those. Boards: levels finished, most stars, longest Mate Rush, golden bolts (`board` in the save: keep those names).
